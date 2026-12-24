// V12.8.1 follow-up refinement: bounded, local, topic-aware suggestions.
import type { Intent, Lang, Product } from './copilot-intents'
type History = readonly {role:string;text:string}[]
type Router = (question:string, history?:History)=>Intent|null
type Message = {id:string;role:string;text:string;scope?:string;target?:string;catalog?:boolean;summary?:unknown;quote?:boolean;failed?:boolean;stopped?:boolean;origin?:string;followups?:string[];attachmentName?:string;documentKey?:string}
type Choice = {id:string;text:string}
type Labels = Record<Lang,string>
const labels:Record<string,Labels>={
 catalog:{az:'Mövcud sığorta məhsullarını göstər.',en:'Show available insurance products.',ru:'Покажи страховые продукты.'},
 about:{az:'InsureFlow nədir?',en:'What is InsureFlow?',ru:'Что такое InsureFlow?'},
 deductible:{az:'Franşiza nədir? Rəqəmlərlə nümunə göstər.',en:'What is a deductible? Give an example.',ru:'Что такое франшиза? Приведи пример.'},
 kasko:{az:'KASKO və icbari avtomobil sığortasının fərqi nədir?',en:'What is the difference between CASCO and compulsory motor insurance?',ru:'Объясни разницу между КАСКО и обязательным автострахованием.'},
 benefits:{az:'KASKO sığortasının üstünlükləri nələrdir?',en:'What are the benefits of CASCO?',ru:'Какие преимущества КАСКО?'},
 steps:{az:'Sığorta hadisəsi baş verdikdə nə etməliyəm?',en:'What to do after an insurance accident?',ru:'Что делать при страховом случае?'},
 motor:{az:'Avtomobil sığortası haqqında məlumat ver.',en:'Tell me about motor insurance.',ru:'Расскажи про автострахование.'},
 property:{az:'Əmlak sığortası nədir?',en:'What is property insurance?',ru:'Что такое страхование имущества?'},
 travel:{az:'Səyahət sığortası nədir?',en:'What is travel insurance?',ru:'Что такое страхование путешествий?'},
 health:{az:'Sağlamlıq sığortası nədir?',en:'What is health insurance?',ru:'Что такое медицинское страхование?'},
 compare:{az:'Avtomobil və əmlak sığortasını müqayisə et.',en:'Compare motor and property insurance.',ru:'Сравни автострахование и страхование имущества.'},
 quoteMotor:{az:'Avtomobil sığortası haqqını hesabla.',en:'Calculate motor insurance premium.',ru:'Рассчитай премию автострахования.'},
 quoteProperty:{az:'Əmlak sığortası haqqını hesabla.',en:'Calculate property insurance premium.',ru:'Рассчитай премию страхования имущества.'},
 quoteTravel:{az:'Səyahət sığortası haqqını hesabla.',en:'Calculate travel insurance premium.',ru:'Рассчитай премию страхования путешествий.'},
 quoteHealth:{az:'Sağlamlıq sığortası haqqını hesabla.',en:'Calculate health insurance premium.',ru:'Рассчитай премию медицинского страхования.'},
 application:{az:'Sığorta müqaviləsi necə yaradılır?',en:'How do I create a policy?',ru:'Как оформить полис?'},
 calculator:{az:'Sığorta kalkulyatorunu aç.',en:'Open calculator.',ru:'Открой калькулятор.'},
 summary:{az:'İş məkanımın ümumi xülasəsini göstər.',en:'My workspace summary',ru:'Покажи сводку моего аккаунта.'},
 policies:{az:'Neçə aktiv sığorta müqaviləm var?',en:'My active policies',ru:'Мои активные полисы'},
 expiring:{az:'Müddəti bitmək üzrə olan müqavilələrimi göstər.',en:'Show my expiring policies.',ru:'Покажи мои истекающие полисы.'},
 claims:{az:'Sığorta hadisələrimin statuslarını göstər.',en:'Show my claims.',ru:'Статусы моих страховых случаев.'},
 customers:{az:'Neçə müştərim var?',en:'How many customers do I have?',ru:'Сколько у меня клиентов?'},
 payments:{az:'Ödənişlərimin vəziyyəti necədir?',en:'What is the status of my payments?',ru:'Статус моих платежей.'},
 applications:{az:'Müraciətlərimin statusu',en:'My application status',ru:'Статус моих заявок'},
}
const productPools:Record<Product,string[]>={Motor:['quoteMotor','kasko','benefits','deductible','steps','compare'],Property:['quoteProperty','property','compare','deductible','application'],Travel:['quoteTravel','travel','deductible','catalog'],Health:['quoteHealth','health','deductible','catalog']}
const topicProducts:Record<string,Product>={motor:'Motor',property:'Property',travel:'Travel',health:'Health'}
const targetPools:Record<string,string[]>={
 '/customers':['customers','summary','policies'], '/claims':['claims','steps','summary'], '/policies':['policies','expiring','application','summary'], '/payments':['payments','applications','summary'], '/applications':['applications','application','payments'], '/calculator':['quoteMotor','quoteProperty','quoteTravel','quoteHealth','deductible'], '/properties':['property','quoteProperty','application'], '/':['summary','catalog','application'], '/about':['catalog','calculator','application'],
}
const questionKey=(q:string)=>'question:'+q.toLowerCase().replace(/ı/g,'i').replace(/ə/g,'e').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
function intentKey(i:Intent|null):string|undefined{
 if(!i)return undefined
 switch(i.kind){
  case 'tool':return 'tool:'+i.question
  case 'topic':return 'topic:'+i.id+(i.benefit?':benefit':'')
  case 'quote':return 'quote:'+(i.product??'generic')
  case 'compare':return 'compare:'+([...i.products].sort().join(','))
  case 'nav':return 'nav:'+i.target
  default:return i.kind
 }
}
function poolFor(i:Intent|null,a:Message):string[]{
 if(i?.kind==='blocked'||i?.kind==='unsupported-account'||i?.kind==='recap')return []
 if(a.catalog)return ['motor','property','travel','health','compare','quoteMotor','quoteProperty','quoteTravel','quoteHealth']
 if(a.summary)return ['policies','claims','applications','customers','payments','expiring']
 if(i?.kind==='quote')return i.invalid||a.quote||!a.target?[]:i.product?productPools[i.product]:targetPools['/calculator']
 if(i?.kind==='tool'||i?.kind==='nav')return a.target?targetPools[a.target]??[]:[]
 if(a.scope==='knowledge'){
  if(i?.kind==='about')return ['catalog','calculator','application','summary']
  if(i?.kind==='kasko'||i?.kind==='kasko-benefits')return ['benefits','kasko','quoteMotor','deductible','steps']
  if(i?.kind==='steps')return ['claims','deductible','application']
  if(i?.kind==='compare')return [...i.products.flatMap(p=>productPools[p]),'catalog']
  if(i?.kind==='topic'){
   const p=topicProducts[i.id];if(p)return productPools[p]
   if(i.id==='deductible')return ['kasko','benefits','quoteMotor','quoteProperty']
   if(i.id==='application')return ['applications','payments','policies','quoteProperty']
  }
  if(a.target)return targetPools[a.target]??[]
 }
 // Unknown/unsupported replies should not get unrelated suggestions just because of the current page.
 return []
}
export function selectFollowups(messages:readonly Message[],lang:Lang,route:Router,seen:ReadonlySet<string>,hasAccount:boolean,existing?:readonly string[]):Choice[]{
 const answer=messages[messages.length-1]
 if(!answer||answer.role!=='assistant'||answer.failed||answer.stopped||answer.scope==='document'||answer.documentKey||answer.quote)return []
 const history: {role:string;text:string}[]=[];const asked=new Set<string>();let latest:Intent|null=null;let hasUser=false
 for(const m of messages){if(m.role!=='user')continue;hasUser=true;asked.add(questionKey(m.text));latest=route(m.text,history);const key=intentKey(latest);if(key)asked.add(key);if(latest?.kind==='tool')for(const tool of latest.question.split(' and '))asked.add('tool:'+tool);history.push({role:m.role,text:m.text})}
 if(!hasUser||latest?.kind==='blocked'||latest?.kind==='unsupported-account')return []
 const generated=Array.isArray(answer.followups)?answer.followups.filter(q=>typeof q==='string'&&q.length>=8&&q.length<=120&&q.endsWith('?')).slice(0,2):[]
 const pool=existing??(answer.origin==='Cloud AI'||answer.origin==='Curated insurance guide'&&Array.isArray(answer.followups)?generated.map(q=>'ai:'+q):[...generated.map(q=>'ai:'+q),...poolFor(latest,answer)])
 const choices:Choice[]=[];const used=new Set<string>()
 for(const name of pool){
  const dynamic=name.startsWith('ai:')
  const text=dynamic?name.slice(3):labels[name]?.[lang];if(!text)continue
  const intent=route(text);const key=intentKey(intent);const exact=questionKey(text)
  if((!dynamic&&(!key||!intent))||intent?.kind==='blocked'||intent?.kind==='unsupported-account'||(intent?.kind==='tool'&&(!hasAccount||dynamic))||(dynamic&&!!intent&&['quote','nav','recap','catalog','about'].includes(intent.kind))||asked.has(exact)||used.has(exact)||(!existing&&seen.has(exact)))continue
  if(key&&(asked.has(key)||used.has(key)||(!existing&&seen.has(key))))continue
  used.add(exact);if(key)used.add(key);choices.push({id:name,text});if(choices.length===2)break
 }
 return choices
}
export type FollowupLedger={seen:Set<string>;answers:Map<string,string[]>}
export function rememberFollowups(ledger:FollowupLedger,answerId:string,choices:readonly Choice[],route:Router){
 if(ledger.answers.has(answerId))return
 ledger.answers.set(answerId,choices.map(c=>c.id))
 for(const c of choices){ledger.seen.add(questionKey(c.text));const key=intentKey(route(c.text));if(key)ledger.seen.add(key)}
 // Only answer IDs and educational suggestion text are retained in memory; never account records.
 while(ledger.answers.size>60){const first=ledger.answers.keys().next().value;if(first===undefined)break;ledger.answers.delete(first)}
}
