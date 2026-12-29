import { performance } from 'node:perf_hooks';
const routes = new Map([['/api/copilot/search','search'],['/api/copilot/tools','tools'],['/api/copilot/agent','agent'],['/api/copilot/documents','documents'],['/api/copilot/document-followup','document_followup']]);
const engines = new Set(['lexical','hybrid','rag','cloud','dialogue','curated']);
const validUser = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isCopilotRoute = path => routes.has(path);
export async function readCopilotBody(req) {
  const chunks=[]; let size=0;
  for await (const chunk of req) { const b=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk); size+=b.length; if(size>8192)throw Error('Body too large'); chunks.push(b); }
  const value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)));
  if(!value || typeof value!=='object' || Array.isArray(value))throw Error('Invalid JSON object');
  return value;
}
export function createCopilotGuard({clock=()=>performance.now(),logger=line=>console.info(line),windowMs=60000,perUser=24,globalLimit=120,documentLimit=3,maxUsers=1024,maxActive=8,reportEvery=20}={}) {
  const users=new Map(); let windowStart=clock(),globalCount=0,active=0,heavy=0,completed=0;
  let metrics={};
  function record(route,status,elapsed,engine) {
    const statusGroup=status===429?'limited':status>=500?'server_error':status>=400?'client_error':status>=200&&status<300?'ok':'other';
    const key=route+':'+statusGroup+(engines.has(engine)?':'+engine:'');
    const item=metrics[key]??={count:0,totalMs:0,maxMs:0};
    const ms=Math.max(0,Math.round(elapsed));item.count++;item.totalMs+=ms;item.maxMs=Math.max(item.maxMs,ms);
    completed++;
    if(completed>=reportEvery){const line=JSON.stringify({event:'copilot_metrics',windowRequests:completed,metrics});metrics={};completed=0;try{logger(line)}catch{/* observability must not break the response */}}
  }
  function acquire(user,route){
    const now=clock();
    if(now-windowStart>=windowMs){windowStart=now;globalCount=0;users.clear();}
    const retryAfter=Math.max(1,Math.ceil((windowMs-(now-windowStart))/1000));
    const reject=(reason,retry=retryAfter)=>({ok:false,reason,retryAfter:retry});
    if(globalCount>=globalLimit)return reject('rate_limit');
    const key=user.toLowerCase(); let state=users.get(key);
    if(!state){if(users.size>=maxUsers)return reject('rate_limit');state={count:0,docs:0};users.set(key,state);}
    if(state.count>=perUser||route==='documents'&&state.docs>=documentLimit)return reject('rate_limit');
    const isHeavy=route==='agent'||route==='search'||route==='documents'||route==='document_followup';
    if(active>=maxActive||isHeavy&&heavy>=1)return reject('busy',5);
    globalCount++;state.count++;if(route==='documents')state.docs++;active++;if(isHeavy)heavy++;
    let released=false;
    return {ok:true,release(){if(released)return;released=true;active--;if(isHeavy)heavy--;}};
  }
  return {async run({path,userId,req,res,send},handler){
    const route=routes.get(path);if(!route)throw Error('Unsupported Copilot route');
    const start=clock();let status=500,engine;
    const reply=(code,value)=>{status=code;if(route==='search'&&code===200&&engines.has(value?.engine))engine=value.engine;return send(res,code,value);};
    // No unverified identity, request content or headers enter the counters or logs.
    if(typeof userId!=='string'||!validUser.test(userId)){record(route,401,clock()-start);return send(res,401,{message:'Sign in to access Copilot.'});}
    if(req.method!=='POST'){record(route,405,clock()-start);return send(res,405,{message:'POST required.'});}
    const lease=acquire(userId,route);
    if(!lease.ok){res.setHeader('Retry-After',String(lease.retryAfter));record(route,429,clock()-start);return send(res,429,{message:lease.reason==='busy'?'Copilot is busy. Try again shortly.':'Copilot request limit reached. Try again later.'});}
    try {return await handler(reply);}
    catch {if(!res.headersSent&&!res.destroyed)return reply(503,{message:'Copilot request could not be completed.'});}
    finally {lease.release();record(route,status,clock()-start,engine);}
  }};
}
