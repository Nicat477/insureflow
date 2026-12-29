import { createHash } from 'node:crypto';
const MODELS=['openai/gpt-oss-120b','openai/gpt-oss-20b'];
const ENDPOINT='https://api.groq.com/openai/v1/chat/completions';
const num=(v,d,max)=>v!==undefined&&v!==''&&Number.isInteger(Number(v))&&Number(v)>=0?Math.min(Number(v),max):d;
const error=(code,retryAt=0)=>Object.assign(new Error('Copilot provider: '+code),{code,retryAt});
let attempts=[],inFlight=0,blockedUntil=0,blockedCode='rate_limit',modelUntil=new Map();
const cache=new Map();
export function resetResilience(){attempts=[];inFlight=0;blockedUntil=0;blockedCode='rate_limit';modelUntil.clear();cache.clear();}
export const resilienceEnabled=env=>env.COPILOT_AGENT_V12104==='1';
function log(env,event,fields={}){if(env.COPILOT_GROQ_LOG==='1')console.info(JSON.stringify({component:'copilot-provider',event,...fields}));}
function header(response,name){return response.headers?.get?.(name)??null;}
function quota(response){const fields={};for(const [key,name] of [['remainingRequests','x-ratelimit-remaining-requests'],['remainingTokens','x-ratelimit-remaining-tokens']]){const v=header(response,name);if(v!==null&&/^\d{1,15}$/.test(v))fields[key]=Number(v);}return fields;}
export function retryDelay(raw,now=Date.now()){
 if(raw===null||raw===undefined||String(raw).trim()==='')return 60000;
 const n=Number(raw);if(Number.isFinite(n)&&n>=0)return Math.min(86400000,Math.max(1000,Math.ceil(n*1000)));
 const date=Date.parse(raw);return Number.isFinite(date)?Math.min(86400000,Math.max(1000,date-now)):60000;
}
function reserve(env,now){
 attempts=attempts.filter(t=>now-t<86400000);
 const minute=attempts.filter(t=>now-t<60000),dailyCap=num(env.COPILOT_GROQ_DAILY_CAP,90,90),minuteCap=num(env.COPILOT_GROQ_MINUTE_CAP,8,8);
 if(attempts.length>=dailyCap)throw error('rate_limit',attempts.length?attempts[0]+86400000:0);
 if(minute.length>=minuteCap)throw error('rate_limit',minute.length?minute[0]+60000:0);
 attempts.push(now);
}
function setBlock(code,until){if(until>=blockedUntil){blockedUntil=until;blockedCode=code;}}
async function discard(response){try{await response.body?.cancel();}catch{}}
// One shared budget for native tool selection and public knowledge. No request payloads in logs.
export async function resilientGroq({env,fetcher,signal,timeout,operation,bodyFor,decode}){
 if(signal?.aborted)throw error('cancelled');
 if(env.COPILOT_CLOUD_AI!=='1'||!env.GROQ_API_KEY?.trim())throw error('unavailable');
 if(Date.now()<blockedUntil)throw error(blockedCode,blockedUntil);
 if(inFlight>=Math.max(1,num(env.COPILOT_GROQ_CONCURRENCY,2,2)))throw error('busy');
 inFlight++;
 const deadline=Date.now()+Math.max(1,Math.min(timeout,25000));let last='unavailable';
 try{
  for(let i=0;i<MODELS.length;i++){
   const model=MODELS[i],now=Date.now();
   if(signal?.aborted)throw error('cancelled');
   if(now>=deadline)throw error('timeout');
   if(now<blockedUntil)throw error(blockedCode,blockedUntil);
   if((modelUntil.get(model)||0)>now)continue;
   try{reserve(env,now);}catch(e){log(env,'budget',{operation,code:e.code});throw e;}
   const body=JSON.stringify(bodyFor(model));
   const remaining=deadline-now,attemptTimeout=Math.min(remaining,i===0?Math.max(1,Math.ceil(remaining*0.65)):remaining);
   const timer=AbortSignal.timeout(Math.max(1,attemptTimeout));const combined=signal?AbortSignal.any([signal,timer]):timer;
   let response;
   try{response=await fetcher(ENDPOINT,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+env.GROQ_API_KEY.trim(),'Content-Type':'application/json; charset=utf-8'},signal:combined,body});}
   catch{last=signal?.aborted?'cancelled':timer.aborted?'timeout':'network';log(env,'attempt',{operation,model,code:last,ms:Date.now()-now});if(last==='cancelled')throw error(last);continue;}
   if(signal?.aborted){await discard(response);throw error('cancelled');}
   if(!response.ok){const status=response.status;await discard(response);log(env,'attempt',{operation,model,status,ms:Date.now()-now,...quota(response)});
    if(status===429){const until=Date.now()+retryDelay(header(response,'retry-after'));setBlock('rate_limit',until);throw error('rate_limit',until);}
    if(status===401||status===403||status===402){setBlock('unavailable',Date.now()+60000);throw error('unavailable');}
    if(status===413)throw error('payload_too_large');
    if(status===400||status===422||status===404)throw error('configuration');
    if(status>=500||status===408){last='unavailable';modelUntil.set(model,Date.now()+5000);continue;}
    throw error('unavailable');
   }
   try{const value=await decode(response);if(signal?.aborted)throw error('cancelled');if(timer.aborted)throw error('timeout');log(env,'success',{operation,model,ms:Date.now()-now,inputBytes:Buffer.byteLength(body),...quota(response)});return value;}
   catch(e){last=signal?.aborted?'cancelled':timer.aborted?'timeout':'invalid_response';log(env,'attempt',{operation,model,code:last,ms:Date.now()-now});if(last==='cancelled')throw error(last);}
  }
  throw error(last);
 }finally{inFlight--;}
}
// Only exact public catalog titles, no history or app navigation; no account/route cache.
// Cache is scoped to the full public corpus revision, locale and exact canonical title.
export function publicCacheKey(question,language,history,catalog,appOnly){
 if(appOnly||history.length||!['az','en','ru'].includes(language))return null;
 const q=question.trim();if(!catalog.some(e=>e.title?.[language]===q))return null;
 return createHash('sha256').update(JSON.stringify([language,q,catalog])).digest('hex');
}
export function readPublicCache(key,now=Date.now()){if(!key)return null;const v=cache.get(key);if(!v)return null;if(v.expires<=now){cache.delete(key);return null;}return structuredClone(v.value);}
export function writePublicCache(key,value,now=Date.now()){
 if(!key||value?.engine!=='cloud'||!value.entries?.length||typeof value.answer!=='string')return;
 if(cache.size>=64&&!cache.has(key))cache.delete(cache.keys().next().value);
 cache.set(key,{expires:now+300000,value:structuredClone(value)});
}
export function publicProviderMessage(language,code){
 const texts={az:{payload_too_large:'AI sorğusu xidmətin ölçü limitini aşdı. Daha qısa sualla yenidən cəhd edin.',rate_limit:'AI sorğu limiti dolub. Bir qədər sonra yenidən cəhd edin.',busy:'AI hazırda digər sorğuları emal edir. Bir qədər sonra yenidən cəhd edin.',timeout:'AI cavabı vaxtında gəlmədi. Yenidən cəhd edin.',unavailable:'AI xidməti müvəqqəti əlçatan deyil. Sonra yenidən cəhd edin.',invalid_response:'AI cavabını təsdiqləmək mümkün olmadı. Yenidən cəhd edin.'},en:{payload_too_large:'The AI request exceeded the provider size limit. Try a shorter question.',rate_limit:'The AI request limit was reached. Please retry later.',busy:'The AI is handling other requests. Please retry shortly.',timeout:'The AI response timed out. Please try again.',unavailable:'The AI service is temporarily unavailable. Please retry later.',invalid_response:'The AI response could not be verified. Please retry.'},ru:{payload_too_large:'Запрос превысил допустимый размер. Попробуйте более короткий вопрос.',rate_limit:'Лимит запросов ИИ исчерпан. Повторите позже.',busy:'ИИ обрабатывает другие запросы. Повторите чуть позже.',timeout:'Время ожидания ответа ИИ истекло. Повторите запрос.',unavailable:'Сервис ИИ временно недоступен. Повторите позже.',invalid_response:'Не удалось проверить ответ ИИ. Повторите запрос.'}};
 return texts[language]?.[code]||texts[language]?.unavailable||texts.en.unavailable;
}
