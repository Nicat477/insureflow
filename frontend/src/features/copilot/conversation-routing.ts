import { normalize } from './knowledge'
export function explicitDocument(q:string){return /(?:^| )(?:bu (?:sigorta |demo )?sened\p{L}*|hemin (?:sigorta |demo )?sened\p{L}*|senedde|senedin|faylda|pdf de|this (?:insurance )?document|the (?:uploaded )?file|this pdf|в документе|этот документ|этого документа|файл\p{L}*)(?: |$)/u.test(normalize(q))}
export function documentQuestion(q:string,hasDocument:boolean,scope:'document'|'knowledge'|undefined,workspace:boolean){
  if(!hasDocument||workspace)return false
  const n=normalize(q)
  if(/^(?:general question|umumi sual|общий вопрос)(?: |$)/u.test(n))return false
  if(explicitDocument(q))return true
  if(/^(?:what is (?:a|an) |что такое |.+ nedir$)/u.test(n)&&!/(?:muqavilenin|senedin|the document)/u.test(n))return false
  if(/(?:^| )(?:premium|coverage|deductible|duration|policy id|insurance type|sigorta haqqi|teminat meblegi|muqavilenin muddeti|muddet\p{L}*|fransiza|sigorta novu|страховая сумма|премия|срок|франшиза)(?: |$)/u.test(n)&&!/(?:hesabla|calculate|рассчитай)/u.test(n))return true
  return scope==='document'&&/^(?:bes\b|and\b|what about\b|summarize\b|explain\b|niye\b|daha\b|onu\b|bunu\b|ne qeder\b|bu nedir\b|what is it\b|what about it\b|а что|подробнее|почему)/u.test(n)
 }
