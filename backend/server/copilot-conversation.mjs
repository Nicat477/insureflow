import { randomUUID } from 'node:crypto';
export const finalFormat={type:'object',properties:{answer:{type:'string'}},required:['answer'],additionalProperties:false};
export function finalAnswer(result){
 if(result?.done===false||result?.done_reason==='length')throw Error('Incomplete final answer');
 const v=JSON.parse(result?.message?.content);
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length!==1||typeof v.answer!=='string'||!v.answer.trim()||v.answer.length>6000||/<\/?think\b|https?:\/\/|\b(?:we are given|we are to|we must|the evidence (?:string|provided)|hidden prompts|system prompt|steps to answer|let me think|important: we are|steps:\s*1\.)\b/i.test(v.answer))throw Error('Invalid final answer');
 return v.answer.trim();
}
export function validHistory(history){return history===undefined||Array.isArray(history)&&history.length<=4&&history.every(m=>m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).length===2&&['user','assistant'].includes(m.role)&&typeof m.text==='string'&&m.text.length<=400)&&Buffer.byteLength(JSON.stringify(history),'utf8')<=4500;}
export function validKnowledgeHistory(history){return history===undefined||Array.isArray(history)&&history.length<=6&&history.every(m=>m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).length===2&&['user','assistant'].includes(m.role)&&typeof m.text==='string'&&m.text.length<=400)&&Buffer.byteLength(JSON.stringify(history),'utf8')<=5800;}
const normalized = s => s.toLowerCase().replace(/ı/g,'i').replace(/ə/g,'e').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const isSourceQuestion = q => /^(?:(?:bu |hemin |evvelki )?(?:melumati|cavabi|melumatlari) (?:hansi menbe(?:den|lerden)|haradan|hardan|neye esasen)(?: |$)|(?:menbe(?:ni|leri|sini|lerini)?|istinadlari) (?:goster|ver|nedir|hansidir|hansilardir)(?: |$)|(?:hansi menbe(?:den|lerden)?|menbe|menbeler|istinad|istinadlar)$|(?:what (?:is|are) (?:your|the|its) sources?|where (?:did|do) you (?:get|find) (?:this|that|the information)|(?:show|give|cite|list)(?: me)? (?:the |your )?sources?|sources?|references?)(?: |$)|(?:откуда (?:эта|вы|ты|информация)|какие источники|каков источник|(?:покажи|укажи|назови) (?:источник|источники)|источник|источники)(?: |$))/u.test(normalized(q));
export const genericExampleQuestion = (q) => /^(?:(?:please )?(?:give|show|provide)(?: me| us)? (?:an? )?(?:(?:practical|concrete|specific|simple|worked|numerical|real world) )?example(?: please)?|(?:can|could) you (?:give|show|provide)(?: me)? (?:an? )?(?:(?:practical|concrete|specific|simple|worked|numerical) )?example|(?:please )?(?:an? )?(?:(?:practical|concrete|specific|simple|worked|numerical) )?example(?: please)?|(?:приведи(?:те)?|покажи(?:те)?|даи(?:те)?)(?: мне)? (?:конкретныи |практическии |простои |числовои )?пример|(?:конкретныи |практическии |простои |числовои )?пример|(?:объясни(?:те)?|покажи(?:те)?) (?:это )?на (?:конкретном )?примере|(?:mene )?(?:konkret |praktiki |sade |reqemli )?(?:misal|numune)(?: goster| ver| getir)?|(?:bunu )?reqemlerle izah et)$/u.test(normalized(q));
export const isFollowup = q => isSourceQuestion(q) || genericExampleQuestion(q) || /^(?:bes(?: |$)|bir az(?: |$)|daha(?: |$)|(?:basqa|ferqli|yeni) (?:reqem\w* |bir )*(?:ferqli )?(?:numune\w*|misal\w*)(?: |$)|(?:another|different|new) (?:numerical )?example(?: |$)|(?:show|give) (?:me )?(?:another|a different) example(?: |$)|(?:другой|новый) пример(?: |$)|(?:bu|bunun|bunlarin|bunlari|bunu|onun|onlarin|onu|hemin|bele)(?: |$)|novleri(?: |$)|(?:mene (?:konkret )?)?(?:misal|numune)(?: |$)|niye(?: |$)|(?:nece|hansi) (?:hesablanir|isleyir|novleri)|(?:izah et|etraflı izah et|etrafl[ıi] izah et|misal goster)(?: |$)|and(?: |$)|what about(?: |$)|what (?:is|does|are) (?:it|that|this|they|its|the types)(?: |$)|(?:how (?:so|does it|is it|do they|is that|does that)|why)(?: |$)|explain (?:it|more|that|further)(?: |$)|tell me more(?: |$)|(?:а что|а как|почему|подробнее|какие (?:у него|бывают|виды)|его|ее|это|как это)(?: |$))/u.test(normalized(q));
export function contextualQuery(question,history=[]){
 const q=question.trim();
 if(!isFollowup(q))return q;
 const prior=[...history].reverse().find(m=>m.role==='user'&&!isFollowup(m.text));
 return prior?(genericExampleQuestion(q)?prior.text:(prior.text+'\n'+q).slice(0,800)):q;
}
// Only prepared demo evidence, never raw upload bytes; owner-bound opaque references.
export function createDocumentMemory({clock=Date.now,ttl=30*60*1000,maxEntries=32,maxBytes=24*1024*1024}={}){
 const records=new Map();let bytes=0;
 function drop(id){const r=records.get(id);if(r){bytes-=r.size;clearTimeout(r.timer);records.delete(id);}}
 function prune(){for(const [id,r] of records)if(r.expires<=clock())drop(id);}
 return {put(owner,kind,prepared){prune();const size=Buffer.byteLength(JSON.stringify(prepared));if(size>maxBytes)throw Error('Document context too large');while(records.size>=maxEntries||bytes+size>maxBytes)drop(records.keys().next().value);const id=randomUUID();const timer=setTimeout(()=>drop(id),ttl);timer.unref?.();records.set(id,{owner,kind,prepared,size,expires:clock()+ttl,timer});bytes+=size;return id;},get(owner,id){prune();const r=records.get(id);if(!r||r.owner!==owner)return null;return {kind:r.kind,prepared:r.prepared};},remove(owner,id){if(records.get(id)?.owner===owner)drop(id);}};
}
