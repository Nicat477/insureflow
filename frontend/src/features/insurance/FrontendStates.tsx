import { useEffect, useState } from 'react'
import { CircleAlert, Inbox, RefreshCw, WifiOff } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { Button } from '@/components/ui/button'
import './frontend-v127.css'

export function useUIWords(){const {language}=useLocale();return (en:string,az:string,ru:string)=>language==='az'?az:language==='ru'?ru:en}
export function WorkspaceSkeleton({page=false}:{page?:boolean}){
 const w=useUIWords()
 return <div className={'if-v127-skeleton '+(page?'if-v127-page-skeleton':'')} role="status" aria-label={w('Loading content…','Məlumatlar yüklənir…','Загрузка данных…')}>
   <span className="sr-only">{w('Loading content…','Məlumatlar yüklənir…','Загрузка данных…')}</span>
   {page && <div className="if-v127-skeleton-heading" aria-hidden="true"><i/><i/></div>}
   <div className="if-v127-skeleton-body" aria-hidden="true">{Array.from({length:4},(_,i)=><div key={i}><i/><i/><i/></div>)}</div>
 </div>
}
export function EmptyState({message}:{message:string}){
 const w=useUIWords()
 return <div className="if-v127-empty" role="status"><span className="if-v127-state-icon"><Inbox size={24} aria-hidden="true"/></span><strong>{message}</strong><p>{w('Try changing your search or filters, or check back later.','Axtarışı və filtrləri dəyişin və ya daha sonra yoxlayın.','Измените поиск или фильтры либо проверьте позже.')}</p></div>
}
export function QueryErrorState({message,retry}:{message:string;retry:()=>void}){
 const w=useUIWords();const offline=typeof navigator!=='undefined'&&!navigator.onLine
 return <div className="if-v127-empty" role="alert"><span className="if-v127-state-icon">{offline?<WifiOff size={24} aria-hidden="true"/>:<CircleAlert size={24} aria-hidden="true"/>}</span><strong>{offline?w('You are offline','İnternet bağlantısı yoxdur','Нет подключения к интернету'):w('Could not load records','Məlumatlar yüklənmədi','Не удалось загрузить данные')}</strong><p>{message}</p><Button type="button" variant="outline" onClick={retry}><RefreshCw size={16} aria-hidden="true"/>{w('Retry','Yenidən yoxla','Повторить')}</Button></div>
}
export function OfflineNotice(){
 const w=useUIWords();const [online,setOnline]=useState(()=>typeof navigator==='undefined'||navigator.onLine)
 useEffect(()=>{const update=()=>setOnline(navigator.onLine);window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update)}},[])
 return online?null:<div role="status" className="if-v127-offline"><WifiOff size={16} aria-hidden="true"/>{w('Offline — some actions may be unavailable.','İnternet bağlantısı yoxdur — bəzi əməliyyatlar əlçatan olmaya bilər.','Нет сети — некоторые действия могут быть недоступны.')}</div>
}
