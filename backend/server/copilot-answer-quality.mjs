import { isEchoAnswer } from './workspace-guide.mjs';
// if-copilot-v102
// Heuristics, not a factual entailment verifier. All facts still require retrieved evidence.
const norm=s=>s.toLowerCase().replace(/ı/g,'i').replace(/ə/g,'e').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const exampleIntent=q=>/\b(?:misal|numune|reqem\w*|example|numbers|calculation)\b|пример|цифр/u.test(norm(q));
export const benefitIntent=q=>/\b(?:fayda\w*|ustunlu\w*|benefits?|advantages?)\b|польз|преимущ/u.test(norm(q));
export const relationIntent=q=>/\b(?:elaqe\w*|bagli\w*|relationship|related|relate\w*|connection)\b|связ|отношен/u.test(norm(q));
const words=s=>norm(s).split(' ').filter(w=>w.length>=4&&!['nedir','what','does','this','that','with','about','bunun','bunu','nece','elaqesi','hansidir','misal','numune','example','relation','related','relationship','sigorta','insurance'].includes(w));
const contains=(answer,word)=>norm(answer).split(' ').some(w=>w===word||(word.length>=5&&(w.startsWith(word)||word.startsWith(w)&&w.length>=5)));
export class AnswerQualityError extends Error {}
export function validateAnswerQuality(answer,question,entries,language,history=[],anchor=''){
 const plain=norm(answer.replace(/\[\d+\]/g,''));
 if(!plain||isEchoAnswer(answer,question)||[question,...history.filter(m=>m.role==='user').map(m=>m.text)].some(q=>norm(q)===plain))throw new AnswerQualityError('Echoed user question');
 const citations=[...answer.matchAll(/\[(\d+)\]/g)].map(m=>Number(m[1]));
 if(!citations.length||citations.some(n=>n<1||n>entries.length))throw new AnswerQualityError('Missing or invalid evidence citation');
 if(/(?:^|[^\p{L}])(?:ödəni|demidir)\s*(?:[:.!?]|$)/iu.test(answer))throw new AnswerQualityError('Incomplete or malformed wording');
 if(/\.{3}|…|сокращени[ея] для краткости|omitted for brevity|qisaliq ucun ixtisar/iu.test(answer))throw new AnswerQualityError('Incomplete answer placeholder');
 const cited=citations.map(n=>entries[n-1]);
 if(benefitIntent(question)&&cited.some(e=>/(?:Faydası:|Benefit:|Польза:)/iu.test(e.text[language]))&&!/(?:azal|q[əe]na[əe]t|reduc|lower|уменьш|снижа)/iu.test(answer))throw new AnswerQualityError('Benefit explanation omitted');
 if((exampleIntent(question)||benefitIntent(question))&&history.some(m=>m.role==='assistant'&&norm(m.text.replace(/\[\d+\]/g,''))===plain))throw new AnswerQualityError('Repeated previous answer');
 if(exampleIntent(question)&&cited.some(e=>/\d/.test(e.text[language]))&&!/\d/.test(answer.replace(/\[\d+\]/g,'')))throw new AnswerQualityError('Numeric example omitted');
 if(relationIntent(question)&&anchor){
  const subject=words(anchor), target=words(question).filter(w=>!['hansi','nedir','nədir','what','how','between','connection','baglidir','elaqesi'].includes(w));
  if(subject.length&&!subject.some(w=>contains(answer,w)))throw new AnswerQualityError('Previous topic omitted');
  if(target.length&&!target.some(w=>contains(answer,w)))throw new AnswerQualityError('Requested topic omitted');
 }
 return answer;
}
