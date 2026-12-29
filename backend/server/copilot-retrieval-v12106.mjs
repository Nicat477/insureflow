import {queryTerms} from './copilot-store.mjs';
// Bounded local first-stage retrieval. The LLM still chooses and validates evidence
// semantically within this shortlist. No per-question canned answers.
const stop=new Set('sigorta insurance страхование страховка hansi hansilar nece nedir ne qeder mene men menim bizim bu o bir olan olar edir ede neye ucun kimi ile vaxt zamani what which how can could would should does do my me i it this that when while if help cover coverage costs expenses policy policies contract contracts sığorta'.split(' '));
const words=s=>queryTerms(String(s||'')).filter(t=>t.length>=3&&!stop.has(t));
const overlap=(a,b)=>a===b?1:(Math.min(a.length,b.length)>=4&&(a.startsWith(b)||b.startsWith(a)))?0.65:0;
const score=(q,ts)=>q.reduce((s,t)=>s+Math.max(0,...ts.map(u=>overlap(t,u))),0);
export function shortlist(question,history,lexical,catalog,language,{maxBytes=3300,maxDocs=8}={}){
 const q=words(question),context=words(history.map(m=>m.text).join(' ')),hints=new Set(lexical.map(e=>e.id));
 const ranked=catalog.map((e,i)=>{const title=words(e.title[language]),terms=words(e.terms),body=words(e.text[language]);return {e,i,score:5*score(q,title)+4*score(q,terms)+1.4*score(q,body)+1.2*score(context,title)+score(context,terms)+0.35*score(context,body)+(hints.has(e.id)?3:0)};}).sort((a,b)=>b.score-a.score||a.i-b.i);
 const docs=[];for(const {e,score:s} of ranked){if(docs.length>=maxDocs||s<=0)break;const doc={id:e.id,title:e.title[language],text:e.text[language]};if(Buffer.byteLength(JSON.stringify([...docs,doc]))<=maxBytes)docs.push(doc);}
 return docs;
}

// A compact multilingual-independent topic index lets the model request missing
// evidence by ID, instead of requiring all 101 full texts in the initial prompt.
export function topicIndex(catalog,maxBytes=4400){
 const index=[];for(const e of catalog){const item=[e.id,e.title.en];if(Buffer.byteLength(JSON.stringify([...index,item]))>maxBytes)break;index.push(item);}return index;
}
export function requestedDocs(ids,catalog,language,maxBytes=3300){
 const docs=[];for(const id of ids){const e=catalog.find(x=>x.id===id);if(!e)throw Error('Unknown topic ID');const doc={id:e.id,title:e.title[language],text:e.text[language]};if(Buffer.byteLength(JSON.stringify([...docs,doc]))>maxBytes)throw Error('Selected evidence exceeds budget');docs.push(doc);}return docs;
}
