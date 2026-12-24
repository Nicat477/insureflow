// Local, contract-neutral educational answers for known high-risk ambiguities.
import { isFollowup } from './copilot-conversation.mjs';
const norm=s=>s.toLowerCase().replace(/ı/g,'i').replace(/ə/g,'e').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const deductible=s=>/\b(?:fransiza\w*|deductible\w*|franchise)\b|франшиз/u.test(norm(s));
const exclusions=s=>/\b(?:istisna\w*|imtina\w*|odenis (?:etmir|edilmir|verilmir)|odenilmir|exclusions?|not (?:pay|cover)|refus\w*|denied)\b|исключен|не (?:платит|покрывает)|отказ/u.test(norm(s));
const example=s=>/\b(?:numune\w*|misal\w*|example\w*)\b|пример/u.test(norm(s));
const kasko=s=>/\b(?:kasko|casco)\b|каско/u.test(norm(s));
const words={az:{ex:'KASKO üzrə ödənişdən imtina müqavilədəki istisna və şərtlərdən asılıdır. Məsələn, hadisə təminata daxil deyilsə və ya müqavilədə nəzərdə tutulan əsaslı imtina halı varsa, ödəniş verilməyə bilər.\n\n• Limitin aşılması bütün ödənişin avtomatik rədd edilməsi deyil: ödəniş limitlə məhdudlaşa bilər.\n• Şərtsiz franşiza zərərdən çıxılır; zərər franşizadan çoxdursa, qalan təmin olunan hissə ödənilə bilər.\n\nDəqiq qərar yalnız müqavilə və hadisənin faktları əsasında müəyyən edilir. [1] [2] [3]',def:'Franşiza sığorta hadisəsi zamanı zərərin sığortalının üzərində qalan hissəsi və ya ödəniş üçün müəyyən edilmiş həddir. Şərtsiz franşiza zərərdən çıxılır; şərtli franşizada hədd aşıldıqda təmin olunan zərər franşiza çıxılmadan ödənilə bilər. Real ödəniş müqavilə şərtlərindən asılıdır. [1]',ex2:(loss,deduct)=>`Tutaq ki, avtomobilin təmiri ${loss} AZN-dir və şərtsiz franşiza ${deduct} AZN-dir.\n\n• Təmin olunan zərər: ${loss} AZN\n• Sizin ödədiyiniz hissə: ${deduct} AZN\n• Nümunəvi sığorta ödənişi: ${loss} − ${deduct} = ${loss-deduct} AZN.\n\nBu, tədris nümunəsidir; faktiki ödəniş müqavilə, limit və istisnalardan asılıdır. [1]`,f:['Şərtli və şərtsiz franşizanın fərqi nədir?','Sığorta limiti ödənişə necə təsir edir?']},en:{ex:'KASKO exclusions depend on the policy. A loss outside coverage or a valid contractual exclusion may lead to no payment. Exceeding a limit does not automatically invalidate the whole claim; payment may be capped. An unconditional deductible is subtracted from the covered loss, rather than denying a loss above the deductible. Actual decisions depend on policy terms and the facts. [1] [2] [3]',def:'A deductible is the portion of a covered loss retained by the insured, or a payment threshold. An unconditional deductible is subtracted; a conditional deductible may allow full covered loss payment above the threshold. Actual payment depends on the policy. [1]',ex2:(l,d)=>`Suppose a covered repair costs AZN ${l} and the unconditional deductible is AZN ${d}. The illustrative payment is ${l} − ${d} = AZN ${l-d}. Actual payments depend on policy terms, limits and exclusions. [1]`,f:['How do conditional and unconditional deductibles differ?','How does a coverage limit affect payment?']},ru:{ex:'Исключения КАСКО зависят от договора. Если событие не покрывается или применимо договорное исключение, выплаты может не быть. Превышение лимита не означает автоматический отказ во всей выплате: выплата может быть ограничена лимитом. Безусловная франшиза вычитается из покрываемого убытка. Решение зависит от договора и обстоятельств. [1] [2] [3]',def:'Франшиза — часть покрываемого убытка за счёт страхователя или порог выплаты. Безусловная франшиза вычитается, а при условной возможна выплата без вычета выше порога. Реальная выплата зависит от договора. [1]',ex2:(l,d)=>`Допустим, покрываемый ремонт стоит ${l} AZN, безусловная франшиза — ${d} AZN. Учебный расчёт: ${l} − ${d} = ${l-d} AZN. Реальная выплата зависит от договора, лимитов и исключений. [1]`,f:['Чем отличаются условная и безусловная франшизы?','Как лимит влияет на выплату?']}};
export function curatedQuality(question,language,history,catalog){
 const w=words[language];if(!w)return null;
 const prior=[...history].reverse().find(m=>m.role==='user'&&!isFollowup(m.text))?.text||'';
 const contextual=isFollowup(question)?prior+' '+question:question;
 const make=(answer,ids)=>{const entries=ids.map(id=>catalog.find(e=>e.id===id));if(entries.some(e=>!e))return null;return {answer,entries,engine:'curated',followups:w.f.filter(q=>![question,...history.map(m=>m.text)].some(t=>norm(t)===norm(q)))};};
 if(kasko(contextual)&&exclusions(question))return make(w.ex,['exclusions','deductible','coverage']);
 if(deductible(contextual)&&example(question)&&!exclusions(question)){
  const count=history.filter(m=>m.role==='user'&&example(m.text)).length;
  const pairs=[[1500,300],[2400,400],[800,150],[1800,250],[3200,500]];const recent=history.filter(m=>m.role==='assistant').map(m=>m.text.replace(/[ ,]/g,''));const unused=pairs.find(([l,d])=>!recent.some(t=>t.includes(String(l))&&t.includes(String(d))));const [l,d]=unused??pairs[count%pairs.length];return make(w.ex2(l,d),['deductible']);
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
