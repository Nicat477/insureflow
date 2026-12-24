// Provider SSE reader. Only final validated JSON is returned; reasoning never leaves this module.
export async function readGroqStream(response,onProgress){
 if(!response.body)throw Error('Missing stream');
 const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
 let buffer='',content='',finished=false,done=false,bytes=0,last=0;
 function event(raw){
  for(const line of raw.split(/\r?\n/)){
   if(!line.startsWith('data:'))continue;
   const data=line.slice(5).trim();if(data==='[DONE]'){done=true;continue;}
   const item=JSON.parse(data);if(item.error)throw Error('Provider error');
   const c=item.choices?.[0];if(!c)continue;
   if(c.delta?.refusal)throw Error('Refused');
   if(typeof c.delta?.content==='string'){content+=c.delta.content;if(content.length>12000)throw Error('Oversized answer');if(Date.now()-last>=160){last=Date.now();onProgress?.('generating');}}
   if(c.finish_reason){if(c.finish_reason!=='stop')throw Error('Incomplete answer');finished=true;}
  }
 }
 try{
  while(!done){const {value,done:eof}=await reader.read();if(eof)break;bytes+=value.byteLength;if(bytes>512000)throw Error('Oversized stream');buffer+=decoder.decode(value,{stream:true});let m;while((m=/\r?\n\r?\n/.exec(buffer))){event(buffer.slice(0,m.index));buffer=buffer.slice(m.index+m[0].length);}}
  buffer+=decoder.decode();if(buffer.trim())event(buffer);if(!done||!finished||!content.trim())throw Error('Truncated stream');return JSON.parse(content);
 }finally{try{await reader.cancel()}catch{}reader.releaseLock();}
}
export function matchesSchema(value,schema){
 if(schema.enum&&!schema.enum.includes(value))return false;
 if(schema.type==='string')return typeof value==='string';
 if(schema.type==='array')return Array.isArray(value)&&value.length<=30&&value.every(v=>matchesSchema(v,schema.items));
 if(schema.type==='object')return !!value&&typeof value==='object'&&!Array.isArray(value)&&schema.required.every(k=>Object.hasOwn(value,k))&&Object.keys(value).every(k=>Object.hasOwn(schema.properties,k)&&matchesSchema(value[k],schema.properties[k]));
 return false;
}
export function openCopilotStream(res){
 const controller=new AbortController();let ended=false;
 res.writeHead(200,{'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'});res.flushHeaders?.();
 const write=value=>{if(!ended&&!res.destroyed&&!res.writableEnded)res.write(JSON.stringify(value)+'\n');};
 const close=()=>{ended=true;clearInterval(timer);controller.abort();};
 const timer=setInterval(()=>write({type:'heartbeat'}),10000);timer.unref?.();res.once('close',close);
 write({type:'progress',phase:'retrieving'});
 return {signal:controller.signal,onProgress:phase=>write({type:'progress',phase}),reply(code,value){if(ended)return;write(code===200?{type:'result',value}:{type:'error',message:'Copilot request could not be completed.'});ended=true;clearInterval(timer);res.end();}};
}
