import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCopilotGuard,isCopilotRoute,readCopilotBody } from './copilot-guard.mjs';
const a='11111111-1111-1111-1111-111111111111', b='22222222-2222-2222-2222-222222222222';
function call(g,route='tools',userId=a,handler=reply=>reply(200,{answer:'SECRET'}),method='POST'){
 const res={headers:{},setHeader(k,v){this.headers[k]=v}};const req={method};
 return g.run({path:'/api/copilot/'+route,userId,req,res,send:(_,status,body)=>({status,body,headers:res.headers})},handler);
}
const quiet={logger:()=>{}};
test('only known Copilot routes match',()=>{assert.equal(isCopilotRoute('/api/copilot/search'),true);assert.equal(isCopilotRoute('/api/policies'),false);assert.equal(isCopilotRoute('/api/copilot/no'),false)});
test('verified UUID required',async()=>{let entered=false;assert.equal((await call(createCopilotGuard(quiet),'tools','bad',()=>{entered=true})).status,401);assert.equal(entered,false)});
test('POST required',async()=>{assert.equal((await call(createCopilotGuard(quiet),'tools',a,undefined,'GET')).status,405)});
test('per-account limit and independent accounts',async()=>{const g=createCopilotGuard({...quiet,perUser:1});assert.equal((await call(g)).status,200);const r=await call(g,'tools',a.toUpperCase());assert.equal(r.status,429);assert.ok(Number(r.headers['Retry-After'])>0);assert.equal((await call(g,'tools',b)).status,200)});
test('window resets',async()=>{let now=0;const g=createCopilotGuard({...quiet,clock:()=>now,perUser:1});await call(g);assert.equal((await call(g)).status,429);now=60000;assert.equal((await call(g)).status,200)});
test('global limit',async()=>{const g=createCopilotGuard({...quiet,globalLimit:1});await call(g);assert.equal((await call(g,'tools',b)).status,429)});
test('bounded account map',async()=>{const g=createCopilotGuard({...quiet,maxUsers:1});await call(g);assert.equal((await call(g,'tools',b)).status,429)});
test('documents have separate budget',async()=>{const g=createCopilotGuard({...quiet,documentLimit:1});await call(g,'documents');assert.equal((await call(g,'documents')).status,429);assert.equal((await call(g,'tools')).status,200)});
test('search and document never overlap; tools can run',async()=>{const g=createCopilotGuard(quiet);let finish;const first=call(g,'search',a,async reply=>{await new Promise(r=>{finish=r});return reply(200,{engine:'rag'})});assert.equal((await call(g,'documents',b)).status,429);assert.equal((await call(g,'search',b)).status,429);assert.equal((await call(g,'tools',b)).status,200);finish();await first;assert.equal((await call(g,'documents',b)).status,200)});
test('global concurrency cap',async()=>{const g=createCopilotGuard({...quiet,maxActive:1});let finish;const first=call(g,'tools',a,async reply=>{await new Promise(r=>{finish=r});return reply(200,{})});assert.equal((await call(g,'tools',b)).status,429);finish();await first;assert.equal((await call(g,'tools',b)).status,200)});
test('exceptions release capacity, hide private errors',async()=>{const g=createCopilotGuard(quiet);const r=await call(g,'search',a,()=>{throw Error('SECRET')});assert.equal(r.status,503);assert.ok(!JSON.stringify(r).includes('SECRET'));assert.equal((await call(g,'search')).status,200)});
test('metrics are aggregate, no UUID, question or response',async()=>{const logs=[];const g=createCopilotGuard({logger:x=>logs.push(x),reportEvery:2});await call(g,'search',a,r=>r(200,{engine:'rag',answer:'SECRET'}));await call(g,'tools',b);assert.equal(logs.length,1);assert.ok(logs[0].includes('search:ok:rag'));for(const secret of [a,b,'SECRET'])assert.ok(!logs[0].includes(secret));assert.equal(JSON.parse(logs[0]).windowRequests,2)});
test('strict UTF8 handles split characters',async()=>{const b=Buffer.from(JSON.stringify({question:'Əmlak'}));assert.deepEqual(await readCopilotBody([b.subarray(0,14),b.subarray(14)]),{question:'Əmlak'})});
test('rejects invalid utf8, oversized body and arrays',async()=>{await assert.rejects(readCopilotBody([Buffer.from([255])]));await assert.rejects(readCopilotBody([Buffer.alloc(8193)]));await assert.rejects(readCopilotBody([Buffer.from('[]')]))});
