import { lazy, Suspense, useEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Bot, LoaderCircle } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { useCopilotAccountId } from '@/features/account/AccountGate'
import { followLatest } from './chat-scroll.mjs'
// Keep the original stylesheet order and launcher styling even before the chat code loads.
import './copilot.css'
import './copilot-v101.css'
import './copilot-v103.css'
// if-copilot-v103
import './floating-copilot.css'
import './floating-copilot-v2.css'
import './floating-copilot-mobile.css'
import './copilot-v128.css'

const Copilot = lazy(() => import('./Copilot').then(m => ({ default: m.Copilot })))

function LoadedCopilot({accountId,onClose,open,panel,expanded,onExpand}:{accountId:string|null;onClose:()=>void;open:boolean;expanded:boolean;onExpand:()=>void;panel:RefObject<HTMLDivElement|null>}){
 // This effect runs after the lazy child has actually committed, including the first opening.
 useEffect(()=>{if(!open)return;panel.current?.querySelector<HTMLButtonElement>('button')?.focus();const log=panel.current?.querySelector<HTMLDivElement>('.if-copilot-log');if(log?.querySelector('.if-copilot-message'))return followLatest(log)},[open,panel])
 return <Copilot accountId={accountId} onClose={onClose} expanded={expanded} onExpand={onExpand}/>
}
function ChatLoading(){
 const {language}=useLocale()
 return <div className="grid h-full place-items-center text-muted-foreground" role="status"><span className="flex items-center gap-2"><LoaderCircle className="motion-safe:animate-spin" size={20} aria-hidden="true"/>{language==='az'?'Yüklənir…':language==='ru'?'Загрузка…':'Loading…'}</span></div>
}

const words = {
 az:{open:'AI köməkçini aç',close:'AI köməkçini bağla',title:'InsureFlow AI köməkçisi'},
 en:{open:'Open AI assistant',close:'Close AI assistant',title:'InsureFlow AI assistant'},
 ru:{open:'Открыть ИИ-помощника',close:'Закрыть ИИ-помощника',title:'ИИ-помощник InsureFlow'},
} as const
export function FloatingCopilot(){
 const accountId=useCopilotAccountId()
 return <Widget key={accountId??'anonymous'} accountId={accountId}/>
}
function Widget({accountId}:{accountId:string|null}){
 const {language}=useLocale(), w=words[language]
 const [open,setOpen]=useState(false),[mounted,setMounted]=useState(false)
 const [expanded,setExpanded]=useState(false)
 const launch=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null)
 function show(){setMounted(true);setOpen(true)}
 function close(){setOpen(false);setExpanded(false)}
 useEffect(()=>{
  if(!open){if(mounted)launch.current?.focus();return}
  const host=panel.current?.parentElement
  if(!host)return
  const viewport=window.visualViewport
  const sync=()=>{
   const height=viewport?.height??window.innerHeight
   host.style.setProperty('--fc-vv-height',height+'px')
   host.style.setProperty('--fc-vv-width',(viewport?.width??window.innerWidth)+'px')
   host.style.setProperty('--fc-vv-top',(viewport?.offsetTop??0)+'px')
   host.style.setProperty('--fc-vv-left',(viewport?.offsetLeft??0)+'px')
   host.dataset.compact=String(height<430)
  }
  sync()
  viewport?.addEventListener('resize',sync)
  viewport?.addEventListener('scroll',sync)
  window.addEventListener('resize',sync)
  return ()=>{
   viewport?.removeEventListener('resize',sync)
   viewport?.removeEventListener('scroll',sync)
   window.removeEventListener('resize',sync)
   for(const key of ['height','width','top','left'])host.style.removeProperty('--fc-vv-'+key)
   delete host.dataset.compact
  }
 },[open,mounted])
 return createPortal(<div className="if-floating-copilot" data-open={open} data-v128-expanded={expanded}>
  {mounted&&<div ref={panel} id="if-floating-copilot-panel" className="if-floating-panel" hidden={!open} role="region" aria-label={w.title} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();if(expanded)setExpanded(false);else close()}}}><Suspense fallback={<ChatLoading/>}><LoadedCopilot accountId={accountId} onClose={close} open={open} panel={panel} expanded={expanded} onExpand={()=>setExpanded(v=>!v)}/></Suspense></div>}
  <button ref={launch} type="button" className="if-floating-launch" aria-label={open?w.close:w.open} title={open?w.close:w.open} aria-expanded={open} aria-controls={mounted?'if-floating-copilot-panel':undefined} onClick={()=>open?close():show()}>{open?<ChevronDown size={29}/>:<Bot size={30} strokeWidth={1.7} aria-hidden="true"/>}</button>
 </div>,document.body)
}
