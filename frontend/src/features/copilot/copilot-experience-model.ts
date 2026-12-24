export type CopilotLanguage='az'|'en'|'ru'
export const catalogPrompt:Record<CopilotLanguage,string>={az:'Sığorta məhsullarına bax',en:'Explore insurance products',ru:'Посмотреть страховые продукты'}
const prompts:Record<string,Record<CopilotLanguage,string[]>>={
 '/customers':{az:['Yeni müştəri necə əlavə olunur?','Müştəri məlumatlarını necə axtarım?'],en:['How do I add a customer?','How do I find customer records?'],ru:['Как добавить клиента?','Как найти данные клиента?']},
 '/policies':{az:['Sığorta müqaviləsi necə yaradılır?','Aktiv müqavilələrim'],en:['How do I create a policy?','My active policies'],ru:['Как оформить полис?','Мои активные полисы']},
 '/claims':{az:['Sığorta hadisəsini necə qeyd edim?','Hadisələrimi göstər'],en:['How do I submit a claim?','Show my claims'],ru:['Как подать заявление?','Мои заявления']},
 '/payments':{az:['Ödəniş statusları nə deməkdir?','Ödənişlərə harada baxım?'],en:['What do payment statuses mean?','Where can I see payments?'],ru:['Что означают статусы оплаты?','Где посмотреть платежи?']},
 '/calculator':{az:['Sığorta haqqını hesabla','Franşiza nədir?'],en:['Calculate premium','What is a deductible?'],ru:['Рассчитать премию','Что такое франшиза?']},
 '/applications':{az:['Müraciətlərimin statusu','Müraciət necə yaradılır?'],en:['My application status','How do I create an application?'],ru:['Статус моих заявок','Как создать заявку?']},
 '/properties':{az:['Əmlak sığortası nədir?','Sığorta haqqını hesabla'],en:['What is property insurance?','Calculate premium'],ru:['Что такое страхование имущества?','Рассчитать премию']},
 '/integrations':{az:['İnteqrasiyalar necə işləyir?','InsureFlow nədir?'],en:['How do integrations work?','What is InsureFlow?'],ru:['Как работают интеграции?','Что такое InsureFlow?']},
 '/settings':{az:['Hesabımı necə idarə edim?','InsureFlow nədir?'],en:['How do I manage my account?','What is InsureFlow?'],ru:['Как управлять аккаунтом?','Что такое InsureFlow?']},
 '/':{az:['InsureFlow nədir?','Sığorta haqqında nə bilməliyəm?'],en:['What is InsureFlow?','What should I know about insurance?'],ru:['Что такое InsureFlow?','Что нужно знать о страховании?']},
}
export function contextualPrompts(path:string,language:CopilotLanguage){const p='/'+path.split('/').filter(Boolean)[0];return (prompts[p]??prompts['/'])[language]}
export function contextualFollowups(path:string,language:CopilotLanguage,previousQuestion='',target?:string){
 const extra:Record<CopilotLanguage,string[]>={az:['Bunu nümunə ilə izah et.','Franşiza nədir?'],en:['Explain this with an example.','What is a deductible?'],ru:['Объясни на примере.','Что такое франшиза?']}
 return [...new Set([...contextualPrompts(target??path,language),...extra[language]])].filter(q=>q.trim().toLocaleLowerCase()!==previousQuestion.trim().toLocaleLowerCase()).slice(0,2)
}
type ReplayMessage={role:string;scope?:string;replayable?:boolean;attachmentName?:string;documentKey?:string;quote?:boolean;catalog?:boolean}
export function replayIndex(messages:readonly ReplayMessage[],hasDocument:boolean){if(hasDocument)return -1;let i=messages.length-1;while(i>=0&&messages[i].role==='assistant')i--;const m=messages[i];return m&&m.role==='user'&&!m.attachmentName&&!m.documentKey&&m.scope!=='document'&&(m.replayable===true||m.scope==='knowledge')?i:-1}
export type MarkdownBlock={kind:'text'|'heading'|'bullet'|'ordered'|'code';text:string}|{kind:'table';header:string[];rows:string[][]}
const cells=(line:string)=>line.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim())
export function markdownBlocks(text:string):MarkdownBlock[]{
 const lines=text.replace(/\r\n/g,'\n').split('\n'),out:MarkdownBlock[]=[];let i=0
 while(i<lines.length){const line=lines[i];if(!line.trim()){i++;continue}
  if(/^\s*```/.test(line)){const content:string[]=[];i++;while(i<lines.length&&!/^\s*```/.test(lines[i]))content.push(lines[i++]);if(i<lines.length)i++;out.push({kind:'code',text:content.join('\n')});continue}
  if(line.includes('|')&&i+1<lines.length&&cells(lines[i+1]).every(c=>/^:?-{3,}:?$/.test(c))){const header=cells(line);if(header.length>=2&&header.length===cells(lines[i+1]).length){i+=2;const rows:string[][]=[];while(i<lines.length&&lines[i].includes('|')&&cells(lines[i]).length===header.length)rows.push(cells(lines[i++]));out.push({kind:'table',header,rows});continue}}
  const heading=line.match(/^\s*#{1,6}\s+(.+)$/),bullet=line.match(/^\s*[-*+]\s+(.+)$/),ordered=line.match(/^\s*\d+[.)]\s+(.+)$/)
  out.push(heading?{kind:'heading',text:heading[1]}:bullet?{kind:'bullet',text:bullet[1]}:ordered?{kind:'ordered',text:line.trim()}:{kind:'text',text:line});i++
 }return out
}
export function barWidths(values:readonly number[]){const safe=values.map(v=>Number.isFinite(v)&&v>=0?v:0);const max=Math.max(1,...safe);return safe.map(v=>100*v/max)}
