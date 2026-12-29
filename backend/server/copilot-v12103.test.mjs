import {test,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {dialogueCalculation,calculationReply,explicitAppNavigation} from './copilot-dialogue-v12103.mjs';
import {publicContext} from './copilot-knowledge-v12103.mjs';
import {cloudAnswer} from './copilot-hybrid-v10.mjs';
import {makeRagStore} from './copilot-rag.mjs';
import {catalog} from './copilot-store.mjs';
import {runSemanticAgent} from './copilot-agent-v12101.mjs';
import {resetGroqStateForTests} from './copilot-groq-v1282.mjs';
beforeEach(resetGroqStateForTests);
const flags={COPILOT_AGENT_V12101:'1',COPILOT_AGENT_V12102:'1',COPILOT_AGENT_V12103:'1'};
const env={...flags,COPILOT_CLOUD_AI:'1',GROQ_API_KEY:'mock-only',RENDER:'true',COPILOT_GROQ_STREAM:'0'};
const user=text=>({role:'user',text});
const base='Maşınıma 3400 manat ziyan dəyib, 500 manat şərtsiz franşizam var. Mənə nə qədər pul düşür?';
const expected={damage:3400,deductible:500,kind:'unconditional'};
const h=[user(base)];
const update='Bəs zərər 5000 manat olsaydı?';
const second='Franşiza 700 manat olsa necə?';
for(const [name,q,history,result] of [
 ['AZ ordinary wording',base,[],expected],
 ['AZ loss follow-up',update,h,{...expected,damage:5000}],
 ['AZ chained deductible change',second,[...h,user(update)],{...expected,damage:5000,deductible:700}],
 ['EN wording','The damage is 900 AZN, unconditional deductible 125 AZN.',[],{damage:900,deductible:125,kind:'unconditional'}],
 ['RU wording','Ущерб 1200 AZN, безусловная франшиза 250 AZN.',[],{damage:1200,deductible:250,kind:'unconditional'}],
 ['Decimal and conditional','Zərər 400,50 AZN, şərtli franşiza 200 AZN.',[],{damage:400.5,deductible:200,kind:'conditional'}],
 ['Missing deductible','Zərər 1500 AZN nə qədər ödənəcək?',[],null],
 ['No type','Zərər 1500, franşiza 300',[],null],
 ['Ambiguous third amount','Zərər 1500, 300 və 400 şərtsiz franşiza',[],null],
 ['Negative input','Zərər -1500, şərtsiz franşiza 300',[],null],
 ['Percent input','Zərər 1500, şərtsiz franşiza 10%',[],null],
 ['Foreign currency','Damage 500 USD, unconditional deductible 20 USD',[],null],
 ['No stale context after new topic',second,[...h,user('Səyahət sığortası nədir?')],null],
 ['No context across new chat',second,[],null],
 ['No assistant-origin numeric context',second,[{role:'assistant',text:base}],null],
 ['No unlabelled number','Bəs 5000 olsa?',h,null],
 ['No over-limit values','Zərər 9999999, şərtsiz franşiza 100',[],null],
 ['No grouped number misread','Zərər 1 500, şərtsiz franşiza 300',[],null],
 ['No 3-decimal amount','Zərər 1500.123, şərtsiz franşiza 300',[],null],
])test(name,()=>assert.deepEqual(dialogueCalculation(q,history),result));
test('zero-floor and conditional thresholds',()=>{assert.match(calculationReply({damage:200,deductible:300,kind:'unconditional'},'az'),/ödənişi: 0 AZN/);assert.match(calculationReply({damage:300,deductible:300,kind:'conditional'},'az'),/ödənişi: 0 AZN/);assert.match(calculationReply({damage:400,deductible:300,kind:'conditional'},'az'),/ödənişi: 400 AZN/);});
test('calculation endpoint logic works offline and never reads account or provider',async()=>{const result=await runSemanticAgent(update,'az','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',{accountRead:()=>assert.fail('account read')},{env:flags,history:h,planner:()=>assert.fail('model called')});assert.equal(result.handled,true);assert.match(result.answer,/4 500 AZN/);});
test('private turn clears older public topic; assistant texts never transmitted',()=>{assert.deepEqual(publicContext([user('Old subject'),user('POL-1234'),{role:'assistant',text:'secret response'},user('New topic')],q=>q.includes('POL-'),()=>false),[user('New topic')]);});
test('UI navigation is distinguished from general education',()=>{assert.equal(explicitAppNavigation('Xaricə gedəndə xəstələnsəm səyahət sığortası nə edir?'),false);assert.equal(explicitAppNavigation('InsureFlow-da hansı düyməyə basım?'),true);});
const mock=(v,calls=[])=>async(url,opts)=>{assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');calls.push(JSON.parse(opts.body));return {ok:true,json:async()=>({choices:[{finish_reason:'stop',message:{content:JSON.stringify(v)}}]})}};
const valid=(ids=['travel'],answer='Səyahət sığortası müqavilədə nəzərdə tutulmuş tibbi xərcləri qarşılaya bilər. [1]')=>({kind:'grounded',ids,answer,followups:[]});
test('bounded evidence and semantic request for missing travel topic',async()=>{const calls=[];const f=async(url,opts)=>{const data=JSON.parse(JSON.parse(opts.body).messages[1].content);return mock(data.catalog.some(e=>e.id==='travel')?valid():{kind:'retrieve',ids:['travel'],answer:'',followups:[]},calls)(url,opts);};const r=await makeRagStore({},{env,fetcher:f}).answerCopilot('Xaricdə xəstələnsəm bu sığorta mənə necə kömək edəcək?','az',async()=>[]);assert.equal(r.engine,'cloud');assert.equal(r.entries[0].id,'travel');assert.ok(calls.length<=2);const data=JSON.parse(calls[0].messages[1].content);assert.ok(data.catalog.length<=6);assert.ok(data.topicIndex.some(e=>e[0]==='travel'));const final=JSON.parse(calls.at(-1).messages[1].content);assert.ok(final.catalog.some(e=>e.id==='travel'&&e.text===catalog.find(c=>c.id==='travel').text.az));});
test('history supports follow-up but does not transmit assistant or private data',async()=>{const calls=[];const r=await cloudAnswer('What if I am abroad?','en',[user('POL-1234'),user('What does travel insurance cover?'),{role:'assistant',text:'private snapshot XYZ'}],[],catalog,{env,fetcher:mock(valid(['travel'],'Travel insurance may cover specified medical expenses abroad, subject to contract terms. [1]'),calls)});assert.equal(r.engine,'cloud');const data=JSON.parse(calls[0].messages[1].content);assert.deepEqual(data.history,[user('What does travel insurance cover?')]);assert.ok(!JSON.stringify(calls).includes('private snapshot XYZ'));});
for(const [name,v] of [['invented source',valid(['does-not-exist'])],['invalid citation',valid(['travel'],'Travel cover. [9]')],['unreferenced source',valid(['travel','health'])],['duplicate source',valid(['travel','travel'])],['general with citation',{...valid([]),kind:'general'}],['echo',valid(['travel'],'Explain travel [1]')],['HTML',valid(['travel'],'<b>Travel</b> [1]')]])test('reject unsafe draft '+name,async()=>{const r=await cloudAnswer('Explain travel','en',[],[],catalog,{env,fetcher:mock(v)});if(['invalid citation','unreferenced source'].includes(name)){assert.equal(r.engine,'curated');assert.match(r.answer,/not a complete answer/);assert.ok(r.answer.includes(catalog.find(e=>e.id==='travel').text.en));assert.notEqual(r.answer,v.answer);assert.doesNotMatch(r.answer,/\[9\]/);}else assert.equal(r,null);});
test('general answer explicitly labelled, no invented citations',async()=>{const r=await cloudAnswer('Is there one insurance for every risk?','en',[],[],catalog,{env,fetcher:mock({kind:'general',ids:[],answer:'Different risks often require different types of cover.',followups:[]})});assert.match(r.answer,/General information/);assert.deepEqual(r.entries,[]);});
test('account query stays private',async()=>{const calls=[];const r=await cloudAnswer('show my policies','en',[],[],catalog,{env,fetcher:mock(valid(),calls)});assert.equal(r.engine,'dialogue');assert.equal(calls.length,0);});
test('v3 flag disabled preserves previous two-call behavior',async()=>{const calls=[];const fetcher=async(url,opts)=>{const b=JSON.parse(opts.body);return mock(b.response_format.json_schema.name==='copilot_route'?{intent:'insurance',ids:['travel']}:{kind:'grounded',answer:'Travel insurance may cover specified costs. [1]',followups:[]},calls)(url,opts)};const r=await cloudAnswer('What about travel insurance?','en',[],[],catalog,{env:{...env,COPILOT_AGENT_V12103:'0'},fetcher});assert.equal(r.engine,'cloud');assert.equal(calls.length,2);});

test('ambiguous numeric follow-up requests clarification without model or account',async()=>{const result=await runSemanticAgent('Bəs 5000 olsa?','az','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',{accountRead:()=>assert.fail('account read')},{env:flags,history:h,planner:()=>assert.fail('model called')});assert.equal(result.handled,true);assert.doesNotMatch(result.answer,/Nümunəvi sığorta ödənişi:/);});
test('new unseen phrasing with different values',()=>{const r=dialogueCalculation('Təmirə dəyən zərər 782.25 manatdır, 123.45 AZN şərtsiz franşiza tətbiq edilir.');assert.deepEqual(r,{damage:782.25,deductible:123.45,kind:'unconditional'});assert.match(calculationReply(r,'az'),/658.8 AZN/);});
test('V3 explicit own records do not enter public cloud',async()=>{const calls=[];const r=await cloudAnswer('Sığortalarımı göstər','az',[],[],catalog,{env,fetcher:mock(valid(),calls)});assert.equal(r.engine,'dialogue');assert.equal(calls.length,0);});
test('provider failure remains a controlled fallback',async()=>{const r=await makeRagStore({},{env,fetcher:async()=>{throw Error('offline')}}).answerCopilot('What if I am sick while overseas?','en',async()=>[]);assert.equal(r.engine,'dialogue');assert.deepEqual(r.entries,[]);assert.match(r.answer,/unavailable/);});
