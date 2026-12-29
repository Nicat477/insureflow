import { readGroqStream, matchesSchema } from './copilot-stream-v1285.mjs';
import { resilienceEnabled, resilientGroq, resetResilience } from './copilot-resilience-v12104.mjs';
// V12.8.2: Groq-only, opt-in, no paid-provider fallback.
const models=['openai/gpt-oss-120b','openai/gpt-oss-20b'];
const diagnostic=(env,event,details={})=>{if(env.RENDER==='true'||env.COPILOT_GROQ_DIAGNOSTICS==='1')console.warn(JSON.stringify({event:'copilot_groq_'+event,...details}));};
const endpoint='https://api.groq.com/openai/v1/chat/completions';
export const groqEnabled=env=>env.COPILOT_CLOUD_AI==='1'&&typeof env.GROQ_API_KEY==='string'&&env.GROQ_API_KEY.trim().length>0;
// Per-process rolling request budget, not a provider billing control. Restart resets counters.
let requests=[];const blocked=new Map();let authUntil=0;
const bounded=(v,d,max)=>{const n=Number(v);return Number.isInteger(n)&&n>=0?Math.min(n,max):d};
function reserve(env,now){
 requests=requests.filter(t=>now-t<86400000);
 if(requests.length>=bounded(env.COPILOT_GROQ_DAILY_CAP,90,90)||requests.filter(t=>now-t<60000).length>=bounded(env.COPILOT_GROQ_MINUTE_CAP,8,8))return false;
 requests.push(now);return true;
}
export async function groqJSON(env,fetcher,name,schema,instructions,data,timeout,maxTokens,stream){
 if(!groqEnabled(env)){diagnostic(env,'disabled');throw Error('Cloud AI disabled');}
 const useStream=!!stream&&name==='copilot_answer'&&env.COPILOT_GROQ_STREAM!=='0';
 if(resilienceEnabled(env))return resilientGroq({env,fetcher,signal:stream?.signal,timeout,operation:'knowledge',bodyFor:model=>({
    model,messages:[{role:'system',content:instructions+(useStream?' Return a JSON object exactly matching this schema: '+JSON.stringify(schema):'')},{role:'user',content:JSON.stringify(data)}],
    reasoning_effort:'low',max_completion_tokens:Math.max(1024,maxTokens+768),
    ...(useStream?{stream:true,reasoning_format:'hidden',response_format:{type:'text'}}:{response_format:{type:'json_schema',json_schema:{name,strict:true,schema}}})
   }),decode:async response=>{
    let value;if(useStream)value=await readGroqStream(response,stream.onProgress);else{const b=await response.json(),c=b.choices?.[0];if(c?.finish_reason!=='stop'||c.message?.refusal||typeof c.message?.content!=='string'||c.message.content.length>12000)throw Error('Invalid completion');value=JSON.parse(c.message.content);}
    if(!matchesSchema(value,schema))throw Error('Invalid schema');return value;
   }});
 const deadline=Date.now()+Math.min(timeout,25000);
 for(const model of models){
  const now=Date.now();if(now>=deadline||now<authUntil||stream?.signal?.aborted)break;
  if((blocked.get(model)||0)>now)continue;
  if(!reserve(env,now)){diagnostic(env,'local_budget',{stage:name});break;}
  try{
   const response=await fetcher(endpoint,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+env.GROQ_API_KEY.trim(),'Content-Type':'application/json; charset=utf-8'},signal:stream?.signal?AbortSignal.any([stream.signal,AbortSignal.timeout(Math.max(1,deadline-now))]):AbortSignal.timeout(Math.max(1,deadline-now)),body:JSON.stringify({
    model,messages:[{role:'system',content:instructions+(useStream?' Return a JSON object exactly matching this schema: '+JSON.stringify(schema):'')},{role:'user',content:JSON.stringify(data)}],
    reasoning_effort:'low',max_completion_tokens:Math.max(1024,maxTokens+768),
    ...(useStream?{stream:true,reasoning_format:'hidden',response_format:{type:'text'}}:{response_format:{type:'json_schema',json_schema:{name,strict:true,schema}}})
   })});
   if(!response.ok){
    diagnostic(env,'http_error',{status:response.status,model,stage:name,stream:useStream});
    if(response.status===401||response.status===403){authUntil=Date.now()+60000;break;}
    if(response.status===429){
     const raw=response.headers?.get('retry-after');const secs=raw&&Number(raw);
     const wait=Number.isFinite(secs)&&secs>0?secs*1000:60000;
     blocked.set(model,Date.now()+Math.min(86400000,Math.max(1000,wait)));
    }
    if(response.status===402)break;
    continue;
   }
   if(useStream){const value=await readGroqStream(response,stream.onProgress);if(!matchesSchema(value,schema))throw Error('Invalid streamed schema');return value;}
   const body=await response.json();const choice=body.choices?.[0],content=choice?.message?.content;
   if(choice?.finish_reason!=='stop'||choice.message.refusal||typeof content!=='string'||!content.trim()||content.length>12000)continue;
   return JSON.parse(content);
  }catch{diagnostic(env,'transport_or_schema',{model,stage:name,stream:useStream});/* bounded next model, then local fallback */}
 }
 throw Error('Groq unavailable or budget exhausted');
}
// Only for isolated unit tests.
export function resetGroqStateForTests(){requests=[];blocked.clear();authUntil=0;resetResilience();}


// V12.10.1: native tool selection, using the SAME rolling request budget as RAG.
// No account results or tool outputs are sent to Groq; the server formats them.
export async function groqToolPlan(env,fetcher,tools,instructions,question,signal){
 const fail=code=>Object.assign(new Error('Groq routing unavailable'),{code});
 if(!groqEnabled(env))throw fail('unavailable');
 if(resilienceEnabled(env))return resilientGroq({env,fetcher,signal,timeout:18000,operation:'tool_plan',bodyFor:model=>({model,messages:[{role:'system',content:instructions},{role:'user',content:question}],tools,tool_choice:'required',parallel_tool_calls:false,reasoning_effort:'low',max_completion_tokens:1536,stream:false}),decode:async response=>{const b=await response.json(),c=b.choices?.[0];if(!c||c.finish_reason!=='tool_calls'||!Array.isArray(c.message?.tool_calls)||c.message.tool_calls.length!==1||c.message.refusal)throw Error('Invalid tool completion');return c;}});
 const deadline=Date.now()+18000;
 let limited=false;
 for(const model of models){
  const now=Date.now();
  if(signal?.aborted||now>=deadline||now<authUntil)break;
  if((blocked.get(model)||0)>now){limited=true;continue;}
  if(!reserve(env,now))throw fail('rate_limit');
  let response;
  try{response=await fetcher(endpoint,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+env.GROQ_API_KEY.trim(),'Content-Type':'application/json'},signal:signal?AbortSignal.any([signal,AbortSignal.timeout(Math.max(1,deadline-now))]):AbortSignal.timeout(Math.max(1,deadline-now)),body:JSON.stringify({model,messages:[{role:'system',content:instructions},{role:'user',content:question}],tools,tool_choice:'required',parallel_tool_calls:false,reasoning_effort:'low',max_completion_tokens:1536,stream:false})});}
  catch{continue;}
  if(response.status===401||response.status===403){authUntil=Date.now()+60000;throw fail('unavailable');}
  if(response.status===429){const raw=response.headers?.get('retry-after');const secs=Number(raw);blocked.set(model,Date.now()+Math.min(86400000,Math.max(1000,Number.isFinite(secs)&&secs>0?secs*1000:60000)));throw fail('rate_limit');}
  if(response.status===402||response.status===400)throw fail('unavailable');
  if(!response.ok)continue;
  try{const body=await response.json();return body.choices?.[0];}catch{continue;}
 }
 throw fail(limited?'rate_limit':'unavailable');
}
