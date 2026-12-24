type Turn = {role:'user'|'assistant';text:string;scope?:string;origin?:string;sources?:Source[]}
export type Source = {title:string;text:string;source:string;url?:string;section?:string;reviewedOn?:string;publisher?:string}
const normalize = (s:string) => s.toLowerCase().replace(/ı/g,'i').replace(/ə/g,'e').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
export const isSourceQuestion = (q:string) => /^(?:(?:bu |hemin |evvelki )?(?:melumati|cavabi|melumatlari) (?:hansi menbe(?:den|lerden)|haradan|hardan|neye esasen)(?: |$)|(?:menbe(?:ni|leri|sini|lerini)?|istinadlari) (?:goster|ver|nedir|hansidir|hansilardir)(?: |$)|(?:hansi menbe(?:den|lerden)?|menbe|menbeler|istinad|istinadlar)$|(?:what (?:is|are) (?:your|the|its) sources?|where (?:did|do) you (?:get|find) (?:this|that|the information)|(?:show|give|cite|list)(?: me)? (?:the |your )?sources?|sources?|references?)(?: |$)|(?:откуда (?:эта|вы|ты|информация)|какие источники|каков источник|(?:покажи|укажи|назови) (?:источник|источники)|источник|источники)(?: |$))/u.test(normalize(q))
export const genericExampleQuestion = (q:string) => /^(?:(?:please )?(?:give|show|provide)(?: me| us)? (?:an? )?(?:(?:practical|concrete|specific|simple|worked|numerical|real world) )?example(?: please)?|(?:can|could) you (?:give|show|provide)(?: me)? (?:an? )?(?:(?:practical|concrete|specific|simple|worked|numerical) )?example|(?:please )?(?:an? )?(?:(?:practical|concrete|specific|simple|worked|numerical) )?example(?: please)?|(?:приведи(?:те)?|покажи(?:те)?|даи(?:те)?)(?: мне)? (?:конкретныи |практическии |простои |числовои )?пример|(?:конкретныи |практическии |простои |числовои )?пример|(?:объясни(?:те)?|покажи(?:те)?) (?:это )?на (?:конкретном )?примере|(?:mene )?(?:konkret |praktiki |sade |reqemli )?(?:misal|numune)(?: goster| ver| getir)?|(?:bunu )?reqemlerle izah et)$/u.test(normalize(q))
export const isFollowup = (q:string) => isSourceQuestion(q) || genericExampleQuestion(q) || /^(?:bes(?: |$)|bir az(?: |$)|daha(?: |$)|(?:basqa|ferqli|yeni) (?:reqem\w* |bir )*(?:ferqli )?(?:numune\w*|misal\w*)(?: |$)|(?:another|different|new) (?:numerical )?example(?: |$)|(?:show|give) (?:me )?(?:another|a different) example(?: |$)|(?:другой|новый) пример(?: |$)|(?:bu|bunun|bunlarin|bunlari|bunu|onun|onlarin|onu|hemin|bele)(?: |$)|novleri(?: |$)|(?:mene (?:konkret )?)?(?:misal|numune)(?: |$)|niye(?: |$)|(?:nece|hansi) (?:hesablanir|isleyir|novleri)|(?:izah et|etraflı izah et|etrafl[ıi] izah et|misal goster)(?: |$)|and(?: |$)|what about(?: |$)|what (?:is|does|are) (?:it|that|this|they|its|the types)(?: |$)|(?:how (?:so|does it|is it|do they|is that|does that)|why)(?: |$)|explain (?:it|more|that|further)(?: |$)|tell me more(?: |$)|(?:а что|а как|почему|подробнее|какие (?:у него|бывают|виды)|его|ее|это|как это)(?: |$))/u.test(normalize(q))
export function knowledgeHistory(messages:Turn[]){
 // Do not cross a document or workspace turn to recover an old topic.
 let start=messages.length
 while(start>0&&messages[start-1].scope==='knowledge')start--
 const turns=messages.slice(start).filter(m=>!(m.role==='user'&&isSourceQuestion(m.text)))
 let anchor=-1;for(let i=turns.length-1;i>=0;i--)if(turns[i].role==='user'&&!isFollowup(turns[i].text)){anchor=i;break}
 const recent=turns.slice(-6)
 const selected=anchor>=0&&anchor<turns.length-6?[turns[anchor],...recent.slice(-5)]:recent
 const bounded=selected.map(m=>({role:m.role,text:m.text.slice(0,400)}));
 while(new TextEncoder().encode(JSON.stringify(bounded)).length>5800&&bounded.length>1)bounded.splice(anchor>=0&&bounded[0].role==='user'?1:0,1);
 return bounded
}
export function contextualSearch(q:string,history:{role:string;text:string}[]){
 if(!isFollowup(q))return q
 const anchor=[...history].reverse().find(m=>m.role==='user'&&!isFollowup(m.text))
 return anchor?(genericExampleQuestion(q)?anchor.text:(anchor.text+'\n'+q).slice(0,800)):q
}
export function previousSources(messages:Turn[]):Source[]{
 const m=messages[messages.length - 1]
 if(m?.role!=='assistant'||m.scope!=='knowledge'||!m.sources?.length)return []
 const cited=[...new Set([...m.text.matchAll(/\[(\d+)\]/g)].map(x=>Number(x[1])))].filter(n=>n>0&&n<=m.sources!.length)
 // Fallback answer is exactly the first catalog entry. Do not describe all retrieved candidates as cited.
 return cited.length?cited.map(n=>m.sources![n-1]):m.origin?.includes("Qwen3 · RAG")?[]:m.sources.slice(0,1)
}
export function sourceReply(sources:Source[],lang:'az'|'en'|'ru'){
 if(!sources.length)return {az:'Əvvəlki cavab üçün göstərilə bilən mənbə yoxdur. Hansı mövzunun mənbəyini istəyirsən?',en:'There is no source available for the previous answer. Which topic do you mean?',ru:'Для предыдущего ответа нет доступного источника. Источник по какой теме нужен?'}[lang]
 const intro={az:'Əvvəlki cavabın əsaslandığı mənbələr:',en:'Sources used in the previous answer:',ru:'Источники предыдущего ответа:'}[lang]
 return intro+'\n'+sources.map((s,i)=>`[${i+1}] ${s.title} — ${s.publisher||s.source}${s.url?'\n'+s.url:''}`).join('\n')
}

// A retrieved definition is not necessarily an answer to a relationship question.
export const relationQuestion=(q:string)=>/\b(?:elaqe\w*|bagli\w*|relationship|related|relate\w*|connection)\b|связ|отношен/u.test(normalize(q))

// Return a labelled evidence excerpt, not an invented model answer. Keep trailing qualifications.
export const exampleQuestion=(q:string)=>/\b(?:misal|numune|reqem\w*|example|numbers|calculation)\b|пример|цифр/u.test(normalize(q))
export const benefitQuestion=(q:string)=>/\b(?:fayda\w*|ustunlu\w*|benefits?|advantages?)\b|польз|преимущ/u.test(normalize(q))
export function targetedExcerpt(text:string,q:string,lang:'az'|'en'|'ru'){
 const markers=exampleQuestion(q)?{az:/(?:Tədris nümunəsi:|Məsələn,)/iu,en:/(?:Educational example:|For example,)/iu,ru:/(?:Учебный пример:|Например,)/iu}:benefitQuestion(q)?{az:/Faydası:/iu,en:/Benefit:/iu,ru:/Польза:/iu}:null
 if(!markers)return null
 const m=markers[lang].exec(text)
 return m?text.slice(m.index).trim():null
}
