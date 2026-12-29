import {test,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {runSemanticAgent} from './copilot-agent-v12101.mjs';
import {cloudAnswer} from './copilot-hybrid-v10.mjs';
import {catalog} from './copilot-store.mjs';
import {resetGroqStateForTests} from './copilot-groq-v1282.mjs';
import {estimate} from './domain.mjs';
const user='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', other='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
const env={COPILOT_AGENT_V12101:'1',COPILOT_AGENT_V12102:'1',COPILOT_AGENT_V12103:'1',COPILOT_AGENT_V12104:'1',COPILOT_CLOUD_AI:'1',GROQ_API_KEY:'mock-only',COPILOT_GROQ_STREAM:'0'};
const offline={...env,COPILOT_CLOUD_AI:'0',GROQ_API_KEY:''};
const noRead={accountRead:async()=>assert.fail('Unexpected account read')};
const noCloud=async()=>assert.fail('Unexpected provider call');
const choice=(name,args)=>({finish_reason:'tool_calls',message:{tool_calls:[{type:'function',function:{name,arguments:JSON.stringify(args)}}]}});
const toolResponse=(name,args)=>new Response(JSON.stringify({choices:[choice(name,args)]}),{status:200});
const run=(question,opts={})=>runSemanticAgent(question,opts.language||'az',opts.user||user,opts.storage||noRead,{env,now:Date.parse('2026-12-29'),...opts});
beforeEach(resetGroqStateForTests);
// New numbers and question wording, not a measurement of live LLM understanding.
for(const [q,language,expected] of [
 ['Təmir üçün zərər 2860 manatdır, şərtsiz franşiza 175 manatdır.','az','2 685 AZN'],
 ['Ziyan 89.5 manat, şərtsiz franşiza 125 AZN.','az','0 AZN'],
 ['Zərər 731 AZN, şərtli franşiza 730 AZN.','az','731 AZN'],
 ['Covered loss 875.65 AZN and unconditional deductible 32.15 AZN.','en','843.5 AZN'],
 ['Ущерб 920 AZN, безусловная франшиза 85 AZN.','ru','835 AZN'],
])test('offline holdout: '+q,async()=>{const r=await run(q,{language,env:offline,fetcher:noCloud});assert.equal(r.handled,true);assert.ok(r.answer.includes(expected),r.answer);});
const h=[{role:'user',text:'Zərər 2860 AZN, şərtsiz franşiza 175 AZN.'}];
test('multi-turn context follows latest values offline',async()=>{const q='Bəs zərər 6120 manat olsa?';const a=await run(q,{env:offline,history:h,fetcher:noCloud});assert.match(a.answer,/5 945 AZN/);const b=await run('Franşiza 400 manat olsa necə?',{env:offline,history:[...h,{role:'user',text:q}],fetcher:noCloud});assert.match(b.answer,/5 720 AZN/);});
test('fresh conversation cannot inherit amounts',async()=>{const r=await run('Franşiza 400 manat olsa necə?',{env:offline,fetcher:noCloud});assert.doesNotMatch(r.answer||'',/Nümunəvi sığorta ödənişi:/);});
const premium=(product,coverage,months)=>({product,coverage,months});
const plan=async(q,args)=>run(q,{fetcher:async()=>toolResponse('calculate_premium',args)});
for(const [q,args,language] of [
 ['72000 AZN əmlak üçün 6 aylıq sığorta haqqını hesabla',premium('Property',72000,6),'az'],
 ['Calculate car insurance premium for 24000 AZN for 3 months',premium('Motor',24000,3),'en'],
 ['Рассчитай премию страхования имущества 80000 AZN на 12 месяцев',premium('Property',80000,12),'ru'],
])test('explicit correct premium: '+q,async()=>{const r=await run(q,{language,fetcher:async()=>toolResponse('calculate_premium',args)});assert.ok(r.answer.includes(estimate(args.product,args.coverage,args.months).toFixed(2)+' AZN'),r.answer);});
for(const [q,args] of [
 ['72000 AZN əmlak üçün 6 aylıq sığorta haqqını hesabla',premium('Health',72000,6)],
 ['72000 USD əmlak üçün 6 aylıq sığorta haqqını hesabla',premium('Property',72000,6)],
 ['72000 AZN üçün 6 aylıq sığorta haqqını hesabla',premium('Property',72000,6)],
 ['72000 AZN əmlak üçün 6 günlük sığorta haqqını hesabla',premium('Property',72000,6)],
 ['72000 AZN əmlak üçün 6 aylıq sığorta haqqını hesabla',premium('Property',72000,12)],
 ['72000 AZN əmlak və avtomobil üçün 6 aylıq sığorta haqqını hesabla',premium('Property',72000,6)],
 ['-72000 AZN əmlak üçün 6 aylıq sığorta haqqını hesabla',premium('Property',72000,6)],
 ['72000 AZN əmlak üçün 6 aylıq sığorta haqqını 10% endirimlə hesabla',premium('Property',72000,6)],
])test('reject incorrect or ambiguous premium plan: '+q+' '+args.product+' '+args.months,async()=>{const r=await plan(q,args);assert.equal(r.handled,true);assert.doesNotMatch(r.answer,/Nümunəvi sığorta haqqı:/);});
const snapshot={db:{policies:[{id:'POL-QA811',customer:'Demo Person',type:'Property',premium:620,status:'Active',start:'2026-11-01',end:'2027-11-01'},{id:'POL-QA812',customer:'Demo Person',type:'Motor',premium:300,status:'Expired',start:'2025-01-01',end:'2026-01-01'}],claims:[{id:'CLM-QA21',policyId:'POL-QA811',status:'In review',date:'2026-12-25',amount:421}],applications:[],customers:[]},finance:[]};
const read=(resource,filter)=>({requests:[{resource,filter}]});
test('native tool path: workspace data never appears in provider payload',async()=>{let reads=0,calls=0;const r=await run('Mənim hansı sığorta müqavilələrim hələ aktivdir?',{storage:{accountRead:async id=>{assert.equal(id,user);reads++;return structuredClone(snapshot)}},fetcher:async(url,o)=>{calls++;assert.doesNotMatch(o.body,/POL-QA811|Demo Person|aaaaaaaa-aaaa/);assert.equal(JSON.parse(o.body).tool_choice,'required');return toolResponse('read_workspace',read('policies','active'));}});assert.equal(reads,1);assert.equal(calls,1);assert.match(r.answer,/POL-QA811/);assert.doesNotMatch(r.answer,/POL-QA812|Demo Person/);});
test('fresh snapshot is read for every request, no private cache',async()=>{let reads=0;const storage={accountRead:async()=>{const s=structuredClone(snapshot);if(reads++)s.db.policies[0].status='Expired';return s;}};const opts={storage,fetcher:async()=>toolResponse('read_workspace',read('policies','active'))};const q='Aktiv müqavilələrimi göstər';assert.match((await run(q,opts)).answer,/POL-QA811/);assert.doesNotMatch((await run(q,opts)).answer,/POL-QA811/);assert.equal(reads,2);});
test('exact record access is scoped by authenticated identity',async()=>{const storage={accountRead:async id=>id===user?snapshot:{db:{policies:[],claims:[],applications:[],customers:[]},finance:[]}};const opts={storage,env:offline,fetcher:noCloud};assert.match((await run('POL-QA811 haqqında məlumat ver',opts)).answer,/POL-QA811/);assert.match((await run('POL-QA811 haqqında məlumat ver',{...opts,user:other})).answer,/tapılmadı/);});
for(const [name,args] of [['delete_all',{}],['read_workspace',{requests:[{resource:'policies',filter:'active',userId:other}]}],['read_workspace',read('claims','active')]])test('invalid provider tool does not read storage: '+name+' '+JSON.stringify(args),async()=>{let reads=0;const r=await run('Aktiv müqavilələrimi göstər',{storage:{accountRead:async()=>{reads++;return snapshot}},fetcher:async()=>toolResponse(name,args)});assert.equal(reads,0);assert.doesNotMatch(r.answer,/POL-QA811/);});
test('shared provider limit blocks both account and knowledge call',async()=>{let calls=0;const fetcher=async()=>{calls++;return new Response('{}',{status:429,headers:{'Retry-After':'60'}})};const r=await run('Aktiv müqavilələrimi göstər',{fetcher});assert.match(r.answer,/limit/i);const k=await cloudAnswer('What happens to my cover when travelling abroad?','en',[],[],catalog,{env,fetcher});assert.equal(calls,1);assert.match(k.answer,/limit/i);});
test('public answer with unsupported citation rejected, no invented evidence',async()=>{const fetcher=async()=>new Response(JSON.stringify({choices:[{finish_reason:'stop',message:{content:JSON.stringify({answer:'It covers everything. [7]',kind:'grounded',ids:['travel'],followups:[]})}}]}),{status:200});const r=await cloudAnswer('What if I get ill abroad?','en',[],[],catalog,{env,fetcher});assert.notEqual(r?.engine,'cloud');assert.doesNotMatch(r?.answer||'',/covers everything/);});
test('unseen natural public question is not intercepted by account router',async()=>{const r=await run('Səfərdə xəstələnsəm hansı xərclər qarşılana bilər?',{fetcher:noCloud});assert.equal(r.handled,false);});
