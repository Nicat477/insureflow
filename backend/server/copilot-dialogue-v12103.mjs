// V12.10.3: pure, bounded per-conversation calculation state. No provider or database access.
const norm=s=>s.toLowerCase().replace(/ı/g,'i').replace(/ə/g,'e').normalize('NFD').replace(/\p{M}/gu,'');
const loss=/zerer\p{L}*|ziyan\p{L}*|\b(?:damage|loss)\b|ущерб\p{L}*|убыт\p{L}*/u;
const fee=/fransiz\p{L}*|\b(?:deductible|franchise)\b|франшиз\p{L}*/u;
const moneyPattern=/\d+(?:[.,]\d{1,2})?/gu;
const amountOk=n=>Number.isFinite(n)&&n>=0&&n<=1000000&&Math.abs(n*100-Math.round(n*100))<1e-7;
function type(q){const a=/sertsiz|\bunconditional\b|безусловн/u.test(q),b=/(?<!s)sertli|\bconditional\b|(?<!без)условн/u.test(q);return a===b?null:a?'unconditional':'conditional';}
function forbidden(q){return /%|\b(?:faiz|percent|usd|eur|dollar|euro|ruble|rub|gel|gbp)\b|процент|рубл|доллар|евро|[$€£₽]|[-−]\s*\d|\d\s*[/×*+−-]\s*\d|\d[.,]\d{3,}|\d\s+\d|\b(?:POL|APP|CLM|PAY|CUS)-/iu.test(q);}
function roles(q){
 const nums=[...q.matchAll(moneyPattern)].map(m=>({n:Number(m[0].replace(',','.')),start:m.index,end:m.index+m[0].length}));
 if(!nums.length||nums.some(x=>!amountOk(x.n)))return null;
 const anchors=[...q.matchAll(new RegExp(loss.source+'|'+fee.source,'gu'))].map(m=>({key:loss.test(m[0])?'damage':'deductible',start:m.index,end:m.index+m[0].length}));
 if(nums.length===1&&anchors.length&&new Set(anchors.map(a=>a.key)).size===1)return {[anchors[0].key]:nums[0].n};
 if(nums.length!==2||!anchors.some(a=>a.key==='damage')||!anchors.some(a=>a.key==='deductible'))return null;
 const distance=(n,a)=>Math.max(0,a.start-n.end,n.start-a.end);
 const d=(n,key)=>Math.min(...anchors.filter(a=>a.key===key).map(a=>distance(n,a)));
 const direct=d(nums[0],'damage')+d(nums[1],'deductible'),reverse=d(nums[1],'damage')+d(nums[0],'deductible');
 if(Math.min(direct,reverse)>65||Math.abs(direct-reverse)<2&&nums[0].n!==nums[1].n)return null;
 return direct<=reverse?{damage:nums[0].n,deductible:nums[1].n}:{damage:nums[1].n,deductible:nums[0].n};
}
function resolve(question,previous){
 const q=norm(question);if(forbidden(q))return null;
 const r=roles(q),kind=type(q);
 if(r&&Object.hasOwn(r,'damage')&&Object.hasOwn(r,'deductible')&&kind)return {...r,kind};
 // Only an explicit single-field change can carry values forward. A new topic,
 // ambiguous number, or unsupported currency clears the calculation context.
 if(!previous||!r||Object.keys(r).length!==1||!/\b(?:bes|olsa|olsaydi|olarsa|nece|etsek|what if|instead|were|was|change|now)\b|если|теперь|будет|вместо/u.test(q))return null;
 if(loss.test(q)&&fee.test(q))return null;
 return {...previous,...r,...(kind?{kind}:{})};
}
export function dialogueCalculation(question,history=[]){
 let state=null;
 for(const m of history.slice(-6)){if(m?.role!=='user'||typeof m.text!=='string'){state=null;continue;}state=resolve(m.text,state);}
 return resolve(question,state);
}
export function ambiguousCalculationFollowup(question,history=[]){
 let state=null;
 for(const m of history.slice(-6)){state=m?.role==='user'&&typeof m.text==='string'?resolve(m.text,state):null;}
 const q=norm(question);
 return !!state&&/\d/u.test(q)&&/^(?:bes\b|what if\b|and if\b|а если\b)|\b(?:olsa|olsaydi|olarsa)\b/u.test(q)&&!resolve(question,state)&&(!/sigorta|insurance|страх/u.test(q)||loss.test(q)||fee.test(q));
}
export function calculationReply(state,language){
 const d=Math.round(state.damage*100),f=Math.round(state.deductible*100),pay=(state.kind==='conditional'?(d>f?d:0):Math.max(0,d-f))/100;
 const fmt=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n).replace(/,/g,' ');
 const values={az:['Nümunəvi sığorta ödənişi','Təmin olunan zərər','Franşiza','şərtli','şərtsiz','Bu tədris hesablamasıdır; faktiki ödəniş müqavilənin limit və istisnalarından asılıdır.'],en:['Illustrative payout','Covered loss','Deductible','conditional','unconditional','Educational calculation only; actual payment depends on policy limits and exclusions.'],ru:['Учебная страховая выплата','Покрываемый ущерб','Франшиза','условная','безусловная','Учебный расчёт; фактическая выплата зависит от лимитов и исключений договора.']}[language];
 return `${values[0]}: ${fmt(pay)} AZN\n${values[1]}: ${fmt(state.damage)} AZN · ${values[2]} (${values[state.kind==='conditional'?3:4]}): ${fmt(state.deductible)} AZN\n${values[5]}`;
}
// Explicit UI markers, not a generic "how/where" match. Public questions about
// coverage or claims should not be intercepted by app navigation.
export const explicitAppNavigation=q=>/\b(?:insureflow|tetbiq\p{L}*|platforma\p{L}*|bolme\p{L}*|duyme\p{L}*|sehife\p{L}*|dashboard|app|workspace|screen|button|page|menu|section)\b|приложен|кнопк|раздел|страниц/u.test(norm(q));
