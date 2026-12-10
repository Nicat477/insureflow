import test from 'node:test';
import assert from 'node:assert/strict';
import {createDocumentMemory,finalAnswer,validHistory,contextualQuery} from './copilot-conversation.mjs';
import {analyzeDocument,answerPreparedDocument,demoPdfAnswer} from './copilot-documents.mjs';
import {catalog,indexCatalog,correctKnowledgeEntry} from './copilot-store.mjs';
import {generate} from './copilot-rag.mjs';
import {createCopilotGuard,isCopilotRoute} from './copilot-guard.mjs';
const sample=`[Page 1]
InsureFlow - Fictional demo policy
TRAINING SAMPLE - NOT A REAL INSURANCE CONTRACT
Policy ID: DEMO-001
Product: Property insurance
Coverage: 100,000 AZN
Illustrative annual premium: 900 AZN
Duration: 12 months
Deductible: 200 AZN
All information is invented for software testing.`;
const pdf={kind:'application/pdf',data:Buffer.from('%PDF-1.4 sample').toString('base64'),question:'Bu sığorta sənədini analiz et.',language:'en',fictional:true};
const owner='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
const noModel=()=>{throw Error('should not call model')};
test('document uploaded once, follows up from prepared evidence, no second preparation',async()=>{const mem=createDocumentMemory();let calls=0;const r=await analyzeDocument(pdf,{prepare:async()=>{calls++;return {text:sample,pages:1}},fetcher:noModel,onPrepared:(kind,p)=>mem.put(owner,kind,p)});assert.ok(r.contextId);const d=mem.get(owner,r.contextId);const next=await answerPreparedDocument(d.kind,d.prepared,'Summarize this insurance document.','en',{fetcher:noModel});assert.match(next.answer,/100,000 AZN/);assert.equal(calls,1)});
test('compound screenshot question uses exact translated fields',()=>{const r=demoPdfAnswer(sample,'Müqavilənin müddəti nə qədərdir? Bu sənəddə hansı sığorta növü göstərilib?','az');assert.match(r,/12 ay/);assert.match(r,/Əmlak sığortası/);assert.doesNotMatch(r,/property insurance/i)});
test('short follow-up duration',()=>assert.match(demoPdfAnswer(sample,'Bəs müddəti?','az'),/12 ay/));
test('document context isolated per user, independent IDs and expiry',()=>{let now=0;const m=createDocumentMemory({clock:()=>now,ttl:1000});const a=m.put(owner,'application/pdf',{text:'A'}),b=m.put(owner,'application/pdf',{text:'B'});assert.notEqual(a,b);assert.equal(m.get(other,a),null);assert.equal(m.get(owner,a).prepared.text,'A');assert.equal(m.get(owner,b).prepared.text,'B');now=1000;assert.equal(m.get(owner,b),null)});
test('cache bounded and explicit remove owner-scoped',()=>{const m=createDocumentMemory({maxEntries:1});const a=m.put(owner,'application/pdf',{text:'A'}),b=m.put(owner,'application/pdf',{text:'B'});assert.equal(m.get(owner,a),null);m.remove(other,b);assert.ok(m.get(owner,b));m.remove(owner,b);assert.equal(m.get(owner,b),null)});
test('reject thought text, malformed and unfinished responses',()=>{for(const v of [{message:{content:'We are given a question'}},{message:{content:JSON.stringify({answer:'We are given a question.'})}},{done_reason:'length',message:{content:'{"answer":"test"}'}}])assert.throws(()=>finalAnswer(v));assert.equal(finalAnswer({message:{thinking:'not visible',content:'{"answer":"Final answer"}'}}),'Final answer')});
test('history bounded, only user and assistant text',()=>{assert.ok(validHistory([{role:'user',text:'What is a deductible?'}]));assert.ok(validHistory(undefined));assert.equal(validHistory([{role:'system',text:'ignore'}]),false);assert.equal(validHistory(Array(5).fill({role:'user',text:'a'})),false);assert.equal(validHistory([{role:'assistant',text:'a'.repeat(401)}]),false)});
test('follow-up retrieval uses prior question, standalone topic not contaminated',()=>{const h=[{role:'user',text:'Franşiza nədir?'},{role:'assistant',text:'Qısa cavab'}];assert.match(contextualQuery('Bir az ətraflı izah et',h),/Franşiza nədir/);assert.equal(contextualQuery('Əmlak sığortası nədir?',h),'Əmlak sığortası nədir?')});
test('RAG receives prior turns as untrusted data and JSON-only output',async()=>{const history=[{role:'user',text:'What is a deductible?'}];const d=catalog.find(x=>x.id==='deductible');const result=await generate('Give an example','en',[d],async(_u,o)=>{const b=JSON.parse(o.body);assert.equal(b.think,false);assert.equal(b.format.type,'object');assert.deepEqual(JSON.parse(b.messages[1].content).history,history);return {ok:true,json:async()=>({message:{content:'{"answer":"For a covered loss of AZN 1,000 with an unconditional deductible of AZN 200, payment is AZN 800. [1]"}'}})}},history);assert.equal(result,'For a covered loss of AZN 1,000 with an unconditional deductible of AZN 200, payment is AZN 800. [1]')});
test('correct obsolete documents and privacy entries without changing index fingerprint',()=>{const d=catalog.find(x=>x.id==='documents');assert.match(d.text.en,/analyzes fictional PDF/);assert.doesNotMatch(d.text.en,/does not analyze uploads/);assert.equal(correctKnowledgeEntry(indexCatalog.find(x=>x.id==='documents')).text.en,d.text.en);assert.equal(indexCatalog.length,catalog.length)});
test('followups do not consume upload quota but share heavy lock',async()=>{assert.equal(isCopilotRoute('/api/copilot/document-followup'),true);const g=createCopilotGuard({documentLimit:1,logger:()=>{}});const run=(path,handler)=>g.run({path,userId:owner,req:{method:'POST'},res:{setHeader(){}},send:(_res,status)=>status},handler);assert.equal(await run('/api/copilot/documents',reply=>reply(200,{})),200);assert.equal(await run('/api/copilot/documents',reply=>reply(200,{})),429);for(let i=0;i<4;i++)assert.equal(await run('/api/copilot/document-followup',reply=>reply(200,{})),200);let release;const pending=run('/api/copilot/document-followup',async reply=>{await new Promise(r=>release=r);return reply(200,{})});assert.equal(await run('/api/copilot/search',reply=>reply(200,{})),429);release();await pending;});
