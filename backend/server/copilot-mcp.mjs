import { pathToFileURL } from 'node:url';
import { tools, callPublicTool } from './copilot-mcp-tools.mjs';
// Minimal MCP 2025-11-25 stdio subset. No network listener, credentials or workspace access.
const version='2025-11-25';
const supported=new Set(['2024-11-05','2025-03-26','2025-06-18',version]);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function createDispatcher(){
 let phase='new';
 return function dispatch(m){
  const id=object(m)&&(typeof m.id==='string'||(typeof m.id==='number'&&Number.isSafeInteger(m.id)))?m.id:null;
  const error=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
  const result=value=>({jsonrpc:'2.0',id,result:value});
  if(!object(m)||m.jsonrpc!=='2.0'||typeof m.method!=='string'||(Object.hasOwn(m,'id')&&id===null))return error(-32600,'Invalid Request');
  if(!Object.hasOwn(m,'id')){if(m.method==='notifications/initialized'&&phase==='initializing')phase='ready';return null;}
  if(m.method==='initialize'){
   if(phase!=='new'||!object(m.params)||typeof m.params.protocolVersion!=='string'||!object(m.params.clientInfo)||!object(m.params.capabilities))return error(-32602,'Invalid initialization');
   phase='initializing';return result({protocolVersion:supported.has(m.params.protocolVersion)?m.params.protocolVersion:version,capabilities:{tools:{listChanged:false}},serverInfo:{name:'insureflow-public-tools',version:'1.0.0'}});
  }
  if(m.method==='ping')return result({});
  if(phase!=='ready')return error(-32002,'Server not initialized');
  if(m.method==='tools/list')return result({tools});
  if(m.method==='tools/call'){
   if(!object(m.params)||typeof m.params.name!=='string'||!tools.some(t=>t.name===m.params.name))return error(-32602,'Unknown or invalid tool');
   try{const data=callPublicTool(m.params.name,m.params.arguments??{});return result({content:[{type:'text',text:JSON.stringify(data)}]});}
   catch{return result({isError:true,content:[{type:'text',text:'Invalid tool arguments. Check the schema.'}]});}
  }
  return error(-32601,'Method not found');
 };
}
export async function serve(input=process.stdin,output=process.stdout){
 const dispatch=createDispatcher();let pending=Buffer.alloc(0);const max=16384;
 const write=msg=>{if(msg)output.write(JSON.stringify(msg)+'\n');};
 for await(const chunk of input){
  pending=Buffer.concat([pending,Buffer.from(chunk)]);
  let i;while((i=pending.indexOf(10))>=0){
   if(i>max)throw Error('Message too large');
   const line=pending.subarray(0,i);pending=pending.subarray(i+1);
   let msg;try{msg=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(line));}catch{write({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}});continue;}
   write(dispatch(msg));
  }
  if(pending.length>max)throw Error('Message too large');
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){serve().catch(()=>{console.error('MCP transport closed.');process.exitCode=1;});}
