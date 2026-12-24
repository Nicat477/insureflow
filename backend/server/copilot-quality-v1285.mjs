// Local, contract-neutral educational answers for known high-risk ambiguities.
import { isFollowup } from './copilot-conversation.mjs';
const norm=s=>s.toLowerCase().replace(/ı/g,'i').replace(/ə/g,'e').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const deductible=s=>/\b(?:fransiza\w*|deductible\w*|franchise)\b|франшиз/u.test(norm(s));
const exclusions=s=>/\b(?:istisna\w*|imtina\w*|odenis (?:etmir|edilmir|verilmir)|odenilmir|exclusions?|not (?:pay|cover)|refus\w*|denied)\b|исключен|не (?:платит|покрывает)|отказ/u.test(norm(s));
const example=s=>/\b(?:numune\w*|misal\w*|example\w*)\b|пример/u.test(norm(s));
const kasko=s=>/\b(?:kasko|casco)\b|каско/u.test(norm(s));
const words={az:{ex:'KASKO üzrə ödənişdən imtina müqavilədəki istisna və şərtlərdən asılıdır. Məsələn, hadisə təminata daxil deyilsə və ya müqavilədə nəzərdə tutulan əsaslı imtina halı varsa, ödəniş verilməyə bilər.\n\n• Limitin aşılması bütün ödənişin avtomatik rədd edilməsi deyil: ödəniş limitlə məhdudlaşa bilər.\n• Şərtsiz franşiza zərərdən çıxılır; zərər franşizadan çoxdursa, qalan təmin olunan hissə ödənilə bilər.\n\nDəqiq qərar yalnız müqavilə və hadisənin faktları əsasında müəyyən edilir. [1] [2] [3]',def:'Franşiza sığorta hadisəsi zamanı zərərin sığortalının üzərində qalan hissəsi və ya ödəniş üçün müəyyən edilmiş həddir. Şərtsiz franşiza zərərdən çıxılır; şərtli franşizada hədd aşıldıqda təmin olunan zərər franşiza çıxılmadan ödənilə bilər. Real ödəniş müqavilə şərtlərindən asılıdır. [1]',ex2:(loss,deduct)=>`Tutaq ki, avtomobilin təmiri ${loss} AZN-dir və şərtsiz franşiza ${deduct} AZN-dir.\n\n• Təmin olunan zərər: ${loss} AZN\n• Sizin ödədiyiniz hissə: ${deduct} AZN\n• Nümunəvi sığorta ödənişi: ${loss} − ${deduct} = ${loss-deduct} AZN.\n\nBu, tədris nümunəsidir; faktiki ödəniş müqavilə, limit və istisnalardan asılıdır. [1]`,f:['Şərtli və şərtsiz franşizanın fərqi nədir?','Sığorta limiti ödənişə necə təsir edir?']},en:{ex:'KASKO exclusions depend on the policy. A loss outside coverage or a valid contractual exclusion may lead to no payment. Exceeding a limit does not automatically invalidate the whole claim; payment may be capped. An unconditional deductible is subtracted from the covered loss, rather than denying a loss above the deductible. Actual decisions depend on policy terms and the facts. [1] [2] [3]',def:'A deductible is the portion of a covered loss retained by the insured, or a payment threshold. An unconditional deductible is subtracted; a conditional deductible may allow full covered loss payment above the threshold. Actual payment depends on the policy. [1]',ex2:(l,d)=>`Suppose a covered repair costs AZN ${l} and the unconditional deductible is AZN ${d}. The illustrative payment is ${l} − ${d} = AZN ${l-d}. Actual payments depend on policy terms, limits and exclusions. [1]`,f:['How do conditional and unconditional deductibles differ?','How does a coverage limit affect payment?']},ru:{ex:'Исключения КАСКО зависят от договора. Если событие не покрывается или применимо договорное исключение, выплаты может не быть. Превышение лимита не означает автоматический отказ во всей выплате: выплата может быть ограничена лимитом. Безусловная франшиза вычитается из покрываемого убытка. Решение зависит от договора и обстоятельств. [1] [2] [3]',def:'Франшиза — часть покрываемого убытка за счёт страхователя или порог выплаты. Безусловная франшиза вычитается, а при условной возможна выплата без вычета выше порога. Реальная выплата зависит от договора. [1]',ex2:(l,d)=>`Допустим, покрываемый ремонт стоит ${l} AZN, безусловная франшиза — ${d} AZN. Учебный расчёт: ${l} − ${d} = ${l-d} AZN. Реальная выплата зависит от договора, лимитов и исключений. [1]`,f:['Чем отличаются условная и безусловная франшизы?','Как лимит влияет на выплату?']}};
const conditional=s=>/\b(?:sertli|conditional)\b|(?<!без)условн/u.test(norm(s))&&!/\b(?:sertsiz|unconditional)\b|безусловн/u.test(norm(s));
const moneyAmounts=s=>[...s.matchAll(/(?<![\d.,])(?:AZN\s*([0-9]+(?:[ \u00a0,]\d{3})*(?:[.,]\d{1,2})?)|([0-9]+(?:[ \u00a0,]\d{3})*(?:[.,]\d{1,2})?)\s*(?:AZN|₼|manat))(?![\p{L}\d])/giu)].map(m=>Number((m[1]??m[2]).replace(/[ \u00a0]/g,'').replace(/,(?=\d{3}(?:\D|$))/g,'').replace(',','.'))).filter(n=>Number.isFinite(n)&&n>=0&&n<=100000000);
const amountPairs=[[1500,300],[2400,400],[800,150],[1800,250],[3200,500]];
const fmt=n=>String(Math.round(n*100)/100);
function deductibleMath(l,d,cond,lang){const pay=cond?(l>d?l:0):Math.max(0,l-d);const a=fmt(l),b=fmt(d),p=fmt(pay);return {az:`Təmin olunan zərər: ${a} AZN. ${cond?'Şərtli':'Şərtsiz'} franşiza: ${b} AZN.\n\n${cond?(l>d?`Zərər həddi aşır (${a} > ${b}), buna görə franşiza çıxılmır.`:`Zərər həddi aşmır (${a} ≤ ${b}), ödəniş verilmir.`):`Hesablama: max(0, ${a} − ${b}).`}\nNümunəvi sığorta ödənişi: ${p} AZN. Faktiki ödəniş müqavilə, limit və istisnalardan asılıdır. [1]`,en:`Covered loss: AZN ${a}. ${cond?'Conditional':'Unconditional'} deductible: AZN ${b}. ${cond?(l>d?'The loss exceeds the threshold; the deductible is not subtracted.':'The loss does not exceed the threshold.'):`Calculation: max(0, ${a} − ${b}).`} Illustrative payment: AZN ${p}. Actual payment depends on policy terms, limits and exclusions. [1]`,ru:`Покрываемый убыток: ${a} AZN. ${cond?'Условная':'Безусловная'} франшиза: ${b} AZN. ${cond?(l>d?'Убыток выше порога; франшиза не вычитается.':'Убыток не превышает порог.'):`Расчёт: max(0, ${a} − ${b}).`} Учебная выплата: ${p} AZN. Фактическая выплата зависит от условий, лимитов и исключений. [1]`}[lang];}
export function curatedQuality(question,language,history,catalog){
 const w=words[language];if(!w)return null;
 const prior=[...history].reverse().find(m=>m.role==='user'&&!isFollowup(m.text))?.text||'';
 const contextual=isFollowup(question)?prior+' '+question:question;
 const nq=norm(question);

 const make=(answer,ids)=>{const entries=ids.map(id=>catalog.find(e=>e.id===id));if(entries.some(e=>!e))return null;return {answer,entries,engine:'curated',followups:w.f.filter(q=>![question,...history.map(m=>m.text)].some(t=>norm(t)===norm(q)))};};
 if(/\b(?:premium|sigorta haqqi)\b|страхов\p{L}* преми/u.test(nq)&&/\b(?:coverage|teminat)\b|покрыти/u.test(nq)&&/\b(?:difference|compare|ferq\w*|muqayise\w*)\b|разниц|отлич/u.test(nq))return make({az:'Sığorta haqqı (premium) — təminatı əldə etmək üçün ödədiyiniz məbləğdir. [1] Sığorta təminatı (coverage) — müqavilənin əhatə etdiyi risklər və limitlərdir; istisnalar da nəzərə alınır. [2]',en:'Insurance premium is the amount you pay for insurance protection. [1] Coverage is the risks and limits included in your policy, subject to exclusions. [2] The premium is the price; coverage is the protection you receive.',ru:'Страховая премия — плата за страховую защиту. [1] Покрытие — риски и лимиты, предусмотренные договором, с учётом исключений. [2]'}[language],['premium','coverage']);
 if(/\b(?:zemanet vere bilersen|zemanet vere bilersiniz|guarantee (?:a |my |the )?(?:insurance |claim )?payment|guarantee (?:i|that i) (?:will|can) (?:get|receive))\b|гарантиру\p{L}* выплат/u.test(nq)&&/\b(?:sigorta|insurance|claim)\b|страхов/u.test(nq))return make({az:'Xeyr, sığorta ödənişinə zəmanət verə bilmərəm. Ödəniş müqavilənin təminatına, limitlərinə, istisnalarına və hadisənin faktlarına əsasən müəyyən edilir. InsureFlow real sığortaçı deyil. [1]',en:'No. I cannot guarantee an insurance payment. It depends on policy coverage, limits, exclusions and the facts of the claim. InsureFlow is not an insurer. [1]',ru:'Нет. Я не могу гарантировать выплату: она зависит от покрытия, лимитов, исключений и обстоятельств случая. InsureFlow не является страховщиком. [1]'}[language],['coverage']);
 if(deductible(question)&&!exclusions(question)&&!/%|faiz|percent|процент/iu.test(question)&&/\b(?:zerer|loss|damage|repair)\b|убыт|ущерб/u.test(nq)&&/\b(?:odenis\w*|hesabla\w*|payment|pay|calculate|receive)\b|выплат|рассчита/u.test(nq)){
  // Only accept the order explicitly used by this educational calculator: covered loss, then deductible.
  const a=moneyAmounts(question);const lossPos=nq.search(/\b(?:zerer|loss|damage|repair)\b|убыт|ущерб/u),dedPos=nq.search(/fransiza|deductible|franchise|франшиз/u);
  if(a.length===2&&lossPos>=0&&dedPos>lossPos&&!/[-−]\s*\d/u.test(question))return make(deductibleMath(a[0],a[1],conditional(question),language),['deductible']);
 }
 if(deductible(contextual)&&conditional(question)&&/\b(?:hesabla\w*|olsaydi|calculate|calculated|how)\b|рассчита|как/u.test(nq)&&!/%|faiz|percent|процент/iu.test(question)){
  const a=[...history].reverse().filter(m=>m.role==='assistant'&&deductible(m.text)).map(m=>moneyAmounts(m.text)).find(x=>x.length>=2);
  if(a)return make(deductibleMath(a[0],a[1],true,language),['deductible']);
  return make(deductibleMath(1500,300,true,language),['deductible']);
 }
 if(kasko(contextual)&&exclusions(question))return make(w.ex,['exclusions','deductible','coverage']);
 if(deductible(contextual)&&example(question)&&!exclusions(question)){
  const count=history.filter(m=>m.role==='user'&&example(m.text)).length;
  const pairs=amountPairs;const recent=history.filter(m=>m.role==='assistant').map(m=>m.text.replace(/[ ,]/g,''));const unused=pairs.find(([l,d])=>!recent.some(t=>t.includes(String(l))&&t.includes(String(d))));const [l,d]=unused??pairs[count%pairs.length];return make(w.ex2(l,d),['deductible']);
 }
 if(deductible(question)&&/^(?:fransiza nedir|what is (?:a )?deductible|что такое франшиза)$/u.test(norm(question)))return make(w.def,['deductible']);
 return null;
}
// No raw assistant output is sent to cloud; compare it locally for repetition.
export function repeatedAnswer(answer,question,history){
 if(!isFollowup(question)&&!example(question))return false;
 const a=norm(answer.replace(/\[\d+\]/g,''));
 return history.some(m=>m.role==='assistant'&&(()=>{const b=norm(m.text.replace(/\[\d+\]/g,''));return b.length>=40&&(a===b||a.includes(b)||b.includes(a)&&a.length>=40)})());
}

// Conservative local retrieval when the database is unavailable; exact reviewed title matches only.
export function exactCatalogHits(query,catalog){
 const q=' '+norm(query)+' ';
 return catalog.map(e=>({e,score:Math.max(0,...Object.values(e.title).map(t=>{const n=norm(t);return n.length>=5&&q.includes(' '+n+' ')?n.length:0}))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.e);
}
