import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AlignLeft, AlignJustify, BookOpen, Check, Contrast, Droplet, Eye, Heading, ImageOff, Link, Moon, MousePointer2, MoveHorizontal, Pause, RotateCcw, ScanLine, Type, Volume2, X, MessageCircle, Square, ZoomIn, VolumeX, Image, List } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { useTheme } from '@/context/theme-provider'
import { applyPreferences, defaults, keys, limits, load, save, toggle, type Key, type Preferences } from './preferences'
import { labels, words } from './copy'
import './accessibility.css'

const controls = [
 ['contrast',Contrast], ['warm',Eye], ['text',Type], ['alignment',AlignLeft], ['line',AlignJustify], ['spacing',MoveHorizontal], ['alt',Image], ['readable',BookOpen], ['mask',Square], ['guide',ScanLine], ['magnify',ZoomIn], ['links',Link], ['headings',Heading], ['images',ImageOff], ['motion',Pause], ['cursor',MousePointer2], ['saturation',Droplet], ['hints',MessageCircle], ['mute',VolumeX],
] as const
function Human({size=30}:{size?:number}){return <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" fill="none"><circle cx="16" cy="6" r="3" fill="currentColor"/><path d="M5 12 Q16 15 27 12 M16 13 V20 M16 19 L10 28 M16 19 L22 28" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
function useLauncherSlot(){const [slot,setSlot]=useState<HTMLElement|null>(null);useEffect(()=>{const update=()=>{const authSlot=window.innerWidth<=850?document.querySelector<HTMLElement>('[data-if-auth-a11y-slot]'):null;const node=authSlot??document.querySelector<HTMLElement>('[data-if-a11y-slot]');const rect=node?.getBoundingClientRect();const sidebar=node?.closest('[data-collapsible]');const next=(!!authSlot||window.innerWidth>=768)&&node&&rect&&rect.width>0&&rect.right>0&&sidebar?.getAttribute('data-collapsible')!=='offcanvas'?node:null;setSlot(old=>old===next?old:next)};const obs=new MutationObserver(update);obs.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-collapsible','data-state','hidden']});window.addEventListener('resize',update);update();return()=>{obs.disconnect();window.removeEventListener('resize',update)}},[]);return slot}
function Magnifier({level,alt}:{level:number;alt:boolean}){const ref=useRef<HTMLDivElement>(null);useEffect(()=>{const hide=()=>{if(ref.current)ref.current.hidden=true};const show=(event:Event)=>{const target=event.target instanceof Element?event.target:null;const box=ref.current;if(!target||!box||target.closest('.if-a11y-dialog,.if-a11y-launch')){hide();return}const img=target.closest('img[alt]');const node=target.closest('p,h1,h2,h3,h4,h5,h6,li,td,th,button,a,label,span');const text=alt&&img?img.getAttribute('alt'):level&&node?node.textContent:null;if(!text?.trim()){hide();return}box.textContent=text.trim().slice(0,300);box.hidden=false;const r=target.getBoundingClientRect();const h=box.getBoundingClientRect().height;box.style.top=Math.max(8,Math.min(window.innerHeight-h-8,r.bottom+8))+'px'};const touch=(event:PointerEvent)=>{if(event.pointerType==='touch')show(event)};document.addEventListener('pointerover',show);document.addEventListener('pointerup',touch);document.addEventListener('focusin',show);document.addEventListener('pointerout',hide);document.addEventListener('focusout',hide);document.addEventListener('scroll',hide,true);return()=>{document.removeEventListener('pointerover',show);document.removeEventListener('pointerup',touch);document.removeEventListener('focusin',show);document.removeEventListener('pointerout',hide);document.removeEventListener('focusout',hide);document.removeEventListener('scroll',hide,true)}},[level,alt]);return <div ref={ref} className="if-a11y-magnify" style={{fontSize:level?`${18+level*6}px`:'16px'}} hidden aria-hidden="true"/>}
function useMuted(enabled:boolean){useEffect(()=>{if(!enabled)return;const original=new Map<HTMLMediaElement,boolean>();const apply=()=>{document.querySelectorAll<HTMLMediaElement>('audio,video').forEach(el=>{if(!original.has(el))original.set(el,el.muted);if(!el.muted)el.muted=true})};const obs=new MutationObserver(apply);obs.observe(document.body,{childList:true,subtree:true});document.addEventListener('play',apply,true);document.addEventListener('volumechange',apply,true);apply();return()=>{obs.disconnect();document.removeEventListener('play',apply,true);document.removeEventListener('volumechange',apply,true);original.forEach((muted,el)=>{el.muted=muted})}},[enabled])}
function initial(): Preferences { try { return load(window.localStorage) } catch { return { ...defaults } } }
function ReadOverlay({ mode,level }: {mode:'guide'|'mask';level:number}) {
  const ref=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    let y=window.innerHeight/2
    const set=(next:number)=>{y=Math.max(8,Math.min(window.innerHeight-8,next));ref.current?.style.setProperty('--a11y-y',`${y}px`)}
    const pointer=(event:PointerEvent)=>{if(event.pointerType!=='touch'&&!(event.target instanceof Element&&event.target.closest('.if-a11y-dialog,.if-a11y-launch')))set(event.clientY)}
    const touch=(event:TouchEvent)=>{if(event.touches.length===1&&!(event.target instanceof Element&&event.target.closest('.if-a11y-dialog,.if-a11y-launch')))set(event.touches[0].clientY)}
    const focus=(event:FocusEvent)=>{if(event.target instanceof HTMLElement&&!event.target.closest('.if-a11y-dialog')){const box=event.target.getBoundingClientRect();set(box.top+box.height/2)}}
    const keyboard=(event:KeyboardEvent)=>{if(event.altKey&&!event.ctrlKey&&!event.metaKey&&['ArrowUp','ArrowDown'].includes(event.key)&&!(event.target instanceof Element&&event.target.closest('.if-a11y-dialog'))&&!(event.target instanceof Element&&event.target.closest('input,textarea,select,[contenteditable=true]'))){event.preventDefault();set(y+(event.key==='ArrowDown'?35:-35))}}
    const resize=()=>set(y)
    set(y);window.addEventListener('pointermove',pointer,{passive:true});window.addEventListener('touchstart',touch,{passive:true});window.addEventListener('touchmove',touch,{passive:true});window.addEventListener('focusin',focus);window.addEventListener('keydown',keyboard);window.addEventListener('resize',resize)
    return()=>{window.removeEventListener('pointermove',pointer);window.removeEventListener('touchstart',touch);window.removeEventListener('touchmove',touch);window.removeEventListener('focusin',focus);window.removeEventListener('keydown',keyboard);window.removeEventListener('resize',resize)}
  },[])
  return <div ref={ref} data-level={level} className={`if-a11y-reading if-a11y-reading--${mode}`} aria-hidden="true" />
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
  const {theme,setTheme,resetTheme}=useTheme()
  const [settings,setSettings]=useState<Preferences>(initial),[size,setSize]=useState<'mini'|'normal'|'xl'>(()=>{try{const v=localStorage.getItem('insureflow.accessibility.size');return v==='mini'||v==='xl'?v:'normal'}catch{return 'normal'}}),[opened,setOpened]=useState(false),[speechStatus,setSpeechStatus]=useState(''),[speaking,setSpeaking]=useState(false),[view,setView]=useState<'controls'|'structure'|'statement'>('controls'),[outline,setOutline]=useState<{element:HTMLElement;label:string}[]>([])
  const dialog=useRef<HTMLDialogElement>(null),launch=useRef<HTMLButtonElement>(null),closeButton=useRef<HTMLButtonElement>(null),selection=useRef(''),utterance=useRef<SpeechSynthesisUtterance|null>(null)
  const slot=useLauncherSlot()
  useMuted(Boolean(settings.mute))
  useEffect(()=>{try{localStorage.setItem('insureflow.accessibility.size',size)}catch{/* storage disabled */}},[size])
  const tr=(az:string,en:string,ru:string)=>[az,en,ru][li]
  const rememberSelection=()=>{const selected=window.getSelection();const node=selected?.anchorNode;const element=node instanceof Element?node:node?.parentElement;selection.current=element&&!element.closest('.if-a11y-dialog,.if-a11y-launch')?(selected?.toString().trim().slice(0,3000)??''):''}
  useEffect(()=>{applyPreferences(document.documentElement,settings);try{save(window.localStorage,settings)}catch{/* storage unavailable */}},[settings])
  useEffect(()=>{
    const shortcut=(event:KeyboardEvent)=>{
      if(event.key==='Escape'&&dialog.current?.open){event.preventDefault();dialog.current.close();return}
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
  function show(){if(!dialog.current||dialog.current.open)return;setSpeechStatus('');setView('controls');if(window.matchMedia('(max-width:767px), (max-width:1024px) and (max-height:550px)').matches)dialog.current.showModal();else dialog.current.show();setOpened(true);closeButton.current?.focus()}
  useEffect(()=>{if(!opened)return;const mq=window.matchMedia('(max-width:767px), (max-width:1024px) and (max-height:550px)');const closeOnResize=()=>dialog.current?.close();mq.addEventListener('change',closeOnResize);return()=>mq.removeEventListener('change',closeOnResize)},[opened])
  function structure(){setOutline(Array.from(document.querySelectorAll<HTMLElement>('#root h1,#root h2,#root h3,#root h4,#root main,#root nav')).filter(el=>el.getClientRects().length>0&&!el.closest('.if-a11y-dialog')).map(el=>({element:el,label:(el.getAttribute('aria-label')||(/H[1-4]/.test(el.tagName)?el.textContent:el.tagName)||'').trim().slice(0,160)})).filter(x=>x.label).slice(0,120));setView('structure')}
  function stopSpeech(){if(utterance.current&&'speechSynthesis' in window)window.speechSynthesis.cancel();utterance.current=null;setSpeaking(false);setSpeechStatus('')}
  function reset(){setSettings({...defaults});setSize('normal');setView('controls');resetTheme();stopSpeech()}
  function readSelection(){
    if(speaking){stopSpeech();return}
    if(settings.mute){setSpeechStatus(tr('Səslər söndürülüb.','Sounds are muted.','Звук выключен.'));return}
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
    const v=settings[key];if(!v)return w.off
    if(key==='text')return [100,112.5,125,150,175][v]+'%'
    if(key==='cursor')return v===1?tr('Qara kursor','Black cursor','Чёрный курсор'):tr('Ağ kursor','White cursor','Белый курсор')
    if(key==='alignment')return [w.normal,w.left,w.center,tr('Sağa','Right','Справа')][v]
    if(key==='saturation')return [w.normal,w.low,tr('Yüksək doyma','High saturation','Высокая насыщенность'),w.gray][v]
    return limits[key]===1?w.on:`${v}/${limits[key]}`
  }
  const active=keys.filter(key=>Boolean(settings[key])).length+(theme==='dark'?1:0)
  const launcher=<button ref={launch} type="button" className="if-a11y-launch" data-docked={Boolean(slot)} title={`${w.title} (Alt+Shift+A)`} aria-label={w.title} aria-haspopup="dialog" aria-controls="if-a11y-dialog" aria-expanded={opened} onPointerDown={rememberSelection} onClick={()=>{if(dialog.current?.open){dialog.current.close();return}if(!selection.current)rememberSelection();show()}}><Human/>{active>0&&<span className="if-a11y-launch-check"><Check size={12} aria-hidden="true"/></span>}</button>
  return <>{createPortal(launcher,slot??document.body)}{createPortal(<>
    <dialog ref={dialog} id="if-a11y-dialog" className="if-a11y-dialog" data-size={size} aria-labelledby="if-a11y-title" aria-describedby="if-a11y-subtitle" onClose={()=>{setOpened(false);selection.current='';stopSpeech();launch.current?.focus()}} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();dialog.current?.close()}}}>
      <div className="if-a11y-sheet">
        <header className="if-a11y-head"><div className="if-a11y-brand"><span className="if-a11y-brand-icon"><Human size={25}/></span><div><h2 id="if-a11y-title">{w.title}</h2><p id="if-a11y-subtitle">{w.subtitle}</p></div></div><button type="button" className="if-a11y-icon-button" onClick={reset} aria-label={w.reset} title={w.reset}><RotateCcw size={20}/></button><button ref={closeButton} type="button" className="if-a11y-icon-button" onClick={()=>dialog.current?.close()} aria-label={w.close} title={w.close}><X size={23}/></button></header>
        <div className="if-a11y-toolbar"><span aria-live="polite">{active} {w.active}</span><div className="if-a11y-sizes" role="group" aria-label={tr('Menyu ölçüsü','Menu size','Размер меню')}>{(['mini','normal','xl'] as const).map(v=><button key={v} type="button" className="if-a11y-size" aria-pressed={size===v} onClick={()=>setSize(v)}>{v==='mini'?'Mini':v==='normal'?'Normal':'XL'}</button>)}</div></div>
        <div className="if-a11y-body">
        {view==='controls'?<><label className="if-a11y-profiles">{tr('Müyəssərlik profilləri','Accessibility profiles','Профили доступности')}<select value="" onChange={e=>{const v=e.target.value;if(v==='vision')setSettings({...defaults,text:2,contrast:1,links:1});if(v==='reading')setSettings({...defaults,readable:1,spacing:1,line:1});if(v==='focus')setSettings({...defaults,motion:1,guide:1});}}><option value="" disabled>{tr('Profil seçin','Select profile','Выберите профиль')}</option><option value="vision">{tr('Görmə','Vision','Зрение')}</option><option value="reading">{tr('Oxuma','Reading','Чтение')}</option><option value="focus">{tr('Diqqət','Focus','Внимание')}</option></select></label><div className="if-a11y-grid"><button type="button" className="if-a11y-tile" aria-pressed={theme==='dark'} onClick={()=>setTheme(theme==='dark'?'light':'dark')}><Moon size={29} aria-hidden="true"/><strong>{labels.theme[li]}</strong>{theme==='dark'&&<Check className="if-a11y-tick" size={16} aria-hidden="true"/>}</button>
          {controls.map(([key,Icon])=><button type="button" key={key} className="if-a11y-tile" aria-pressed={Boolean(settings[key])} aria-label={`${labels[key][li]}: ${stateLabel(key)}`} onClick={()=>{setSettings(prev=>toggle(prev,key));if(key==='mute'&&!settings.mute)stopSpeech()}}><Icon size={29} strokeWidth={1.8} aria-hidden="true"/><strong>{labels[key][li]}</strong>{settings[key]>0&&<Check className="if-a11y-tick" size={16} aria-hidden="true"/>}{limits[key]>1&&<span className="if-a11y-levels" aria-hidden="true">{Array.from({length:limits[key]},(_,i)=><i key={i} data-active={i<settings[key]}/>)}</span>}{settings[key]>0&&<small>{stateLabel(key)}</small>}</button>)}
          <button type="button" className="if-a11y-tile" onClick={structure}><List size={29} aria-hidden="true"/><strong>{tr('Səhifə strukturu','Page structure','Структура страницы')}</strong></button>
          </div><button type="button" className="if-a11y-speech" aria-pressed={speaking} onClick={readSelection}><Volume2 size={18} aria-hidden="true"/>{speaking?w.stop:labels.speech[li]}</button>
          <p className="if-a11y-help">{w.help}</p><p className="if-a11y-help">{w.voice}</p><p className="if-a11y-status" role="status">{speechStatus}</p>
        </>:<><button type="button" className="if-a11y-size" onClick={()=>setView('controls')}>{tr('Geri','Back','Назад')}</button>{view==='structure'?<ul className="if-a11y-outline">{outline.map(({element,label},i)=><li key={i}><button type="button" onClick={()=>{dialog.current?.close();requestAnimationFrame(()=>{if(!element.isConnected)return;element.scrollIntoView({block:'center'});if(!element.hasAttribute('tabindex')){element.setAttribute('tabindex','-1');element.addEventListener('blur',()=>element.removeAttribute('tabindex'),{once:true})}element.focus({preventScroll:true})})}}>{element.tagName} · {label}</button></li>)}</ul>:<p className="if-a11y-help">{tr('InsureFlow müyəssərlik parametrləri, klaviatura naviqasiyası və üç dilli interfeys təqdim edir. Bütün səhifələr üzrə tam WCAG uyğunluğu hələ təsdiqlənməyib. Kursor yalnız siçan olan cihazlarda işləyir; mətn böyüdücü mətn elementlərini göstərir.','InsureFlow provides accessibility preferences, keyboard navigation and a trilingual interface. Full WCAG conformance has not been verified. Cursor settings require a pointing device; the magnifier enlarges text elements.','InsureFlow предоставляет настройки доступности, клавиатурную навигацию и три языка. Полное соответствие WCAG не подтверждено. Курсор требует мыши; лупа увеличивает текст.')}</p>}</>}
        </div><footer className="if-a11y-footer"><button type="button" className="if-a11y-reset" onClick={reset}><RotateCcw size={17} aria-hidden="true"/>{w.reset}</button><button type="button" className="if-a11y-statement" onClick={()=>setView(view==='statement'?'controls':'statement')}>{tr('Əlçatanlıq bəyanatı','Accessibility statement','Заявление о доступности')}</button><small>{w.saved} · Alt+Shift+A</small><span>{w.brand}</span></footer>
      </div>
    </dialog>
    {Boolean(settings.warm)&&<div className="if-a11y-warm" data-level={settings.warm} aria-hidden="true"/>}
    {Boolean(settings.guide||settings.mask)&&<ReadOverlay mode={settings.mask?'mask':'guide'} level={settings.mask||settings.guide}/>}
    {Boolean(settings.magnify||settings.alt)&&<Magnifier level={settings.magnify} alt={Boolean(settings.alt)}/>}
    {Boolean(settings.hints)&&<ControlHints/>}
  </>,document.body)}</>
}
