// V12.10.2: account-local projections. Never pass workspace rows or names to a provider.
import { workspaceCustomers } from './workspace-reads.mjs';
export const extraFilters = Object.freeze({policies:['motor','property','travel','health'],claims:['latest_date','approved_amount','open_amount'],applications:['awaiting_payment','paid','crm_failed','payment_review','latest_created'],payments:['matched_total','review','history'],customers:[],summary:[]});
const labels={
 az:{motor:'Avtomobil',property:'Əmlak',travel:'Səyahət',health:'Sağlamlıq',latest_date:'Ən son hadisə tarixi',approved_amount:'Təsdiqlənmiş hadisələrin tələb məbləği (faktiki ödəniş deyil)',open_amount:'Açıq hadisələrin tələb məbləği',awaiting_payment:'Ödəniş gözləyir',paid:'Ödənilib, rəsmiləşdirilməyib',crm_failed:'CRM sinxronizasiya xətası',payment_review:'Ödəniş yoxlama tələb edir',latest_created:'Ən son yaradılmış müraciət',matched_total:'Uyğunlaşdırılmış demo ödənişlərinin cəmi (real bank xərci deyil)',review:'Uyğunlaşdırılmamış və ya yoxlama tələb edən demo ödənişləri',history:'Demo ödəniş qeydləri (real bank tarixçəsi deyil)',name:'Müştəri',found:'Hesabınızda tapıldı',missing:'Hesabınızda uyğun qeyd tapılmadı',ambiguous:'Bir neçə uyğun qeyd var. Tam adı və ya dəqiq qeyd nömrəsini yazın.',policy:'Müqavilə',claim:'Hadisə',application:'Müraciət',payment:'Demo ödəniş',premium:'Sığorta haqqı',amount:'Məbləğ',status:'Status',start:'Başlanğıc',end:'Bitmə',created:'Yaradılma',crm:'CRM',reconciliation:'Ödəniş uyğunluğu',linked:'Əlaqəli müqavilə',unmatched:'Uyğunlaşdırılmayıb',review_status:'Yoxlama tələb edir',synced:'Sinxronlaşdırılıb',failed:'Uğursuz',pending:'Gözləmədə',active:'Aktiv',expired:'Müddəti bitib',approved:'Təsdiqlənib',rejected:'Rədd edilib',in_review:'Baxılır',issued:'Rəsmiləşdirilib',matched:'Uyğunlaşdırılıb',source:'Mənbə'},
 en:{motor:'Motor',property:'Property',travel:'Travel',health:'Health',latest_date:'Latest claim date',approved_amount:'Approved claim requested amounts (not actual payouts)',open_amount:'Open claim requested amounts',awaiting_payment:'Awaiting payment',paid:'Paid, not yet issued',crm_failed:'CRM synchronization failed',payment_review:'Payment needs review',latest_created:'Most recently created application',matched_total:'Total reconciled demo payments (not real bank spending)',review:'Unreconciled demo payments',history:'Demo payment records (not real bank history)',name:'Customer',found:'Found in your workspace',missing:'No matching record in your workspace',ambiguous:'Multiple matching records. Enter the full name or exact record ID.',policy:'Policy',claim:'Claim',application:'Application',payment:'Demo payment',premium:'Premium',amount:'Amount',status:'Status',start:'Start',end:'End',created:'Created',crm:'CRM',reconciliation:'Payment reconciliation',unmatched:'Unmatched',review_status:'Needs review',synced:'Synced',failed:'Failed',pending:'Pending',active:'Active',expired:'Expired',approved:'Approved',rejected:'Rejected',in_review:'In review',issued:'Issued',matched:'Matched',source:'Source'},
 ru:{motor:'Автомобиль',property:'Имущество',travel:'Путешествия',health:'Здоровье',latest_date:'Последняя дата страхового случая',approved_amount:'Запрошенные суммы одобренных случаев (не фактические выплаты)',open_amount:'Запрошенные суммы открытых случаев',awaiting_payment:'Ожидает оплаты',paid:'Оплачено, ещё не оформлено',crm_failed:'Ошибка синхронизации CRM',payment_review:'Требуется проверка платежа',latest_created:'Последняя созданная заявка',matched_total:'Сумма сверенных демо-платежей (не реальные расходы)',review:'Несверенные демо-платежи',history:'Демо-платежи (не банковская история)',name:'Клиент',found:'Найдено в вашем аккаунте',missing:'В вашем аккаунте подходящих записей нет',ambiguous:'Несколько совпадений. Укажите полное имя или точный номер записи.',policy:'Полис',claim:'Страховой случай',application:'Заявка',payment:'Демо-платёж',premium:'Премия',amount:'Сумма',status:'Статус',start:'Начало',end:'Окончание',created:'Создано',crm:'CRM',reconciliation:'Сверка платежа',unmatched:'Не сверено',review_status:'Требует проверки',synced:'Синхронизировано',failed:'Ошибка',pending:'Ожидает',active:'Активный',expired:'Истёк',approved:'Одобрено',rejected:'Отклонено',in_review:'На рассмотрении',issued:'Оформлено',matched:'Сверено',source:'Источник'}
};
const norm=s=>s.toLowerCase().replace(/ı/g,'i').replace(/ə/g,'e').normalize('NFD').replace(/\p{M}/gu,'').trim().replace(/\s+/gu,' ');
const id=s=>typeof s==='string'&&/^[A-Za-z0-9-]{1,100}$/.test(s)?s:'—';
const safeText=s=>typeof s==='string'?s.replace(/[\p{Cc}\p{Cf}<>\[\]`*]/gu,' ').slice(0,120):'—';
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(s)&&Number.isFinite(Date.parse(s))?s.slice(0,10):'—';
const stamp=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(s)&&Number.isFinite(Date.parse(s))?Date.parse(s):null;
const cents=n=>{if(!Number.isFinite(n)||n<0||!Number.isSafeInteger(Math.round(n*100)))throw Error('Invalid amount');return Math.round(n*100);};
const minor=n=>{if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid minor amount');return n;};
const sum=values=>values.reduce((a,b)=>minor(a+b),0);
const money=n=>`${(minor(n)/100).toFixed(2)} AZN`;
const currency=x=>x==='AZN'?'AZN':'—';
const status=(s,l)=>l[{'Active':'active','Expired':'expired','Pending':'pending','Approved':'approved','Rejected':'rejected','In review':'in_review','Awaiting payment':'awaiting_payment','Paid':'paid','Policy issued':'issued','Matched':'matched','Unmatched':'unmatched','Needs review':'review_status','Synced':'synced','Failed':'failed'}[s]]||'—';
const list=(w,rows,fmt)=>`${w.count}: ${rows.length}${rows.length>10?' · '+w.first:''}\n${rows.length?rows.slice(0,10).map(r=>'• '+fmt(r)).join('\n'):w.none}`;
const rowPolicy=(x,l)=>`${id(x.id)} · ${l[x.type?.toLowerCase()]||'—'} · ${status(x.status,l)} · ${money(cents(x.premium))} · ${date(x.start)} → ${date(x.end)}`;
const rowClaim=(x,l)=>`${id(x.id)} · ${status(x.status,l)} · ${money(cents(x.amount))} · ${date(x.date)}`;
const rowApp=(x,l)=>`${id(x.id)} · ${status(x.status,l)} · ${money(minor(x.premiumMinor))} · CRM: ${status(x.crm,l)} · ${l.reconciliation}: ${status(x.payment,l)} · ${date(x.createdAt)}`;
function financeRows(snapshot){if(!Array.isArray(snapshot.finance))throw Error('Finance snapshot unavailable');const apps=snapshot.db.applications||[];const counts=new Map();for(const p of snapshot.finance){if(typeof p.id!=='string'||typeof p.reference!=='string')throw Error('Invalid finance row');counts.set(p.reference,(counts.get(p.reference)||0)+1);}const ids=new Set();return snapshot.finance.map(p=>{if(ids.has(p.id))throw Error('Duplicate finance ID');ids.add(p.id);const a=apps.find(a=>a.id===p.reference);const amount=minor(p.amountMinor);const matched=!!a&&a.payment==='Matched'&&a.paymentId===p.id&&a.premiumMinor===amount&&p.currency==='AZN'&&counts.get(p.reference)===1;return {id:p.id,reference:p.reference,amount,currency:p.currency,matched};});}
export function extraWorkspaceSection(snapshot,r,lang,w){const l=labels[lang],db=snapshot.db, a=db.applications||[], {resource,filter}=r;if(!extraFilters[resource]?.includes(filter))return null;
 const heading=l[filter];
 if(resource==='policies')return `${heading}\n${list(w,db.policies.filter(p=>p.type?.toLowerCase()===filter),x=>rowPolicy(x,l))}`;
 if(resource==='claims'){
  if(filter==='latest_date'){const rows=db.claims.filter(x=>date(x.date)!=='—').sort((a,b)=>date(b.date).localeCompare(date(a.date)));return `${heading}\n${list(w,rows.filter(x=>date(x.date)===date(rows[0]?.date)),x=>rowClaim(x,l))}`;}
  const rows=db.claims.filter(x=>filter==='approved_amount'?x.status==='Approved':['Pending','In review'].includes(x.status));return `${heading}: ${money(sum(rows.map(x=>cents(x.amount))))}\n${w.count}: ${rows.length}`;
 }
 if(resource==='applications'){
  let rows=a.filter(x=>filter==='awaiting_payment'?x.status==='Awaiting payment':filter==='paid'?x.status==='Paid':filter==='crm_failed'?x.crm==='Failed':filter==='payment_review'?x.payment==='Needs review':stamp(x.createdAt)!==null);
  if(filter==='latest_created'){rows.sort((a,b)=>stamp(b.createdAt)-stamp(a.createdAt));rows=rows.filter(x=>stamp(x.createdAt)===stamp(rows[0]?.createdAt));}
  return `${heading}\n${list(w,rows,x=>rowApp(x,l))}`;
 }
 const rows=financeRows(snapshot);
 if(filter==='matched_total'){const matched=rows.filter(x=>x.matched);return `${heading}: ${money(sum(matched.map(x=>x.amount)))}\n${w.count}: ${matched.length}`;}
 return `${heading}\n${list(w,rows.filter(x=>filter==='history'||!x.matched),x=>`${id(x.id)} · ${id(x.reference)} · ${x.currency==='AZN'?money(x.amount):'— '+currency(x.currency)} · ${x.matched?l.matched:l.review_status}`)}`;
}
// Explicit identifier/name lookup is resolved locally, before any cloud call. Strict
// input grammar avoids executing a compound or ambiguous instruction in part.
export function localLookup(question){
 const q=question.trim().replace(/[?!.]+$/u,'').trim();
 const ids=[...q.matchAll(/\b(?:POL|CLM|APP|PAY)-[A-Za-z0-9-]{1,80}\b/gi)];
 if(ids.length===1){const raw=ids[0][0], rest=norm(q.replace(raw,' '));
  if(/^(?:(?:menim |my |мой |моя )?(?:sigorta |sığorta )?(?:muqavile(?:m|si|nin)?|hadise(?:m|si|nin)?|muraciet(?:im|i|inin)?|odenis(?:im|i|inin)?|policy|claim|application|payment|полис|заявка|платеж|случай)\s*)?(?:(?:haqqinda |barede |uzre |about |for |о |по )?(?:etrafli |umumi |detailed )?(?:melumat ver|melumat|goster|statusu(?: nedir)?|status|details|show|show details|покажи|подробнее|статус|информация)|(?:ne veziyyetdedir|necedir))?$/u.test(rest)||/^(?:show(?: me)?|find|покажи) (?:the )?(?:policy|claim|application|payment|полис|заявку|платёж)?$/u.test(rest))return {kind:'record',value:raw.toUpperCase()};
  return null;
 }
 if(ids.length)return null;
 let match=q.match(/^([\p{L}][\p{L}'’-]*(?:\s+[\p{L}][\p{L}'’-]*){1,3})\s+adlı\s+müştəri\s+(?:sistemdə\s+)?(?:varmı|var|mövcuddurmu|göstər)$/iu)
 ||q.match(/^(?:müştərini|müştəri|find customer|search customer|найди клиента|покажи клиента)\s+["“«]([^"”»]{3,100})["”»](?:\s+(?:göstər|tap|varmı))?$/iu)
 ||q.match(/^(?:is|does)\s+([\p{L}][\p{L}'’-]*(?:\s+[\p{L}][\p{L}'’-]*){1,3})\s+(?:a customer|exist as a customer)(?: in my workspace)?$/iu);
 if(match&&/^[\p{L}][\p{L}'’-]*(?:\s+[\p{L}][\p{L}'’-]*){1,3}$/u.test(match[1].trim()))return {kind:'customer',value:match[1].trim()};
 return null;
}
export function resolveLocalLookup(snapshot,lookup,lang){const l=labels[lang],db=snapshot.db, a=db.applications||[], reply=(answer,target)=>({handled:true,answer,target});
 if(lookup.kind==='customer'){
  const rows=workspaceCustomers(db).filter(x=>typeof x.name==='string'&&norm(x.name)===norm(lookup.value));
  if(rows.length!==1)return reply(rows.length?l.ambiguous:l.missing,'/customers');
  // Existence + name only; no email, contact information, inferred customer ID or other PII.
  return reply(`${l.found}: ${safeText(rows[0].name)}`,'/customers');
 }
 const key=lookup.value, resource=key.startsWith('POL-')?'policy':key.startsWith('CLM-')?'claim':key.startsWith('APP-')?'application':'payment';
 const path={policy:'/policies',claim:'/claims',application:'/applications',payment:'/payments'}[resource];
 const rows=(resource==='policy'?db.policies:resource==='claim'?db.claims:resource==='application'?a:financeRows(snapshot)).filter(x=>typeof x.id==='string'&&x.id.toUpperCase()===key);
 if(rows.length!==1)return reply(rows.length?l.ambiguous:l.missing,path);
 const x=rows[0];const detail=resource==='policy'?rowPolicy(x,l):resource==='claim'?`${rowClaim(x,l)}\n${l.linked}: ${id(x.policyId)}`:resource==='application'?`${rowApp(x,l)}\n${l.linked}: ${id(x.policyId)}`:`${id(x.id)} · ${id(x.reference)} · ${x.currency==='AZN'?money(x.amount):'—'} · ${x.matched?l.matched:l.review_status}`;
 return reply(`${l[resource]} — ${l.found}\n${detail}`,path);
}
