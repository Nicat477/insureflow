import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUp, Plus, MessageCircle, BookOpen, Calculator, ShieldCheck, FileText, Trash2, LoaderCircle, Paperclip, X } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { api, request } from '@/features/insurance/api'
import type { Product } from '@/features/insurance/types'
import { knowledge, retrieve, routeIntent, validQuote, normalize } from './knowledge'
import { documentQuestion, explicitDocument } from './conversation-routing'
import { knowledgeHistory, contextualSearch, isSourceQuestion, previousSources, sourceReply, relationQuestion, exampleQuestion, benefitQuestion, targetedExcerpt } from './knowledge-memory'
import { History, Bot, ChevronLeft } from 'lucide-react'
import { displayMessage } from './message-display'
import { loadHistory, saveHistory } from './chat-history'
import './copilot.css'
import './copilot-v101.css'
import './copilot-v103.css'
import { followLatest } from './chat-scroll.mjs'
// if-copilot-v103
import { workspaceGuide, isEchoAnswer, normalizeGuide, navigationIntent } from './workspace-guide.mjs'
// if-copilot-v104
// if-copilot-v102
import { playChatSound } from './chat-sound'
import { Volume2, VolumeX } from 'lucide-react'
// if-copilot-v101

const copy = {
 az: { newChat:'Yeni söhbət', history:'Söhbətlər', empty:'Yeni söhbət', welcome:'Sığorta haqqında nə öyrənmək istəyirsən?', intro:'Müqavilələri yoxla, sığorta haqqını hesabla və bilik bazasında axtar.', placeholder:'Sığorta barədə sual yaz…', send:'Göndər', remove:'Söhbəti sil', notice:'AI cavablarında səhvlər ola bilər. Mənbələri yoxla. Yalnız uydurma məlumatlardan istifadə et.', memory:'Söhbətlər yalnız bu səhifə açıq olduğu müddətdə saxlanılır.', source:'Mənbə', official:'Rəsmi mənbə — xülasə', openSource:'Mənbəni aç', general:'InsureFlow — ilkin tədris qeydləri', app:'InsureFlow — tətbiqin iş qaydaları', noAnswer:'Hansı sığorta növü və ya InsureFlow bölməsi ilə maraqlanırsınız? Sualınızı bir az dəqiqləşdirə bilərsiniz?', failed:'Sorğu tamamlanmadı. Backend və bağlantını yoxla, yenidən cəhd et.', loading:'Məlumat yoxlanılır…', quote:'Demo sığorta haqqı', product:'Məhsul', coverage:'Təminat (AZN)', duration:'Müddət (ay)', calc:'Hesabla', quoteHint:'100–1 000 000 AZN; 1, 3, 6 və ya 12 ay.', quoteResult:'Hesablanmış demo sığorta haqqı', quoteError:'Təminat və müddəti yoxla.', demo:'Bu real sığorta təklifi deyil.', found:'Tapılan qeyd sayı', first:'İlk 10 qeyd göstərilir.', noRecords:'Uyğun qeyd yoxdur.', open:'Bölməyə keç', prompts:['Sığorta haqqını hesabla','Aktiv müqavilələrim','Hadisələrimi göstər','Müraciətlərimin statusu','Franşiza nədir?','Əmlak sığortası nədir?'] },
 en: { newChat:'New chat', history:'Conversations', empty:'New conversation', welcome:'What would you like to know about insurance?', intro:'Review policies, calculate premiums and explore the knowledge base.', placeholder:'Ask about insurance…', send:'Send', remove:'Delete conversation', notice:'AI answers may contain errors. Check sources. Use fictional data only.', memory:'Conversations are kept only while this page is open.', source:'Source', official:'Official source — summary', openSource:'Open source', general:'InsureFlow — starter educational notes', app:'InsureFlow — application workflow', noAnswer:'Which insurance type or InsureFlow feature do you mean? Could you clarify your question?', failed:'The request failed. Check the backend and connection, then retry.', loading:'Checking records…', quote:'Demo insurance premium', product:'Product', coverage:'Coverage (AZN)', duration:'Duration (months)', calc:'Calculate', quoteHint:'100–1,000,000 AZN; 1, 3, 6 or 12 months.', quoteResult:'Calculated demo premium', quoteError:'Check coverage and duration.', demo:'This is not a real insurance offer.', found:'Records found', first:'Showing the first 10 records.', noRecords:'No matching records.', open:'Open section', prompts:['Calculate premium','My active policies','Show my claims','My application status','What is a deductible?','What is property insurance?'] },
 ru: { newChat:'Новый чат', history:'Диалоги', empty:'Новый диалог', welcome:'Что вы хотите узнать о страховании?', intro:'Просматривайте полисы, рассчитывайте премии и изучайте базу знаний.', placeholder:'Спросите о страховании…', send:'Отправить', remove:'Удалить диалог', notice:'Ответы ИИ могут содержать ошибки. Проверяйте источники. Только вымышленные данные.', memory:'Диалоги хранятся только пока открыта эта страница.', source:'Источник', official:'Официальный источник — краткое описание', openSource:'Открыть источник', general:'InsureFlow — учебные заметки', app:'InsureFlow — правила приложения', noAnswer:'Уточните, какой вид страхования или раздел InsureFlow вас интересует.', failed:'Запрос не выполнен. Проверьте сервер и подключение, повторите попытку.', loading:'Проверяем записи…', quote:'Демо-премия', product:'Продукт', coverage:'Сумма (AZN)', duration:'Срок (месяцы)', calc:'Рассчитать', quoteHint:'100–1 000 000 AZN; 1, 3, 6 или 12 месяцев.', quoteResult:'Расчётная демо-премия', quoteError:'Проверьте сумму и срок.', demo:'Это не реальное страховое предложение.', found:'Найдено записей', first:'Показаны первые 10 записей.', noRecords:'Нет подходящих записей.', open:'Открыть раздел', prompts:['Рассчитать премию','Мои активные полисы','Мои заявления','Статус моих заявок','Что такое франшиза?','Что такое страхование имущества?'] },
} as const

const documentWords = {
 az:{attach:'PDF və ya şəkil əlavə et', consent:'Yalnız uydurma məlumatlı fayl seç. Fayl lokal modeldə analiz olunur.', invalid:'PDF, PNG və ya JPEG seç (maksimum 3 MB).', defaultQuestion:'Bu sənədi qısa izah et.', failed:'Fayl oxunmadı və ya lokal model əlçatan deyil. PDF: maksimum 5 mətnli səhifə, 12 000 simvol. Python və Ollama-nı yoxla.', attached:'Sənəd', remove:'Faylı çıxart', local:'Lokal sənəd analizi · nəticəni yoxla', hosted:'Sənəd analizi yalnız lokal versiyada mövcuddur.'},
 en:{attach:'Attach PDF or image', consent:'Use fictional files only. The file is analyzed by a local model.', invalid:'Choose PDF, PNG or JPEG (maximum 3 MB).', defaultQuestion:'Briefly explain this document.', failed:'File unreadable or local model unavailable. PDF: at most 5 text pages, 12,000 characters. Check Python and Ollama.', attached:'File', remove:'Remove file', local:'Local document analysis · verify the result', hosted:'Document analysis is available only in the local version.'},
 ru:{attach:'Добавить PDF или изображение', consent:'Выбирайте только вымышленные данные. Файл анализирует локальная модель.', invalid:'Выберите PDF, PNG или JPEG (до 3 МБ).', defaultQuestion:'Кратко объясни этот документ.', failed:'Файл не читается или модель недоступна. PDF: до 5 текстовых страниц, 12 000 символов. Проверьте Python и Ollama.', attached:'Файл', remove:'Удалить файл', local:'Локальный анализ · проверьте результат', hosted:'Анализ документов доступен только локально.'},
} as const
// if-copilot-v10
function questionLanguage(question:string, fallback:'az'|'en'|'ru'):'az'|'en'|'ru' {
 const q=question.toLowerCase()
 const folded=normalizeGuide(question)
 if (/^(?:necesen|necesiniz|necesiz|cox sag ol|helelik|evimi|sigorta|emlak|hansi bolme|men bu tetbiqe|burada hansi|burada real|seninle azerbaycan)(?: |$)/u.test(folded)) return 'az'
 const plain=q.replace(/[^\p{L}\p{N} ]/gu,' ').trim()
 if (/^(?:cox sag ol|sag olun|tesekkur edirem)(?: |$)/u.test(plain)) return 'az'
 if (/^(?:salam(?:lar)?|sag ol|tesekkur|necesen|necesiniz|her vaxtiniz xeyir)(?: |$)/u.test(plain)) return 'az'
 if (/^(?:hello|hi|hey|thanks|thank you|good morning|good evening)(?: |$)/u.test(plain)) return 'en'
 if (/[əıöüçşğ]/u.test(q) || /\b(?:sığorta|sigorta|sened|muqavile|nedir|nece|bəs|bes|niyə|izah et)\b/u.test(q)) return 'az'
 if (/[а-яё]/iu.test(question) && !/[a-z]{3,}/i.test(question)) return 'ru'
 if (/^(?:please\s+)?(?:summarize|analyse|analyze|explain|what|which|how|list|is|are|can|could|do|does|show|give|tell|why|when|where|compare|describe|briefly|continue|general question)\b/i.test(question)) return 'en'
 return fallback
}
const documentTypes = ['application/pdf','image/jpeg','image/png']
const encodeFile=(file:File)=>new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(Error('read failed'));reader.onload=()=>{const value=reader.result;if(typeof value!=='string'||!value.includes(','))reject(Error('read failed'));else resolve(value.slice(value.indexOf(',')+1))};reader.readAsDataURL(file)})

type ToolResult = { tool:'policies'; count:number; rows:{id:string;type:Product;premium:number;end:string}[] } | {tool:'claims';count:number;rows:{id:string;status:string;amount:number}[]} | {tool:'applications';count:number;rows:{id:string;status:string;crm:string;payment:string}[]} | {tool:'summary';counts:{activePolicies:number;openClaims:number;applications:number}}
const agentWords = {az:{summary:'İş məkanımın xülasəsi',multi:'Aktiv müqavilələrim və hadisələrimi göstər',policies:'Aktiv müqavilələr',claims:'Açıq hadisələr',applications:'Müraciətlər',agent:'Agent · yalnız oxuma'},en:{summary:'My workspace summary',multi:'My active policies and claims',policies:'Active policies',claims:'Open claims',applications:'Applications',agent:'Agent · read only'},ru:{summary:'Сводка моего аккаунта',multi:'Мои активные полисы и заявления',policies:'Активные полисы',claims:'Открытые заявления',applications:'Заявки',agent:'Агент · только чтение'}} as const

type Target = '/'|'/payments'|'/policies'|'/claims'|'/applications'|'/calculator'|'/properties'|'/customers'
type KnowledgeEntry = (typeof knowledge)[number]
type Source = {title:string; text:string; source:string; url?:string; section?:string; reviewedOn?:string; publisher?:string}
type Message = { scope?:'document'|'knowledge'; documentKey?:string; attachmentName?:string; origin?:string; id:string; role:'user'|'assistant'; text:string; sources?:Source[]; rows?:string[]; target?:Target; quote?:boolean }
type DocumentRef={id:string;name:string;key:string}
type Conversation = {id:string; title:string; messages:Message[]; draft?:File; document?:DocumentRef; documents?:DocumentRef[]; scope?:'document'|'knowledge'; answerLanguage?:'az'|'en'|'ru'}
const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
const fresh = (title:string):Conversation=>({id:uid(),title,messages:[]})
const promptIcons = [Calculator, ShieldCheck, FileText, MessageCircle, BookOpen, BookOpen]
const products:Product[]=['Motor','Property','Travel','Health']

// if-fc-v1
// if-fc-v2
export function Copilot({accountId=null,onClose}:{accountId?:string|null;onClose?:()=>void}={}) {
 const {language,t,money,date}=useLocale()
 const w=copy[language]
 const aw=agentWords[language]
 const dw=documentWords[language]
 const local=['localhost','127.0.0.1','[::1]'].includes(window.location.hostname)
 const [attachmentError,setAttachmentError]=useState('')
 const filePicker=useRef<HTMLInputElement>(null)
 const [initial] = useState<Conversation[]>(()=>{const saved=loadHistory(accountId);return saved.length?saved:[fresh(w.empty)]})
 const [chats,setChats]=useState<Conversation[]>(initial)
 const [active,setActive]=useState(initial[0].id)
 const [historyOpen,setHistoryOpen]=useState(false)
 const [historySaved,setHistorySaved]=useState(!!accountId)
 const widgetWords={az:{close:'Bağla',back:'Söhbətə qayıt',sub:'Sığorta üzrə AI köməkçi',memory:'Ümumi söhbətlər bu brauzerdə hesab üzrə saxlanılır. Sənəd və hesab məlumatları yalnız cari sessiyada qalır.',session:'Söhbətlər yalnız cari sessiyada qalır.'},en:{close:'Close',back:'Back to chat',sub:'Your insurance AI assistant',memory:'General chats are saved for your account on this browser. Document and account data remain in this session only.',session:'Chats remain in this session only.'},ru:{close:'Закрыть',back:'Вернуться к чату',sub:'ИИ-помощник по страхованию',memory:'Общие чаты сохраняются для аккаунта в этом браузере. Документы и данные аккаунта остаются только в текущем сеансе.',session:'Чаты сохраняются только в текущем сеансе.'}}[language]
 const [input,setInput]=useState('')
 const [busy,setBusy]=useState(false)
 const [soundOn,setSoundOn]=useState(()=>{try{return localStorage.getItem('insureflow.copilot.sound')!=='off'}catch{return true}})
 const soundRef=useRef(soundOn)
 const soundLabel=({az:soundOn?'Səsi söndür':'Səsi aktiv et',en:soundOn?'Mute chat sounds':'Enable chat sounds',ru:soundOn?'Выключить звук':'Включить звук'})[language]
 function toggleSound(){const next=!soundRef.current;soundRef.current=next;setSoundOn(next);try{localStorage.setItem('insureflow.copilot.sound',next?'on':'off')}catch{/* optional */}}

 useEffect(()=>{if(!busy)setHistorySaved(saveHistory(accountId,chats))},[accountId,chats,busy])
 const [product,setProduct]=useState<Product>('Property')
 const [coverage,setCoverage]=useState('100000')
 const [months,setMonths]=useState(12)
 const [quoteError,setQuoteError]=useState('')
 const lock=useRef(false)
 const logRef=useRef<HTMLDivElement>(null)
 const chat=chats.find(c=>c.id===active) ?? chats[0]
 const attachment=chat.draft ?? null
 const setAttachment=(file:File|null)=>setChats(old=>old.map(c=>c.id===chat.id?{...c,draft:file ?? undefined}:c))
 const setContext=(id:string,patch:Partial<Conversation>)=>setChats(old=>old.map(c=>c.id===id?{...c,...patch}:c))
 const memoryWords={az:{context:'Yadda saxlanmış sənəd',clear:'Sənəd kontekstindən çıx',expired:'Sənədin lokal yaddaşı bitib. Faylı yenidən əlavə et.',general:'Ümumi suallar',file:'Sənəd'},en:{context:'Remembered document',clear:'Leave document context',expired:'Document memory expired. Attach the file again.',general:'General questions',file:'Document'},ru:{context:'Документ в контексте',clear:'Выйти из контекста документа',expired:'Контекст документа истёк. Прикрепите файл снова.',general:'Общие вопросы',file:'Документ'}}[language]
 const getHistory=(scope:'document'|'knowledge',key?:string)=>chat.messages.filter(m=>m.scope===scope&&(scope==='knowledge'||m.documentKey===key)).slice(-4).map(m=>({role:m.role,text:m.text.slice(0,400)}))
 const answerLang=(q:string)=>questionLanguage(q,chat.answerLanguage??language)
 const documentOrigin=(result:{model:string;pages?:number})=>`${dw.local} · ${result.model}${result.pages?' · PDF '+result.pages:''}`
 function isDocumentQuestion(q:string){
  const n=normalize(q)
  const workspace=routeIntent(q)!=='knowledge'||Object.values(agentWords).some(a=>[a.summary,a.multi].some(x=>normalize(x)===n))||n.split(/ (?:ve|and|и) /u).some(p=>['policies','claims','applications'].includes(routeIntent(p)))
  return documentQuestion(q,!!chat.document&&local,chat.scope,workspace)
 }
 async function documentFollowup(question:string,document=chat.document){
  if(!document||lock.current)return
  const id=chat.id, lang=answerLang(question), contextId=document.id, history=getHistory('document',document.key)
  lock.current=true;setBusy(true);setInput('');setContext(id,{scope:'document',answerLanguage:lang,document})
  append(id,{id:uid(),role:'user',text:question,scope:'document',documentKey:document.key})
  try{const r=await request<{answer:string;model:string;pages?:number}>('/copilot/document-followup',{method:'POST',body:JSON.stringify({contextId,question,language:lang,history})},155000);if(typeof r.answer!=='string')throw Error('Invalid response');append(id,{id:uid(),role:'assistant',text:r.answer,scope:'document',documentKey:document.key,origin:documentOrigin(r)})}
  catch(error){const expired=error instanceof Error&&error.message==='document_context_expired';if(expired)setContext(id,{document:undefined,documents:chat.documents?.filter(d=>d.id!==contextId),scope:'knowledge'});append(id,{id:uid(),role:'assistant',text:expired?memoryWords.expired:dw.failed})}
  finally{lock.current=false;setBusy(false)}
 }
 const append=(id:string,message:Message)=>{playChatSound(message.role,soundRef.current);return setChats(old=>old.map(c=>c.id===id?{...c,title:c.messages.length===0&&message.role==='user'?message.text.slice(0,64):c.title,messages:[...c.messages,message].slice(-40)}:c))}
 const lastMessageId=chat.messages[chat.messages.length-1]?.id
 useLayoutEffect(()=>{
  const log=logRef.current
  if(!log)return
  if(!lastMessageId&&!busy){log.scrollTop=0;return}
  return followLatest(log)
 },[lastMessageId,busy,active,historyOpen])
 function newChat(){if(lock.current)return;const c=fresh(w.empty);setChats(old=>[c,...old].slice(0,10));setActive(c.id);setInput('');setQuoteError('');setAttachmentError('')}
 function removeChat(){if(lock.current)return;const rest=chats.filter(c=>c.id!==chat.id);if(rest.length){setChats(rest);setActive(rest[0].id)}else{const c=fresh(w.empty);setChats([c]);setActive(c.id)}setInput('');setQuoteError('');setAttachmentError('')}
 async function send(value:string){
  const question=value.trim().slice(0,800);if(!question||lock.current)return
  if(isSourceQuestion(question)&&chat.scope!=='document'){
   const sources=previousSources(chat.messages),lang=answerLang(question)
   setInput('');setContext(chat.id,{scope:'knowledge',answerLanguage:lang})
   append(chat.id,{id:uid(),role:'user',text:question,scope:'knowledge'})
   append(chat.id,{id:uid(),role:'assistant',text:sourceReply(sources,lang),scope:'knowledge',...(sources.length?{sources}:{})})
   return
  }
  const namedDocument=chat.documents?.find(d=>normalize(d.name).length>3&&normalize(question).includes(normalize(d.name)))
  if(namedDocument&&local){await documentFollowup(question,namedDocument);return}
  if(isDocumentQuestion(question)){await documentFollowup(question);return}
  if(explicitDocument(question)&&!chat.document){setInput('');append(chat.id,{id:uid(),role:'user',text:question});append(chat.id,{id:uid(),role:'assistant',text:local?(language==='az'?'Bu söhbətdə sənəd yoxdur. Sənədı bir dəfə əlavə et.':language==='ru'?'В этом диалоге нет документа. Прикрепите демо-файл.':'No document in this conversation. Attach a demo file once.'):dw.hosted});return}
  const id=chat.id, lang=answerLang(question), history=knowledgeHistory(chat.messages);lock.current=true;setBusy(true);setInput('');setQuoteError('');setContext(id,{scope:'knowledge',answerLanguage:lang})
  append(id,{id:uid(),role:'user',text:question})
  const reply=(text:string,extra:Partial<Message>={})=>append(id,{id:uid(),role:'assistant',text,...extra})
  try{
   const guide=workspaceGuide(question,lang,history)
   if(guide&&!(guide.kind==='quote'&&routeIntent(question)==='quote'&&Object.values(copy).some(c=>c.prompts[0]===question))){
    setChats(old=>old.map(c=>c.id===id?{...c,messages:c.messages.map((m,i)=>i===c.messages.length-1&&m.role==='user'?{...m,scope:'knowledge'}:m)}:c))
    reply(guide.answer,{scope:'knowledge',origin:'Workspace guide',...(guide.target?{target:guide.target}:{})});return
   }
   const intent=routeIntent(question)
   if(intent==='quote'){reply(w.quoteHint,{quote:true,target:'/calculator'});return}
   const result = await request<{handled:boolean;results:ToolResult[]}>('/copilot/tools',{method:'POST',body:JSON.stringify({question})}).catch(error=>{if(intent!=='knowledge'||Object.values(agentWords).some(a=>[a.summary,a.multi].some(q=>normalize(q)===normalize(question)))||normalize(question).split(/ (?:ve|and|и) /u).some(part=>['policies','claims','applications'].includes(routeIntent(part))))throw error;return {handled:false,results:[] as ToolResult[]}})
   if(result.handled){
    for(const r of result.results){
     const origin=`${aw.agent} · ${r.tool}`
     if(r.tool==='summary'){
      reply(`${aw.policies}: ${r.counts.activePolicies}\n${aw.claims}: ${r.counts.openClaims}\n${aw.applications}: ${r.counts.applications}`,{origin});continue
     }
     const rows=r.tool==='policies'?r.rows.map(p=>`${p.id} · ${t(p.type)} · ${money(p.premium)} · ${date(p.end)}`):r.tool==='claims'?r.rows.map(c=>`${c.id} · ${t(c.status)} · ${money(c.amount)}`):r.rows.map(a=>`${a.id} · ${t(a.status)} · CRM: ${t(a.crm)} · ${t(a.payment)}`)
     reply(r.count?`${w.found}: ${r.count}. ${r.count>10?w.first:''}`:w.noRecords,{origin,rows,target:r.tool==='policies'?'/policies':r.tool==='claims'?'/claims':'/applications'})
    }
    return
   }
   const answerLanguage=lang, answerWords=copy[answerLanguage]
   setChats(old=>old.map(c=>c.id===id?{...c,messages:c.messages.map((m,i)=>i===c.messages.length-1&&m.role==='user'?{...m,scope:'knowledge'}:m)}:c))
   let found: KnowledgeEntry[]
   let fromDatabase = false
   let engine: string | undefined
   let answer: string | undefined
   try {
    const result = await request<{ entries: KnowledgeEntry[]; answer?: string; engine?: string }>('/copilot/search', {method:'POST',body:JSON.stringify({question,language:answerLanguage,history})}, 90000)
    if (!Array.isArray(result.entries)) throw Error('Invalid search response')
    found=result.entries;fromDatabase=true;engine=result.engine;answer=typeof result.answer==='string'&&['rag','cloud','dialogue'].includes(engine??'')?result.answer:undefined
   } catch {found=retrieve(contextualSearch(question,history))}
   if(answer&&isEchoAnswer(answer,question)){reply(answerLanguage==='az'?'Bu sual üçün etibarlı cavab hazırlaya bilmədim.':answerLanguage==='ru'?'Не удалось подготовить надёжный ответ.':'I could not prepare a reliable answer.',{scope:'knowledge'});return}
   if(answer&&(engine==='cloud'||engine==='dialogue')){
    reply(answer,{scope:'knowledge',origin:engine==='cloud'?'Cloud AI':'Conversation',sources:found.map(e=>({title:e.title[answerLanguage],text:e.text[answerLanguage],source:answerWords[e.source],url:e.url,section:e.meta?.section,reviewedOn:e.meta?.reviewedOn,publisher:e.meta?.publisher}))});return
   }
   if(!answer&&navigationIntent(question,history)?.likely){reply({az:'Bu əməliyyatın dəqiq addımlarını təsdiqləyə bilmədim. Hansı bölmədə nə etmək istədiyinizi qeyd edin.',en:'I could not verify the exact steps. Please specify the section and action.',ru:'Не удалось подтвердить точные шаги. Уточните раздел и действие.'}[answerLanguage],{scope:'knowledge'});return}
   const rejectedAnswer={az:'Bu sual üçün hazırda etibarlı cavab hazırlaya bilmədim. İstədiyiniz əməliyyatı və ya mövzunu qeyd edin.',en:'I could not prepare a reliable answer right now. Please specify the operation or topic.',ru:'Сейчас не удалось подготовить надёжный ответ. Уточните действие или тему.'}[answerLanguage]
   if(!answer&&found.length&&isEchoAnswer(found[0].text[answerLanguage],question)){reply(rejectedAnswer,{scope:'knowledge'});return}
   const origin = fromDatabase ? (engine==='rag'?'Qwen3 · RAG · pgvector':engine==='hybrid'?'PostgreSQL · Hybrid search':'PostgreSQL · pgvector') : language==='az'?'Lokal ehtiyat kataloq':language==='ru'?'Локальный резервный каталог':'Local fallback catalog'
   if(!found.length){reply(answerWords.noAnswer,{scope:'knowledge',origin});return}
   if(!answer&&relationQuestion(question)){reply({az:'Tapılan məlumatlar bu əlaqəni etibarlı şəkildə izah etmək üçün kifayət etmədi və ya AI cavabı yoxlamadan keçmədi. Sualı daha konkret şəkildə yenidən verə bilərsən.',en:'The retrieved evidence or validated AI response was insufficient to explain this relationship. Try a more specific question.',ru:'Найденных сведений или проверенного ответа недостаточно для объяснения этой связи. Уточните вопрос.'}[answerLanguage],{scope:'knowledge',origin});return}
   if(!answer&&(exampleQuestion(question)||benefitQuestion(question))){
    const excerpt=targetedExcerpt(found[0].text[answerLanguage],question,answerLanguage)
    if(!excerpt){reply({az:'Bu mövzu üzrə tələb etdiyin nümunə və ya fayda barədə təsdiqlənmiş izah tapmadım.',en:'I could not find a verified explanation or example for this specific request.',ru:'Не найден проверенный пример или объяснение для этого запроса.'}[answerLanguage],{scope:'knowledge',origin});return}
    const e=found[0]
    reply(excerpt+' [1]',{scope:'knowledge',origin,sources:[{title:e.title[answerLanguage],text:e.text[answerLanguage],source:answerWords[e.source],url:e.url,section:e.meta?.section,reviewedOn:e.meta?.reviewedOn,publisher:e.meta?.publisher}]});return
   }
   reply(answer || found[0].text[answerLanguage],{origin,scope:'knowledge',sources:found.map(e=>({title:e.title[answerLanguage],text:e.text[answerLanguage],source:answerWords[e.source],url:e.url,section:e.meta?.section,reviewedOn:e.meta?.reviewedOn,publisher:e.meta?.publisher}))})
  }catch{reply(w.failed)}finally{lock.current=false;setBusy(false)}
 }
 async function calculate(e:FormEvent){
  e.preventDefault();const n=Number(coverage);if(!validQuote(product,n,months)){setQuoteError(w.quoteError);return}if(lock.current)return
  const id=chat.id;lock.current=true;setBusy(true);setQuoteError('')
  append(id,{id:uid(),role:'user',text:`${t(product)} · ${money(n)} · ${months} ${w.duration}`})
  try{const result=await api.quote(product,n,months);append(id,{id:uid(),role:'assistant',text:`${w.quoteResult}: ${money(result.premium)}. ${w.demo}`,target:'/calculator'})}catch{append(id,{id:uid(),role:'assistant',text:w.failed})}finally{lock.current=false;setBusy(false)}
 }
 async function sendAttached(){
  if(!attachment){void send(input);return}
  if(lock.current||!local)return
  const file=attachment, question=input.trim().slice(0,800)||dw.defaultQuestion, id=chat.id, documentKey=uid()
  lock.current=true;setBusy(true);setAttachmentError('');setInput('');setContext(id,{draft:undefined,document:undefined,scope:'document',answerLanguage:answerLang(question)})
  append(id,{id:uid(),role:'user',text:question,attachmentName:file.name,scope:'document',documentKey})
  try{
   const data=await encodeFile(file)
   const result=await request<{answer:string;model:string;pages?:number;contextId:string}>('/copilot/documents',{method:'POST',body:JSON.stringify({kind:file.type,data,question,language:answerLang(question),fictional:true})},155000)
   if(typeof result.answer!=='string'||typeof result.contextId!=='string')throw Error('Invalid response')
   const document={id:result.contextId,name:file.name,key:documentKey}
   setContext(id,{document,documents:[document,...(chat.documents??[])].slice(0,3)})
   append(id,{id:uid(),role:'assistant',text:result.answer,scope:'document',documentKey,origin:documentOrigin(result)})
  }catch(error){const invalid=error instanceof Error&&error.message==='document_final_answer_failed';const message=language==='az'?'Model düzgün yekun cavab hazırlamadı. Daha qısa sualla yenidən cəhd et.':language==='ru'?'Модель не подготовила корректный итоговый ответ. Задайте более короткий вопрос.':'The model did not produce a valid final answer. Try a shorter question.';append(id,{id:uid(),role:'assistant',text:invalid?message:dw.failed})}finally{lock.current=false;setBusy(false)}
 }
 const onSubmit=(e:FormEvent)=>{e.preventDefault();void sendAttached()}
 return <section className="if-copilot" aria-label="InsureFlow Copilot">
  <div className="if-copilot-main"><header className="if-copilot-head"><div className="if-fc-brand"><span className="if-fc-avatar"><Bot size={24} strokeWidth={1.7} aria-hidden="true"/></span><div><strong>InsureFlow AI Copilot</strong><small>{widgetWords.sub}</small></div></div><div className="if-fc-actions"><button type="button" className="if-fc-sound" title={soundLabel} aria-label={soundLabel} aria-pressed={soundOn} onClick={toggleSound}>{soundOn?<Volume2 size={19}/>:<VolumeX size={19}/>}</button><button type="button" title={historyOpen?widgetWords.back:w.history} aria-label={historyOpen?widgetWords.back:w.history} aria-expanded={historyOpen} onClick={()=>setHistoryOpen(v=>!v)}>{historyOpen?<ChevronLeft size={19}/>:<History size={19}/>}</button><button type="button" disabled={busy} title={w.newChat} aria-label={w.newChat} onClick={()=>{newChat();setHistoryOpen(false)}}><Plus size={19}/></button>{onClose&&<button type="button" title={widgetWords.close} aria-label={widgetWords.close} onClick={onClose}><X size={20}/></button>}</div></header>
  {historyOpen?<aside className="if-copilot-history"><h2>{w.history}</h2><button className="if-copilot-new" type="button" onClick={()=>{newChat();setHistoryOpen(false)}} disabled={busy}><Plus size={18}/>{w.newChat}</button><div className="if-copilot-chats">{chats.map(c=><button type="button" key={c.id} aria-pressed={c.id===chat.id} disabled={busy} onClick={()=>{setActive(c.id);setInput('');setQuoteError('');setAttachmentError('');setHistoryOpen(false)}}><MessageCircle size={15}/><span>{c.title}</span></button>)}</div><button type="button" className="if-copilot-new" disabled={busy} onClick={()=>{removeChat()}}><Trash2 size={16}/>{w.remove}</button><p>{historySaved?widgetWords.memory:widgetWords.session}</p></aside>:<>
  <div ref={logRef} className="if-copilot-log" role="log" aria-label={w.history} aria-live="polite">
   {!chat.messages.length&&<div className="if-copilot-welcome"><img src="/images/insureflow.svg" alt="" width={60} height={60}/><h1>{w.welcome}</h1><p>{w.intro}</p><div className="if-copilot-prompts">{[...w.prompts,aw.summary,aw.multi].map((q,i)=>{const Icon=promptIcons[i] ?? ShieldCheck;return <button type="button" key={q} disabled={busy||!!attachment} onClick={()=>void send(q)}><Icon size={20}/><span>{q}</span><span aria-hidden="true">↗</span></button>})}</div></div>}
   {chat.messages.map(m=><article key={m.id} className={`if-copilot-message ${m.role}`}>{m.role==='assistant'&&<span className="if-fc-message-avatar" aria-hidden="true"><Bot size={19} strokeWidth={1.7}/></span>}<div className="if-copilot-bubble">{m.attachmentName&&(chat.documents?.some(d=>d.key===m.documentKey)?<button type="button" className="if-copilot-message-file" title={memoryWords.context} disabled={busy} onClick={()=>setContext(chat.id,{document:chat.documents?.find(d=>d.key===m.documentKey),scope:'document'})}><FileText size={16}/><span>{m.attachmentName}</span></button>:<div className="if-copilot-message-file"><FileText size={16}/><span>{m.attachmentName}</span></div>)}<p>{displayMessage(m)}</p>{m.rows&&m.rows.length>0&&<ul>{m.rows.map((row,i)=><li key={i}>{row}</li>)}</ul>}{m.quote&&<form className="if-copilot-quote" onSubmit={calculate}><label>{w.product}<select value={product} onChange={e=>setProduct(e.target.value as Product)} disabled={busy}>{products.map(p=><option value={p} key={p}>{t(p)}</option>)}</select></label><label>{w.coverage}<input type="number" min={100} max={1000000} step="any" required value={coverage} onChange={e=>setCoverage(e.target.value)} disabled={busy}/></label><label>{w.duration}<select value={months} onChange={e=>setMonths(Number(e.target.value))} disabled={busy}>{[1,3,6,12].map(n=><option key={n} value={n}>{n}</option>)}</select></label><button type="submit" disabled={busy||!!attachment}>{w.calc}</button>{quoteError&&<small role="alert">{quoteError}</small>}</form>}{m.target&&<Link className="if-copilot-link" to={m.target} onClick={()=>onClose?.()}>{w.open} →</Link>}</div></article>)}
   {busy&&<p className="if-copilot-loading" role="status"><LoaderCircle size={16}/>{w.loading}</p>}
  </div>
  <div className="if-copilot-compose">{local&&(attachment||chat.document||attachmentError)&&<div className="if-copilot-attachment">{attachment&&<small className="if-fc-file-hint">{language==='az'?'Yalnız uydurma məlumatlardan istifadə et.':language==='ru'?'Только вымышленные данные.':'Use fictional data only.'}</small>}{attachment&&<div className="if-copilot-file"><FileText size={16}/><span>{attachment.name} · {Math.ceil(attachment.size/1024)} KB</span><button type="button" disabled={busy} aria-label={dw.remove} onClick={()=>setAttachment(null)}><X size={16}/></button></div>}{!attachment&&chat.document&&<div className="if-copilot-memory"><BookOpen size={14}/><span>{memoryWords.context}: {chat.document.name}</span><button type="button" disabled={busy} aria-label={memoryWords.clear} title={memoryWords.clear} onClick={()=>setContext(chat.id,{document:undefined,scope:'knowledge'})}><X size={14}/></button></div>}{attachmentError&&<small role="alert">{attachmentError}</small>}</div>}<form className="if-fc-composer-v2" onSubmit={onSubmit}>{local&&<><input ref={filePicker} type="file" hidden accept="application/pdf,image/png,image/jpeg" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(!f||lock.current)return;setAttachmentError('');if(!documentTypes.includes(f.type)||f.size>3*1024*1024||!f.size){setAttachment(null);setAttachmentError(dw.invalid);return}setAttachment(f)}}/><button type="button" className="if-copilot-attach" title={dw.attach} aria-label={dw.attach} aria-describedby="if-fc-data-notice" disabled={busy} onClick={()=>filePicker.current?.click()}><Paperclip size={20}/></button></>}<textarea rows={2} maxLength={800} value={input} onChange={e=>setInput(e.target.value)} aria-label={w.placeholder} placeholder={w.placeholder} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void sendAttached()}}}/><button type="submit" disabled={busy||(!input.trim()&&!attachment)} aria-label={w.send} title={w.send}><ArrowUp size={21}/></button></form><span id="if-fc-data-notice" hidden>{w.notice}</span>{!local&&<p>{language==='az'?'Ümumi suallar bulud AI xidmətinə göndərilə bilər. Şəxsi məlumat yazmayın.':language==='ru'?'Общие вопросы могут передаваться облачному ИИ. Не вводите личные данные.':'General questions may be sent to cloud AI. Do not enter personal information.'}</p>}</div></>}</div></section>
}
