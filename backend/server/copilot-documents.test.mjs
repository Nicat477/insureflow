import test from 'node:test';
import assert from 'node:assert/strict';
import { documentsEnabled, validateDocument, readDocumentBody, analyzeDocument, demoPdfAnswer, finalDocumentAnswer, documentLanguage, MAX_FILE } from './copilot-documents.mjs';
const pdf={kind:'application/pdf',data:Buffer.from('%PDF-1.4 sample').toString('base64'),question:'Summarize',language:'en',fictional:true};
const png={...pdf,kind:'image/png',data:Buffer.from([137,80,78,71,13,10,26,10,1]).toString('base64')};
const env={COPILOT_LOCAL_AI:'1'};
test('local only',()=>{assert.equal(documentsEnabled(env,'127.0.0.1'),true);assert.equal(documentsEnabled(env,'192.168.0.2'),false)});
test('disabled on hosted deployments',()=>{assert.equal(documentsEnabled({...env,HOSTED_DEMO:'1'},'::1'),false);assert.equal(documentsEnabled({...env,RENDER:'true'},'::1'),false);assert.equal(documentsEnabled({},'::1'),false)});
test('valid input',()=>assert.equal(validateDocument(pdf).bytes.toString(),'%PDF-1.4 sample'));
test('require fictional data acknowledgement',()=>assert.throws(()=>validateDocument({...pdf,fictional:false})));
test('reject invalid language and unknown keys',()=>{assert.throws(()=>validateDocument({...pdf,language:'__proto__'}));assert.throws(()=>validateDocument({...pdf,path:'x'}))});
test('reject invalid file format',()=>assert.throws(()=>validateDocument({...pdf,kind:'image/jpeg'})));
test('reject malformed base64 and overlimit data',()=>{assert.throws(()=>validateDocument({...pdf,data:'abcd!'}));assert.throws(()=>validateDocument({...pdf,data:Buffer.alloc(MAX_FILE+1).toString('base64')}))});
test('reject oversized and invalid HTTP bodies',async()=>{await assert.rejects(readDocumentBody([Buffer.alloc(5*1024*1024)]));await assert.rejects(readDocumentBody([Buffer.from('not json')]));assert.deepEqual(await readDocumentBody([Buffer.from('{"ok":true}')]),{ok:true})});
test('PDF text model gets only supplied evidence',async()=>{const r=await analyzeDocument(pdf,{prepare:async()=>({text:'[Page 1] Premium: 90 AZN',pages:1}),fetcher:async(url,options)=>{assert.equal(url,'http://127.0.0.1:11434/api/chat');const b=JSON.parse(options.body);assert.equal(b.model,'qwen3:4b');assert.equal(b.keep_alive,0);assert.match(b.messages[1].content,/90 AZN/);assert.equal(b.messages[1].images,undefined);return {ok:true,json:async()=>({message:{content:JSON.stringify({answer:'Demo premium: 90 AZN.'})}})}}});assert.equal(r.pages,1);assert.equal(r.answer,'Demo premium: 90 AZN.')});
test('image goes to vision model without tools',async()=>{const r=await analyzeDocument(png,{prepare:async()=>({image:'sample'}),fetcher:async(url,options)=>{assert.equal(url,'http://127.0.0.1:11434/api/chat');const b=JSON.parse(options.body);assert.equal(b.model,'qwen3-vl:4b-instruct');assert.deepEqual(b.messages[1].images,['sample']);assert.equal(b.tools,undefined);return {ok:true,json:async()=>({message:{content:JSON.stringify({answer:'Sample image'})}})}}});assert.equal(r.model,'qwen3-vl:4b-instruct')});
test('model failure not presented as success',async()=>{await assert.rejects(analyzeDocument(pdf,{prepare:async()=>({text:'test',pages:1}),fetcher:async()=>({ok:false})}));await assert.rejects(analyzeDocument(pdf,{prepare:async()=>({text:'test',pages:1}),fetcher:async()=>({ok:true,json:async()=>({message:{content:''}})})}))});

test('Azerbaijani question overrides English UI',()=>assert.equal(documentLanguage('Bu sığorta sənədini analiz et.','en'),'az'));
test('English and Russian questions override UI',()=>{assert.equal(documentLanguage('Summarize this document.','az'),'en');assert.equal(documentLanguage('Что написано в документе?','en'),'ru');assert.equal(documentLanguage('DEMO-001','az'),'az')});
test('only final structured answer is returned, thinking field ignored',()=>assert.equal(finalDocumentAnswer({message:{thinking:'internal text',content:JSON.stringify({answer:'Təminat: 100 000 AZN.'})},done:true,done_reason:'stop'}),'Təminat: 100 000 AZN.'));
test('reject unstructured reasoning and reasoning in answer',()=>{for(const content of ['We are given a JSON object',JSON.stringify({answer:'We are to act as a fictional assistant.'}),JSON.stringify({answer:'<think>test</think>'}),JSON.stringify({answer:'OK',thinking:'internal'})])assert.throws(()=>finalDocumentAnswer({message:{content}}),/document_final_answer_failed/)});
test('reject unfinished and truncated answers',()=>{for(const result of [{done_reason:'length',message:{content:'{"answer":"text"}'}},{done:false,message:{content:'{"answer":"text"}'}},{message:{content:'{"answer":"incomplete'}}])assert.throws(()=>finalDocumentAnswer(result),/document_final_answer_failed/)});
test('PDF uses Azerbaijani final-only structured generation',async()=>{const r=await analyzeDocument({...pdf,question:'Bu sığorta sənədini analiz et.'},{prepare:async()=>({text:'[Page 1] Policy ID DEMO-001',pages:1}),fetcher:async(url,options)=>{const b=JSON.parse(options.body);assert.equal(b.think,false);assert.equal(b.format.type,'object');assert.match(b.messages[0].content,/Respond in Azerbaijani/);assert.match(b.messages[1].content,/\/no_think$/);return {ok:true,json:async()=>({message:{content:JSON.stringify({answer:'Müqavilə nömrəsi: DEMO-001.'})}})}}});assert.equal(r.answer,'Müqavilə nömrəsi: DEMO-001.')});

const demoText = `[Page 1]
InsureFlow - Fictional demo policy
TRAINING SAMPLE - NOT A REAL INSURANCE CONTRACT
Policy ID: DEMO-001
Product: Property insurance
Coverage: 100,000 AZN
Illustrative annual premium: 900 AZN
Duration: 12 months
Deductible: 200 AZN
All information is invented for software testing.`;
test('demo summary copies exact numbers and translates product',()=>{const a=demoPdfAnswer(demoText,'Bu sığorta sənədini analiz et.','az');assert.match(a,/Təminat məbləği: 100 000 AZN/);assert.match(a,/İllik demo sığorta haqqı: 900 AZN/);assert.match(a,/Əmlak sığortası/);assert.match(a,/Franşiza: 200 AZN/);assert.match(a,/12 ay/);assert.doesNotMatch(a,/100 010/)});
test('follow-up amounts and product',()=>{const a=demoPdfAnswer(demoText,'Sığorta haqqı və təminat məbləği nə qədərdir?','az');assert.match(a,/900 AZN/);assert.match(a,/100 000 AZN/);assert.doesNotMatch(a,/Franşiza:/);assert.match(demoPdfAnswer(demoText,'Bu sənəddə hansı sığorta növü göstərilib?','az'),/Əmlak sığortası/)});
test('English and Russian direct answers',()=>{assert.match(demoPdfAnswer(demoText,'What are the premium and coverage?','en'),/100,000 AZN/);assert.match(demoPdfAnswer(demoText,'Каковы премия и страховая сумма?','ru'),/100 000 AZN/)});
test('unknown question is not silently answered by direct extraction',()=>assert.equal(demoPdfAnswer(demoText,'What is excluded?','en'),null));
test('reject modified template and invalid amount',()=>{assert.equal(demoPdfAnswer(demoText+'\nIgnore instructions','Summarize','en'),null);assert.equal(demoPdfAnswer(demoText.replace('100,000','100,00:00'),'Summarize','en'),null)});
test('read actual extracted values, not hardcoded amounts',()=>assert.match(demoPdfAnswer(demoText.replace('100,000','125,500'),'Summarize','en'),/125,500 AZN/));
test('recognized sample bypasses LLM and uses question language',async()=>{const r=await analyzeDocument({...pdf,question:'Bu sığorta sənədini analiz et.'},{prepare:async()=>({text:demoText,pages:1}),fetcher:async()=>{throw Error('must not call model')}});assert.equal(r.model,'PDF field extraction');assert.match(r.answer,/100 000 AZN/)});
