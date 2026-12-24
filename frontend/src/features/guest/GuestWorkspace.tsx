import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useRouterState } from '@tanstack/react-router'
import { Bot, X, ChevronDown, Sparkles, Calculator, ShieldCheck, Info, ArrowRight } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { useTheme } from '@/context/theme-provider'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { PageShell } from '@/features/insurance/PageShell'
import { Heading, Panel, Field } from '@/features/insurance/ui'
import { CookieSettingsButton } from '@/features/privacy/CookieConsent'
import { Button } from '@/components/ui/button'
import { normalizeGuestPath } from './guest-policy'
import { GuestPreviewProvider, useGuestPreview } from './GuestPreviewProvider'
import type { GuestAuth } from './GuestAccountMenu'
import './guest-workspace.css'
import '@/features/copilot/copilot-v128.css'
import { WorkspaceSkeleton } from '@/features/insurance/FrontendStates'

// Keep the original shared page components, but fetch their code only on the relevant route.
const InsuranceOverview = lazy(() => import('@/features/insurance/InsuranceOverview'))
const loadOperations = () => import('@/features/insurance/Operations')
const Customers = lazy(() => loadOperations().then(m => ({ default: m.Customers })))
const Claims = lazy(() => loadOperations().then(m => ({ default: m.Claims })))
const Payments = lazy(() => loadOperations().then(m => ({ default: m.Payments })))
const InsuranceWorkspace = lazy(() => loadOperations().then(m => ({ default: m.InsuranceWorkspace })))
const IntegrationCenter = lazy(() => loadOperations().then(m => ({ default: m.IntegrationCenter })))
const AboutContent = lazy(() => import('@/features/insurance/AboutContent').then(m => ({ default: m.AboutContent })))

function PageLoading(){return <WorkspaceSkeleton page/>}

function GuestSettings(){
 const {t,language,setLanguage}=useLocale();const {theme,setTheme}=useTheme();const guest=useGuestPreview()
 const w=(en:string,az:string,ru:string)=>language==='az'?az:language==='ru'?ru:en
 return <><Heading title="Settings" description="Personalize your local workspace."/>
 <Panel title="Appearance" description="Your theme preference is saved in this browser."><Field label="Color theme"><select value={theme} onChange={e=>{if(e.target.value==='light'||e.target.value==='dark')setTheme(e.target.value)}}><option value="light">{t('Light')}</option><option value="dark">{t('Dark')}</option></select></Field></Panel>
 <Panel title="Language" description="Your language preference is saved in this browser."><Field label="Language preference"><select value={language} onChange={e=>{const v=e.target.value;if(v==='az'||v==='en'||v==='ru')setLanguage(v)}}><option value="az">Azərbaycan dili</option><option value="en">English</option><option value="ru">Русский</option></select></Field></Panel>
 <Panel title={w('Account & Security','Hesab və təhlükəsizlik','Аккаунт и безопасность')}><p className="if-muted mb-3">{w('Sign in to manage your account and security.','Hesab və təhlükəsizlik parametrlərini idarə etmək üçün daxil olun.','Войдите, чтобы управлять аккаунтом и безопасностью.')}</p><Button onClick={()=>guest?.requestAuth()}>{w('Sign in','Daxil ol','Войти')}</Button></Panel>
 <Panel title={w('Privacy & cookies','Məxfilik və kukilər','Конфиденциальность и cookie')}><p className="if-muted mb-3">{w('Change your browser storage choices at any time.','Brauzer yaddaşı seçimlərini istənilən vaxt dəyiş.','Изменяйте настройки хранения данных в любое время.')}</p><CookieSettingsButton className="if-ex-secondary"/></Panel>
 <Panel title="About this workspace"><p className="if-muted">{t('InsureFlow provides a unified workspace for managing insurance operations, customer records, policies, claims and integrated services in a simulated environment.')}</p></Panel></>
}
// Reuse the production widget shell and mobile positioning, without mounting private Copilot.
function GuestAssistant({onAuth}:{onAuth:GuestAuth}){
 const {language,t}=useLocale();const w=(en:string,az:string,ru:string)=>language==='az'?az:language==='ru'?ru:en
 const [open,setOpen]=useState(false);const launch=useRef<HTMLButtonElement>(null);const closeButton=useRef<HTMLButtonElement>(null)
 const close=()=>{setOpen(false);requestAnimationFrame(()=>launch.current?.focus())}
 useEffect(()=>{if(open)closeButton.current?.focus()},[open])
 return createPortal(<div className="if-floating-copilot if-guest-assistant" data-open={open}>
 {open&&<section className="if-floating-panel if-guest-assistant-panel if-v128-public" id="if-guest-assistant-panel" aria-label={w('InsureFlow AI Copilot','InsureFlow AI Copilot','InsureFlow AI Copilot')} onKeyDown={e=>{if(e.key==='Escape')close()}}><header className="if-v128-public-head"><span className="if-v128-public-avatar"><Bot size={24}/></span><div><strong>InsureFlow AI Copilot</strong><small>{w('Insurance assistant','Sığorta üzrə köməkçi','Помощник по страхованию')}</small></div><button type="button" ref={closeButton} onClick={close} aria-label={w('Close','Bağla','Закрыть')}><X size={21}/></button></header><div className="if-v128-public-body"><span className="if-v128-public-welcome"><Sparkles size={26}/></span><h2>{w('How can I help you?','Sizə necə kömək edə bilərəm?','Чем могу помочь?')}</h2><p>{w('Explore insurance products and estimate a premium. Sign in for AI conversations.','Sığorta məhsulları ilə tanış olun və sığorta haqqını hesablayın. AI söhbəti üçün daxil olun.','Изучите страховые продукты и рассчитайте премию. Для общения с ИИ войдите в аккаунт.')}</p><div className="if-v128-public-links"><Link to="/calculator" onClick={close}><Calculator size={20}/><span>{t('Calculator')}</span><ArrowRight size={16}/></Link><Link to="/policies" onClick={close}><ShieldCheck size={20}/><span>{w('Insurance products','Sığorta məhsulları','Страховые продукты')}</span><ArrowRight size={16}/></Link><Link to="/about" onClick={close}><Info size={20}/><span>{t('About us')}</span><ArrowRight size={16}/></Link></div><Button onClick={()=>{close();onAuth('login')}}>{w('Sign in to chat','Söhbət üçün daxil ol','Войти для общения')}</Button></div></section>}
 <button ref={launch} type="button" className="if-floating-launch" aria-label={w('AI assistant','AI köməkçi','ИИ-помощник')} aria-expanded={open} aria-controls={open?'if-guest-assistant-panel':undefined} onClick={()=>open?close():setOpen(true)}>{open?<ChevronDown size={29}/>:<Bot size={30} strokeWidth={1.7}/>}</button></div>,document.body)
}

function GuestPage(){
 const raw=useRouterState({select:(s:{location:{pathname:string}})=>s.location.pathname});const path=normalizeGuestPath(raw)
 switch(path){
  case '/':case '/reports':return <InsuranceOverview/>
  case '/customers':return <Customers/>
  case '/claims':return <Claims/>
  case '/payments':case '/finance':return <Payments/>
  case '/integrations':case '/bitrix24':return <IntegrationCenter/>
  case '/policies':case '/calculator':case '/applications':case '/properties':return <InsuranceWorkspace key={path} tab={path}/>
  case '/emlax':return <InsuranceWorkspace tab="/properties"/>
  case '/about':return <AboutContent/>
  case '/settings':return <GuestSettings/>
  default:return null // fail closed, never mount the private route Outlet
 }
}
function GuestShell({onAuth}:{onAuth:GuestAuth}){
 const guest=useGuestPreview()
 return <AuthenticatedLayout guestAssistant={<GuestAssistant onAuth={onAuth}/>}><PageShell guestAuth={onAuth} guestAction={guest?.requestAuth}><Suspense fallback={<PageLoading/>}><GuestPage/></Suspense></PageShell></AuthenticatedLayout>
}
export function GuestWorkspace({onAuth}:{onAuth:GuestAuth}){
 return <GuestPreviewProvider onAuth={onAuth}><GuestShell onAuth={onAuth}/></GuestPreviewProvider>
}
