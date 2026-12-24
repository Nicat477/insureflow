import { allowsFunctional } from '@/features/privacy/consent-store'
// Persist only general educational text; documents, account results and quote data
// are deliberately kept in RAM. No raw files, context handles or auth credentials.
// if-copilot-v101
import type { GuideTarget } from './workspace-guide.mjs'
const guideTargets: readonly string[]=['/','/payments','/applications','/properties','/calculator','/claims','/customers','/policies']
export type SavedSource={title:string;text:string;source:string;url?:string;section?:string;reviewedOn?:string;publisher?:string}
export type SavedMessage={id:string;role:'user'|'assistant';text:string;scope:'knowledge';origin?:string;sources?:SavedSource[];target?:GuideTarget}
export type SavedChat={id:string;title:string;messages:SavedMessage[];scope:'knowledge';answerLanguage?:'az'|'en'|'ru'}
const string=(v:unknown,n:number):v is string=>typeof v==='string'&&v.length<=n
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
function source(v:unknown):SavedSource|null{
 if(!object(v)||!string(v.title,500)||!string(v.text,12000)||!string(v.source,500))return null
 const s:SavedSource={title:v.title,text:v.text,source:v.source}
 for(const k of ['section','reviewedOn','publisher'] as const){if(string(v[k],500))s[k]=v[k]}
 if(string(v.url,2048)){try{const u=new URL(v.url);if(u.protocol==='https:'&&!u.username&&!u.password)s.url=u.href}catch{/* no URL */}}
 return s
}
function cleanMessage(v:unknown):SavedMessage|null{
 if(!object(v)||v.scope!=='knowledge'||!string(v.id,128)||!string(v.text,20000)||!['user','assistant'].includes(String(v.role))||v.documentKey||v.attachmentName||v.rows||(v.target&&!(v.role==='assistant'&&v.origin==='Workspace guide'&&typeof v.target==='string'&&guideTargets.includes(v.target)))||v.quote)return null
 const m:SavedMessage={id:v.id,text:v.text,role:v.role as SavedMessage['role'],scope:'knowledge'}
 if(string(v.origin,300))m.origin=v.origin
 if(v.role==='assistant'&&v.origin==='Workspace guide'&&typeof v.target==='string'&&guideTargets.includes(v.target))m.target=v.target as GuideTarget
 if(Array.isArray(v.sources))m.sources=v.sources.slice(0,8).map(source).filter((s):s is SavedSource=>s!==null)
 return m
}
export function sanitizeHistory(v:unknown):SavedChat[]{
 if(!Array.isArray(v))return []
 const result:SavedChat[]=[];const seen=new Set<string>()
 for(const c of v.slice(0,10)){
  if(!object(c)||!string(c.id,128)||!string(c.title,100)||!Array.isArray(c.messages)||!c.messages.length||seen.has(c.id))continue
  if(c.draft||c.document||(Array.isArray(c.documents)&&c.documents.length))continue
  // Never persist mixed conversations: even a question may refer to private records.
  const messages=c.messages.slice(-40).map(cleanMessage)
  if(messages.some(m=>m===null)||messages[messages.length-1]?.role!=='assistant')continue
  const next:SavedChat={id:c.id,title:c.title,messages:messages as SavedMessage[],scope:'knowledge'}
  if(c.answerLanguage==='az'||c.answerLanguage==='en'||c.answerLanguage==='ru')next.answerLanguage=c.answerLanguage
  result.push(next);seen.add(c.id)
 }
 return result
}
const key=(accountId:string)=>`insureflow:copilot:history:v1:${accountId}`
export function loadHistory(accountId:string|null):SavedChat[]{
 if(!accountId||!allowsFunctional())return []
 try{const raw=localStorage.getItem(key(accountId));return raw&&raw.length<=2_000_000?sanitizeHistory(JSON.parse(raw)):[]}catch{return []}
}
export function saveHistory(accountId:string|null,chats:unknown):boolean{
 if(!accountId||!allowsFunctional())return false
 try{const data=sanitizeHistory(chats);let raw=JSON.stringify(data);while(raw.length>1_500_000&&data.length){data.pop();raw=JSON.stringify(data)};if(data.length)localStorage.setItem(key(accountId),raw);else localStorage.removeItem(key(accountId));return true}catch{return false}
}
