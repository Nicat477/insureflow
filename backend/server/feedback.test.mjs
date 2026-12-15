import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { randomUUID } from 'node:crypto';
import { validateFeedback,makeFeedbackStore } from './feedback-store.mjs';
import { handleFeedback } from './feedback-route.mjs';
const userId=randomUUID(), input={requestId:randomUUID(),rating:5,category:'design',comment:'Nice',page:'/customers'};
test('valid input trims text',()=>assert.equal(validateFeedback({...input,comment:' Nice '}).comment,'Nice'));
for(const [name,value] of Object.entries({rating:0,category:'unknown',page:'/customers?secret=1',comment:'a'.repeat(1001),requestId:'invalid',userId:randomUUID()})) test('rejects '+name,()=>assert.equal(validateFeedback({...input,[name]:value}),null));
async function route({data=input,method='POST',headers={'content-type':'application/json'},id=userId,result={kind:'created',id:randomUUID()},raw,throws=false}={}){
 const req=Readable.from([Buffer.from(raw??JSON.stringify(data))]);req.method=method;req.headers=headers;
 let called=0;let reply;await handleFeedback({req,res:{},send:(_r,status,body)=>{reply={status,body}},storage:{saveFeedback:async (uid,body)=>{called++;assert.equal(uid,userId);assert.deepEqual(body,input);if(throws)throw Error('db');return result}},userId:id,allowedOrigins:['http://localhost:5173']});return {...reply,called};
}
test('anonymous blocked before store',async()=>assert.deepEqual(await route({id:null}),{status:401,body:{message:'Sign in to access your workspace.'},called:0}));
test('GET cannot read feedback',async()=>assert.equal((await route({method:'GET'})).status,405));
test('origin rejected',async()=>assert.equal((await route({headers:{'content-type':'application/json',origin:'https://other.example'}})).status,403));
test('invalid media rejected',async()=>assert.equal((await route({headers:{'content-type':'text/plain'}})).status,415));
test('invalid JSON rejected',async()=>assert.equal((await route({raw:'{'})).status,400));
test('oversized body rejected',async()=>assert.equal((await route({raw:'a'.repeat(8193)})).status,413));
test('create confirmation only after store',async()=>assert.equal((await route()).status,201));
test('duplicate is successful',async()=>assert.equal((await route({result:{kind:'duplicate',id:randomUUID()}})).status,200));
test('rate limit',async()=>assert.equal((await route({result:{kind:'limited'}})).status,429));
test('changed payload conflicts',async()=>assert.equal((await route({result:{kind:'conflict'}})).status,409));
test('database failure no false success',async()=>assert.equal((await route({throws:true})).status,503));
function mockStore({old,total=0,fail=false}={}){let queries=[];let client={query:async(q,p)=>{queries.push([q,p]);if(q.includes('SELECT id,'))return {rows:old?[old]:[]};if(q.includes('count(*)'))return {rows:[{total}]};if(fail&&q.startsWith('INSERT'))throw Error('insert failed');return {rows:[]}},release:()=>{}};return {store:makeFeedbackStore({connect:async()=>client}),queries};}
test('store locks per user, parameterizes and commits insert',async()=>{const {store,queries}=mockStore();const res=await store.saveFeedback(userId,input);assert.equal(res.kind,'created');assert.ok(queries.some(([q,p])=>q.includes('pg_advisory_xact_lock')&&p[0].endsWith(userId)));const [,params]=queries.find(([q])=>q.startsWith('INSERT'));assert.deepEqual(params.slice(1),[userId,input.requestId,5,'design','Nice','/customers']);assert.equal(queries.at(-1)[0],'COMMIT');});
test('duplicate bypasses rate count and insert',async()=>{const id=randomUUID(),{store,queries}=mockStore({old:{...input,id},total:5});assert.deepEqual(await store.saveFeedback(userId,input),{kind:'duplicate',id});assert.ok(!queries.some(([q])=>q.startsWith('INSERT')||q.includes('count(*)')));});
test('rate limit skips insertion',async()=>{const {store,queries}=mockStore({total:5});assert.equal((await store.saveFeedback(userId,input)).kind,'limited');assert.ok(!queries.some(([q])=>q.startsWith('INSERT')));});
test('failed insert rolls back',async()=>{const {store,queries}=mockStore({fail:true});await assert.rejects(store.saveFeedback(userId,input));assert.equal(queries.at(-1)[0],'ROLLBACK');});
test('migration uses private table and RLS',async()=>{const {store,queries}=mockStore();await store.initializeFeedback();assert.ok(queries.some(([q])=>q.includes('CREATE TABLE IF NOT EXISTS insureflow_private.feedback')));assert.ok(queries.some(([q])=>q.includes('ENABLE ROW LEVEL SECURITY')));});
