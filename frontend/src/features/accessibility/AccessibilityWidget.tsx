import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Accessibility, AlignLeft, AlignJustify, BookOpen, Check, Contrast, Droplet, Eye, Heading, ImageOff, Link, Moon, MousePointer2, MoveHorizontal, Pause, RotateCcw, ScanLine, Type, Volume2, X, MessageCircle, Focus, Square } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { useTheme } from '@/context/theme-provider'
import { applyPreferences, defaults, keys, load, save, toggle, type Key, type Preferences } from './preferences'
import { labels, words } from './copy'
import './accessibility.css'

const controls = [
  ['contrast',Contrast], ['links',Link], ['text',Type], ['spacing',MoveHorizontal],
  ['motion',Pause], ['images',ImageOff], ['readable',BookOpen], ['cursor',MousePointer2],
  ['hints',MessageCircle], ['line',AlignJustify], ['alignment',AlignLeft], ['saturation',Droplet],
  ['headings',Heading], ['focus',Focus], ['guide',ScanLine], ['mask',Square], ['warm',Eye],
] as const

function initial(): Preferences { try { return load(window.localStorage) } catch { return { ...defaults } } }
function ReadOverlay({ mode }: {mode:'guide'|'mask'}) {
  const ref=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    let y=window.innerHeight/2
    const set=(next:number)=>{y=Math.max(8,Math.min(window.innerHeight-8,next));ref.current?.style.setProperty('--a11y-y',`${y}px`)}
    const pointer=(event:PointerEvent)=>{if(event.pointerType!=='touch')set(event.clientY)}
    const touch=(event:TouchEvent)=>{if(event.touches.length===1)set(event.touches[0].clientY)}
    const focus=(event:FocusEvent)=>{if(event.target instanceof HTMLElement&&!event.target.closest('.if-a11y-dialog')){const box=event.target.getBoundingClientRect();set(box.top+box.height/2)}}
    const keyboard=(event:KeyboardEvent)=>{if(event.altKey&&!event.ctrlKey&&!event.metaKey&&['ArrowUp','ArrowDown'].includes(event.key)&&!document.querySelector('.if-a11y-dialog[open]')&&!(event.target instanceof Element&&event.target.closest('input,textarea,select,[contenteditable=true]'))){event.preventDefault();set(y+(event.key==='ArrowDown'?35:-35))}}
    const resize=()=>set(y)
    set(y);window.addEventListener('pointermove',pointer,{passive:true});window.addEventListener('touchstart',touch,{passive:true});window.addEventListener('touchmove',touch,{passive:true});window.addEventListener('focusin',focus);window.addEventListener('keydown',keyboard);window.addEventListener('resize',resize)
    return()=>{window.removeEventListener('pointermove',pointer);window.removeEventListener('touchstart',touch);window.removeEventListener('touchmove',touch);window.removeEventListener('focusin',focus);window.removeEventListener('keydown',keyboard);window.removeEventListener('resize',resize)}
  },[])
  return <div ref={ref} className={`if-a11y-reading if-a11y-reading--${mode}`} aria-hidden="true" />
}
function ControlHints(){
  const ref=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const hide=()=>{if(ref.current)ref.current.hidden=true}
    const show=(event:Event)=>{
      const target=event.target instanceof Element?event.target.closest<HTMLElement>('button[aria-label],a[aria-label],input[aria-label],select[aria-label],textarea[aria-label]'):null
      const el=ref.current
      if(!target||!el||target.closest('.if-a11y-dialog,.if-a11y-launch')){hide();return}
      const value=target.getAttribute('aria-label')?.trim();if(!value){hide();return}
      el.textContent=value.slice(0,180);el.hidden=false
      const rect=target.getBoundingClientRect(), box=el.getBoundingClientRect()
      el.style.left=`${Math.max(8,Math.min(window.innerWidth-box.width-8,rect.left))}px`
      el.style.top=`${Math.max(8,Math.min(window.innerHeight-box.height-8,rect.bottom+8))}px`
    }
    document.addEventListener('pointerover',show);document.addEventListener('focusin',show);document.addEventListener('pointerout',hide);document.addEventListener('focusout',hide);window.addEventListener('scroll',hide,true)
    return()=>{document.removeEventListener('pointerover',show);document.removeEventListener('focusin',show);document.removeEventListener('pointerout',hide);document.removeEventListener('focusout',hide);window.removeEventListener('scroll',hide,true)}
  },[])
  return <div ref={ref} className="if-a11y-hint" hidden aria-hidden="true"/>
}

export function AccessibilityWidget(){
  const {language}=useLocale(), w=words[language], li=language==='az'?0:language==='en'?1:2
  const {theme,setTheme}=useTheme()
  const [settings,setSettings]=useState<Preferences>(initial),[large,setLarge]=useState(false),[opened,setOpened]=useState(false),[speechStatus,setSpeechStatus]=useState(''),[speaking,setSpeaking]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null),launch=useRef<HTMLButtonElement>(null),closeButton=useRef<HTMLButtonElement>(null),selection=useRef(''),utterance=useRef<SpeechSynthesisUtterance|null>(null)
  const rememberSelection=()=>{const selected=window.getSelection();const node=selected?.anchorNode;const element=node instanceof Element?node:node?.parentElement;selection.current=element&&!element.closest('.if-a11y-dialog,.if-a11y-launch')?(selected?.toString().trim().slice(0,3000)??''):''}
  useEffect(()=>{applyPreferences(document.documentElement,settings);try{save(window.localStorage,settings)}catch{/* storage unavailable */}},[settings])
  useEffect(()=>{
    const shortcut=(event:KeyboardEvent)=>{
      if(event.altKey&&event.shiftKey&&!event.ctrlKey&&!event.metaKey&&event.code==='KeyA'){
        if(event.target instanceof Element&&event.target.closest('input,textarea,select,[contenteditable=true]'))return
        event.preventDefault()
        if(dialog.current?.open)dialog.current.close()
        else launch.current?.click()
      }
    }
    document.addEventListener('keydown',shortcut)
    return()=>{document.removeEventListener('keydown',shortcut);applyPreferences(document.documentElement,{...defaults});if(utterance.current&&'speechSynthesis' in window)window.speechSynthesis.cancel()}
  },[])
  function show(){if(!dialog.current||dialog.current.open)return;setSpeechStatus('');dialog.current.showModal();setOpened(true);closeButton.current?.focus()}
  function stopSpeech(){if(utterance.current&&'speechSynthesis' in window)window.speechSynthesis.cancel();utterance.current=null;setSpeaking(false);setSpeechStatus('')}
  function reset(){setSettings({...defaults});setLarge(false);stopSpeech()}
  function readSelection(){
    if(speaking){stopSpeech();return}
    if(!selection.current){setSpeechStatus(w.noSelection);return}
    if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){setSpeechStatus(w.noVoice);return}
    const voice=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===language)
    if(!voice){setSpeechStatus(w.noVoice);return}
    const u=new SpeechSynthesisUtterance(selection.current);u.voice=voice;u.lang=voice.lang;u.rate=.95;utterance.current=u
    u.onend=()=>{if(utterance.current===u){utterance.current=null;setSpeaking(false);setSpeechStatus('')}}
    u.onerror=()=>{if(utterance.current===u){utterance.current=null;setSpeaking(false);setSpeechStatus(w.noVoice)}}
    setSpeaking(true);setSpeechStatus(w.reading);window.speechSynthesis.speak(u)
  }
  const stateLabel=(key:Key)=>{
    const v=settings[key]
    if(key==='text')return v===1?'112.5%':v===2?'125%':w.normal
    if(key==='alignment')return v===1?w.left:v===2?w.center:w.normal
    if(key==='saturation')return v===1?w.low:v===2?w.gray:w.normal
    return v?w.on:w.off
  }
  const active=keys.filter(key=>Boolean(settings[key])).length
  return createPortal(<>
    <button ref={launch} type="button" className="if-a11y-launch" title={`${w.title} (Alt+Shift+A)`} aria-label={w.title} aria-haspopup="dialog" aria-controls="if-a11y-dialog" aria-expanded={opened} onPointerDown={rememberSelection} onClick={()=>{if(!selection.current)rememberSelection();show()}}><Accessibility size={30} strokeWidth={2.1} aria-hidden="true"/></button>
    <dialog ref={dialog} id="if-a11y-dialog" className="if-a11y-dialog" data-large={large} aria-labelledby="if-a11y-title" aria-describedby="if-a11y-subtitle" onClose={()=>{setOpened(false);selection.current='';stopSpeech();launch.current?.focus()}} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
      <div className="if-a11y-sheet">
        <header className="if-a11y-head"><div className="if-a11y-brand"><span className="if-a11y-brand-icon"><Accessibility size={25} aria-hidden="true"/></span><div><h2 id="if-a11y-title">{w.title}</h2><p id="if-a11y-subtitle">{w.subtitle}</p></div></div><button type="button" className="if-a11y-icon-button" onClick={reset} aria-label={w.reset} title={w.reset}><RotateCcw size={20}/></button><button ref={closeButton} type="button" className="if-a11y-icon-button" onClick={()=>dialog.current?.close()} aria-label={w.close} title={w.close}><X size={23}/></button></header>
        <div className="if-a11y-body"><div className="if-a11y-toolbar"><span aria-live="polite">{active} {w.active}</span><button type="button" className="if-a11y-size" aria-pressed={large} onClick={()=>setLarge(v=>!v)}>{large?w.regular:w.large}</button></div>
          <div className="if-a11y-grid"><button type="button" className="if-a11y-tile" aria-pressed={theme==='dark'} onClick={()=>setTheme(theme==='dark'?'light':'dark')}><Moon size={29} aria-hidden="true"/><strong>{labels.theme[li]}</strong><small>{theme==='dark'?w.on:w.off}</small>{theme==='dark'&&<Check className="if-a11y-tick" size={16} aria-hidden="true"/>}</button>
          {controls.map(([key,Icon])=><button type="button" key={key} className="if-a11y-tile" aria-pressed={Boolean(settings[key])} onClick={()=>setSettings(prev=>toggle(prev,key))}><Icon size={29} strokeWidth={1.8} aria-hidden="true"/><strong>{labels[key][li]}</strong><small>{stateLabel(key)}</small>{settings[key]?<Check className="if-a11y-tick" size={16} aria-hidden="true"/>:null}</button>)}
          <button type="button" className="if-a11y-tile" aria-pressed={speaking} onClick={readSelection}><Volume2 size={29} aria-hidden="true"/><strong>{speaking?w.stop:labels.speech[li]}</strong><small>{speaking?w.on:w.off}</small></button></div>
          <p className="if-a11y-help">{w.help}</p><p className="if-a11y-help">{w.voice}</p><p className="if-a11y-status" role="status">{speechStatus}</p>
        </div><footer className="if-a11y-footer"><button type="button" className="if-a11y-reset" onClick={reset}><RotateCcw size={17} aria-hidden="true"/>{w.reset}</button><small>{w.saved} · Alt+Shift+A</small><span>{w.brand}</span></footer>
      </div>
    </dialog>
    {settings.warm&&<div className="if-a11y-warm" aria-hidden="true"/>}
    {(settings.guide||settings.mask)&&<ReadOverlay mode={settings.mask?'mask':'guide'}/>}
    {settings.hints&&<ControlHints/>}
  </>,document.body)
}
