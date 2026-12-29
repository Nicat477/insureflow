import {test,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {cloudAnswer} from './copilot-hybrid-v10.mjs';
import {catalog} from './copilot-store.mjs';
import {resetGroqStateForTests} from './copilot-groq-v1282.mjs';
beforeEach(resetGroqStateForTests);
const env={COPILOT_AGENT_V12101:'1',COPILOT_AGENT_V12102:'1',COPILOT_AGENT_V12103:'1',COPILOT_AGENT_V12104:'1',COPILOT_CLOUD_AI:'1',GROQ_API_KEY:'mock-only'};
const q='How does insurance help with a trip abroad?';
const good={kind:'grounded',ids:['travel'],answer:'Travel insurance may cover specified risks during a trip, subject to the terms, exclusions and destination. [1]',followups:[]};
const json=v=>new Response(JSON.stringify({choices:[{finish_reason:'stop',message:{content:JSON.stringify(v)}}]}));
const read=o=>{const b=JSON.parse(o.body);return {system:b.messages[0].content,...JSON.parse(b.messages[1].content)};};
for(const [label,bad,code] of [
 ['citation absent',{...good,answer:good.answer.replace(' [1]','')},'citation_mismatch'],
 ['wrong citation',{...good,answer:good.answer.replace('[1]','[8]')},'citation_mismatch'],
 ['missing source',{...good,ids:[]},'missing_evidence'],
 ['unknown source',{...good,ids:['not-in-catalog']},'invalid_structure_or_source'],
 ['duplicate source',{...good,ids:['travel','travel']},'invalid_structure_or_source'],
 ['echo',{...good,answer:q+' [1]'},'echo_or_repeated_answer'],
 ['markup',{...good,answer:'<b>Unsafe draft</b> [1]'},'incomplete_or_markup'],
 ['URL',{...good,answer:'https://example.com [1]'},'invalid_answer_format'],
 ['unsupported citation',{...good,kind:'general'},'unsupported_citations'],
])test('bounded repair: '+label,async()=>{const calls=[];const r=await cloudAnswer(q,'en',[],[],catalog,{env,fetcher:async(_,o)=>{calls.push(read(o));return json(calls.length===1?bad:good);}});assert.equal(r.engine,'cloud');assert.deepEqual(r.entries.map(e=>e.id),['travel']);assert.equal(r.answer,good.answer);assert.equal(calls.length,2);assert.match(calls[1].system,new RegExp(code));assert.deepEqual(calls[1].topicIndex,[]);assert.ok(calls[1].catalog.some(d=>d.id==='travel'));assert.ok(Buffer.byteLength(JSON.stringify(calls[1].catalog))<=2200);assert.ok(!JSON.stringify(calls[1]).includes('https://example.com'));});
test('repeated invalid draft is never returned, two attempts maximum',async()=>{let n=0;const r=await cloudAnswer(q,'en',[],[],catalog,{env,fetcher:async()=>{n++;return json({...good,answer:'Unsupported answer [9]'});}});assert.equal(n,2);assert.equal(r.engine,'curated');assert.deepEqual(r.entries.map(e=>e.id),['travel']);assert.match(r.answer,/not a complete answer/);assert.ok(r.answer.includes(catalog.find(e=>e.id==='travel').text.en));assert.doesNotMatch(r.answer,/Unsupported answer/);});
test('repair gets 429, no third attempt or bypass',async()=>{let n=0;const r=await cloudAnswer(q,'en',[],[],catalog,{env,fetcher:async()=>++n===1?json({...good,answer:'No citation'}):new Response('{}',{status:429,headers:{'retry-after':'15'}})});assert.equal(n,2);assert.equal(r.engine,'dialogue');assert.match(r.answer,/limit/);});
test('private account requests do not reach repair or model',async()=>{const r=await cloudAnswer('show my policies','en',[],[],catalog,{env,fetcher:()=>assert.fail('private request')});assert.equal(r.engine,'dialogue');});
test('repair never includes model draft, account records, or private history',async()=>{const calls=[];const r=await cloudAnswer(q,'en',[{role:'user',text:'show my policies'},{role:'assistant',text:'POL-QA-SECRET'},{role:'user',text:'Travel insurance'}],[],catalog,{env,fetcher:async(_,o)=>{calls.push(read(o));return json(calls.length===1?{...good,answer:'RAW-DRAFT-SECRET'}:good);}});assert.equal(r.engine,'cloud');assert.equal(calls.length,2);assert.doesNotMatch(JSON.stringify(calls),/POL-QA-SECRET|show my policies|RAW-DRAFT-SECRET/);});
test('diagnostics use fixed codes only; no draft, prompt, or private context',async()=>{const old=process.env.COPILOT_GROQ_LOG,info=console.info,logs=[];process.env.COPILOT_GROQ_LOG='1';console.info=s=>logs.push(JSON.parse(s));try{const r=await cloudAnswer(q,'en',[],[],catalog,{env,fetcher:async()=>json({...good,answer:'UNVERIFIED-SECRET'})});assert.equal(r.engine,'curated');assert.doesNotMatch(r.answer,/UNVERIFIED-SECRET/);assert.deepEqual(logs.map(x=>[x.event,x.reason,x.attempt]),[['rejected','citation_mismatch',1],['repair','citation_mismatch',2],['rejected','citation_mismatch',2],['fallback','verbatim_evidence',2]]);assert.doesNotMatch(JSON.stringify(logs),/UNVERIFIED-SECRET|How does insurance|mock-only/);}finally{console.info=info;if(old===undefined)delete process.env.COPILOT_GROQ_LOG;else process.env.COPILOT_GROQ_LOG=old;}});
test('retrieve then invalid response does not exceed shared semantic request budget',async()=>{let n=0;const r=await cloudAnswer('What about assistance?','en',[],[],catalog,{env,fetcher:async()=>json(++n===1?{kind:'retrieve',ids:['travel'],answer:'',followups:[]}:{...good,answer:'Missing citation'})});assert.equal(n,2);assert.equal(r.engine,'dialogue');});
test('public answer in Azerbaijani repaired without canned question matching',async()=>{let n=0;const az={kind:'grounded',ids:['property'],answer:'Əmlak sığortası yalnız müqavilədə göstərilən risklər üzrə zərəri qarşılaya bilər. İstisna və limitlər müqavilədən asılıdır. [1]',followups:[]};const r=await cloudAnswer('Mənzildə gözlənilmədən zərər olsa nə baş verir?','az',[],[catalog.find(e=>e.id==='property')],catalog,{env,fetcher:async()=>json(++n===1?{...az,answer:'Əmlak sığortası [2]'}:az)});assert.equal(n,2);assert.equal(r.engine,'cloud');assert.equal(r.entries[0].id,'property');});
