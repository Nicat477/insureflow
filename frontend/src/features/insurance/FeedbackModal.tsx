import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, MessageSquare, Star, X, Send, Palette, Bug, Lightbulb, ShieldCheck, LoaderCircle } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { useCopilotAccountId } from '@/features/account/AccountGate'
import { request } from './api'
import { destinations } from './experience-model'
import './feedback-v123.css'

const copy = {
 az: { link:'Rəy bildir', title:'Fikrini bizimlə bölüş', intro:'InsureFlow-u birlikdə təkmilləşdirək.', rate:'InsureFlow təcrübəni necə qiymətləndirirsən?', ratings:['Çox zəif','Zəif','Normal','Yaxşı','Əla təcrübə!'], choose:'Qiymətləndirməni seç', topic:'Rəyin mövzusu', categories:['Ümumi təcrübə','Dizayn və rahatlıq','Xəta və problem','Yeni təklif'], comment:'Əlavə şərh (istəyə bağlı)', placeholder:'Nəyi bəyəndin və nəyi daha yaxşı edə bilərik?', privacy:'Rəy hesabınla əlaqəli şəkildə saxlanılır. Şəxsi və məxfi məlumat yazma.', send:'Rəyi göndər', sending:'Göndərilir…', thanks:'Rəyin üçün təşəkkür edirik!', received:'Rəyin qeydə alındı. Fikirlərin InsureFlow-u təkmilləşdirməyə kömək edir.', done:'Tamam', close:'Bağla', error:'Rəy göndərilmədi. Yenidən cəhd et.', limited:'Çox sayda rəy göndərilib. Bir qədər sonra yenidən cəhd et.', signIn:'Rəy göndərmək üçün hesabına daxil ol.', retry:'Sessiya yeniləndi. Rəyi yenidən göndər.', star:'ulduz' },
 en: { link:'Give feedback', title:'Share your feedback', intro:'Help us improve InsureFlow.', rate:'How would you rate your InsureFlow experience?', ratings:['Very poor','Poor','Okay','Good','Excellent!'], choose:'Select a rating', topic:'Feedback category', categories:['Overall experience','Design & usability','Bug or issue','New suggestion'], comment:'Additional comments (optional)', placeholder:'What worked well? What could we improve?', privacy:'Feedback is stored with your account. Please do not include personal or confidential information.', send:'Send feedback', sending:'Sending…', thanks:'Thank you for your feedback!', received:'Your feedback was recorded. Your ideas help us improve InsureFlow.', done:'Done', close:'Close', error:'Feedback could not be sent. Please try again.', limited:'Too many submissions. Please try again later.', signIn:'Sign in to send feedback.', retry:'Session renewed. Please send your feedback again.', star:'star' },
 ru: { link:'Оставить отзыв', title:'Поделитесь своим мнением', intro:'Помогите нам улучшить InsureFlow.', rate:'Как вы оцениваете свой опыт работы с InsureFlow?', ratings:['Очень плохо','Плохо','Нормально','Хорошо','Отлично!'], choose:'Выберите оценку', topic:'Тема отзыва', categories:['Общее впечатление','Дизайн и удобство','Ошибка или проблема','Новое предложение'], comment:'Комментарий (необязательно)', placeholder:'Что понравилось? Что можно улучшить?', privacy:'Отзыв сохраняется с привязкой к аккаунту. Не указывайте личные и конфиденциальные данные.', send:'Отправить отзыв', sending:'Отправка…', thanks:'Спасибо за ваш отзыв!', received:'Ваш отзыв сохранён. Ваши идеи помогают улучшить InsureFlow.', done:'Готово', close:'Закрыть', error:'Не удалось отправить отзыв. Попробуйте снова.', limited:'Слишком много отзывов. Попробуйте позже.', signIn:'Войдите в аккаунт, чтобы оставить отзыв.', retry:'Сеанс обновлён. Отправьте отзыв ещё раз.', star:'зв.' },
} as const
const categories = ['general','design','bug','idea'] as const
const icons = [MessageSquare,Palette,Bug,Lightbulb]
export function FeedbackLink() {
 const account = useCopilotAccountId()
 return <FeedbackControl key={account ?? 'guest'} account={account}/>
}
function FeedbackControl({account}:{account:string|null}) {
 const {language} = useLocale(); const w=copy[language]
 const [open,setOpen]=useState(false)
 const trigger=useRef<HTMLButtonElement>(null)
 return <><button ref={trigger} type="button" onClick={()=>setOpen(true)}><MessageSquare size={15} aria-hidden="true"/>{w.link}</button>{open&&createPortal(<FeedbackDialog account={account} onClose={()=>{setOpen(false);requestAnimationFrame(()=>trigger.current?.focus())}}/>,document.body)}</>
}
function FeedbackDialog({account,onClose}:{account:string|null;onClose:()=>void}) {
 const {language}=useLocale(); const w=copy[language]; const uid=useId()
 const dialog=useRef<HTMLDialogElement>(null); const done=useRef<HTMLButtonElement>(null)
 const lock=useRef(false); const requestId=useRef<string|null>(null)
 const [rating,setRating]=useState(0); const [hover,setHover]=useState(0)
 const [category,setCategory]=useState<(typeof categories)[number]>('general')
 const [comment,setComment]=useState(''); const [busy,setBusy]=useState(false)
 const [sent,setSent]=useState(false); const [error,setError]=useState('')
 const [page]=useState(()=>destinations.some(d=>d.to===window.location.pathname.replace(/\/$/,'') || (d.to==='/'&&window.location.pathname==='/')) ? window.location.pathname.replace(/\/$/,'') || '/' : 'other')
 useEffect(()=>{const el=dialog.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close()}},[])
 useEffect(()=>{if(sent)done.current?.focus()},[sent])
 function edit(){requestId.current=null;setError('')}
 function close(){if(!lock.current)onClose()}
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault(); if(lock.current||!rating||sent)return
  if(!account){setError(w.signIn);return}
  lock.current=true;setBusy(true);setError('')
  try {
   requestId.current ??= crypto.randomUUID()
   const result=await request<{id:string}>('/feedback',{method:'POST',body:JSON.stringify({requestId:requestId.current,rating,category,comment:comment.trim(),page})})
   if(!result?.id)throw new Error('Invalid feedback response')
   setSent(true)
  } catch(e){const msg=e instanceof Error?e.message:'';setError(msg==='Feedback rate limit reached.'?w.limited:msg==='Session renewed. Please retry this operation.'?w.retry:w.error)}
  finally{lock.current=false;setBusy(false)}
 }
 const display=hover||rating
 return <dialog ref={dialog} className="if-feedback-v123" aria-labelledby={uid+'-title'} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
  <div className="if-feedback-head"><span className="if-feedback-mark"><MessageSquare size={23} aria-hidden="true"/></span><div><h2 id={uid+'-title'}>{sent?w.thanks:w.title}</h2>{!sent&&<p>{w.intro}</p>}</div><button type="button" className="if-feedback-close" aria-label={w.close} onClick={close} disabled={busy} autoFocus><X size={21} aria-hidden="true"/></button></div>
  {sent?<div className="if-feedback-success"><span className="if-feedback-success-icon"><CheckCircle2 size={42} aria-hidden="true"/></span><p role="status">{w.received}</p><div className="if-feedback-recap" aria-label={`${rating}/5`}>{[1,2,3,4,5].map(n=><Star key={n} size={24} aria-hidden="true" className={n<=rating?'is-filled':''}/>)}</div><button ref={done} type="button" className="if-feedback-submit" onClick={close}>{w.done}</button></div>:
  <form className="if-feedback-form" onSubmit={submit} aria-busy={busy}>
   <fieldset disabled={busy}><legend>{w.rate}</legend><div className="if-feedback-stars" onPointerLeave={()=>setHover(0)}>{[1,2,3,4,5].map(n=><label key={n} className="if-feedback-star"><input type="radio" name={uid+'-rating'} value={n} checked={rating===n} required onChange={()=>{edit();setRating(n)}} aria-label={`${n} ${w.star} — ${w.ratings[n-1]}`}/><span onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(n)}}><Star size={32} className={n<=display?'is-filled':''} aria-hidden="true"/></span></label>)}</div><div className="if-feedback-scale"><span>{w.ratings[0]}</span><span>{w.ratings[4]}</span></div><p className="if-feedback-rating-text" aria-live="polite">{rating?w.ratings[rating-1]:w.choose}</p></fieldset>
   <fieldset disabled={busy}><legend>{w.topic}</legend><div className="if-feedback-categories">{categories.map((c,i)=>{const Icon=icons[i];return <label key={c} className="if-feedback-category"><input type="radio" name={uid+'-category'} value={c} checked={category===c} onChange={()=>{edit();setCategory(c)}}/><span><Icon size={17} aria-hidden="true"/>{w.categories[i]}</span></label>})}</div></fieldset>
   <div className="if-feedback-note"><label htmlFor={uid+'-comment'}>{w.comment}</label><textarea id={uid+'-comment'} rows={3} maxLength={1000} value={comment} disabled={busy} placeholder={w.placeholder} onChange={e=>{edit();setComment(e.target.value)}}/><span className="if-feedback-count">{comment.length}/1000</span></div>
   <p className="if-feedback-privacy"><ShieldCheck size={17} aria-hidden="true"/>{w.privacy}</p>
   {(!account||error)&&<p className="if-feedback-error" role="alert">{error||w.signIn}</p>}
   <button type="submit" className="if-feedback-submit" disabled={!rating||busy||!account}>{busy?<LoaderCircle className="if-feedback-spin" size={19} aria-hidden="true"/>:<Send size={18} aria-hidden="true"/>}{busy?w.sending:w.send}</button>
  </form>}
 </dialog>
}
