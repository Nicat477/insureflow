import {test} from 'node:test';import assert from 'node:assert/strict';
import {workspaceGuide as g,navigationIntent} from './workspace-guide.mjs';
import {makeRagStore} from './copilot-rag.mjs';import {catalog} from './copilot-store.mjs';
const h=(...q)=>q.map(text=>({role:'user',text}));
for(const [lang,q,kind,target] of [
 ['az','Sığorta hadisələri üzrə müraciətlər hardan baxırıq','claimView','/claims'],
 ['az','idarəetmə panelində nələrə baxa bilirik','dashboard','/'],
 ['az','avtomobil sığortasını almaq isttəyirəm','motor','/calculator'],
 ['az','maşınımı sığortalamaq fikrim var','motor','/calculator'],
 ['az','Hadisələrin siyahısını görmək istəyirəm','claimView','/claims'],
 ['az','Müştəri siyahısına hardan baxım','customerView','/customers'],
 ['az','ödəniş tarixçəsini harada görə bilərəm','paymentView','/payments'],
 ['en','Where can I view past claims?','claimView','/claims'],
 ['en','I would like to purchase vehicle insurance','motor','/calculator'],
 ['en','What can I see on the dashboard?','dashboard','/'],
 ['ru','Где посмотреть список страховых случаев?','claimView','/claims'],
 ['ru','Хочу купить автострахование','motor','/calculator'],
 ['ru','Что можно увидеть на панели управления?','dashboard','/'],
 ['az','Səfər sığortası götürmək istəyirəm','travel','/calculator'],
 ['az','Sağlamlıq sığortasını almaq istəyirəm','health','/calculator']])test(q,()=>{const r=g(q,lang);assert.equal(r?.kind,kind);assert.equal(r?.target,target)});
test('pronoun followups across repeated turns, unrelated topic resets',()=>{assert.equal(g('bəs bu sığortanı neçə götürə bilərəm','az',h('avtomobil sığortasını almaq isttəyirəm')).target,'/calculator');assert.equal(g('How can I buy this insurance?','en',h('I need travel insurance','Where do I go?')).kind,'travel');assert.equal(g('bəs bu sığortanı neçə götürə bilərəm','az',h('avtomobil sığortası','IBNR nədir?')),null)});
test('view and create differ; definitions not hijacked',()=>{assert.equal(g('How do I report a claim?','en').kind,'claim');assert.equal(g('How does a claim work?','en'),null);assert.equal(g('Avtomobil sığortası nədir?','az'),null);assert.equal(g('My active policies','en'),null);assert.equal(g('Hadisələrimi göstər','az'),null)});
test('known routes bypass I/O; unresolved app action does not return lexical definition',async()=>{const doc=catalog.find(x=>x.id==='deductible');const bad=()=>{throw Error('unexpected I/O')};const store=makeRagStore({},{env:{},fetcher:bad});assert.equal((await store.answerCopilot('Dashboardda nələri görə bilərəm?','az',bad)).engine,'dialogue');const r=await store.answerCopilot('Tətbiqdə arxiv bölməsini necə aça bilərəm?','az',async()=>[doc]);assert.equal(r.engine,'dialogue');assert.deepEqual(r.entries,[])});
test('unrecognized navigation uses semantic model rather than embedding if local conversation enabled',async()=>{let calls=0;const store=makeRagStore({},{env:{COPILOT_LOCAL_AI:'1',COPILOT_LOCAL_CONVERSATION:'1'},fetcher:async(url,opts)=>{assert.ok(url.endsWith('/chat'));const body=JSON.parse(opts.body);assert.equal(body.think,false);const content=++calls===1?{intent:'app',ids:[]}:{kind:'app',answer:'InsureFlow does not have a verified archive page. Review Policies for existing records.'};return {ok:true,json:async()=>({done:true,message:{content:JSON.stringify(content)}})}}});const r=await store.answerCopilot('How do I access the archive section in this app?','en',async()=>[catalog[0]]);assert.equal(calls,2);assert.match(r.answer,/archive/);assert.deepEqual(r.entries,[])});
test('reject model selecting insurance explanation for explicit navigation',async()=>{let calls=0;const store=makeRagStore({},{env:{COPILOT_LOCAL_AI:'1',COPILOT_LOCAL_CONVERSATION:'1'},fetcher:async()=>{calls++;return {ok:true,json:async()=>({done:true,message:{content:JSON.stringify({intent:'insurance',ids:['deductible']})}})}}});const r=await store.answerCopilot('How do I open the archive section in this app?','en',async()=>[catalog[0]]);assert.equal(calls,1);assert.match(r.answer,/exact steps/);assert.deepEqual(r.entries,[])});
