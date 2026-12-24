import { UserRound, ChevronDown, LogIn, UserPlus, Sun, Moon, Check } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { useTheme } from '@/context/theme-provider'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu'
export type GuestAuth = (mode:'login'|'register')=>void
export function GuestAccountMenu({onAuth}:{onAuth:GuestAuth}) {
 const {language,setLanguage,t}=useLocale();const {theme,setTheme}=useTheme()
 const w=(en:string,az:string,ru:string)=>language==='az'?az:language==='ru'?ru:en
 const signIn=w('Sign in','Daxil ol','Войти'),create=w('Create account','Hesab yarat','Создать аккаунт')
 return <DropdownMenu modal={false}>
  <DropdownMenuTrigger asChild><button type="button" className="if-profile-trigger if-guest-account" aria-label={w('Account: sign in or create account','Hesab: daxil ol və ya hesab yarat','Аккаунт: войти или создать аккаунт')}><span className="if-profile-avatar"><UserRound size={21} aria-hidden="true"/></span><span className="if-profile-trigger-meta"><strong>{signIn}</strong><span className="if-profile-trigger-provider">{create}</span></span><ChevronDown size={15} className="if-profile-chevron" aria-hidden="true"/></button></DropdownMenuTrigger>
  <DropdownMenuContent align="end" sideOffset={10} className="if-profile-dropdown">
   <DropdownMenuItem onSelect={()=>onAuth('login')}><LogIn size={18}/>{signIn}</DropdownMenuItem>
   <DropdownMenuItem onSelect={()=>onAuth('register')}><UserPlus size={18}/>{create}</DropdownMenuItem>
   <DropdownMenuSeparator/><DropdownMenuLabel>{t('Language')}</DropdownMenuLabel>
   {([{code:'az',name:'Azərbaycan dili'},{code:'en',name:'English'},{code:'ru',name:'Русский'}] as const).map(x=><DropdownMenuItem key={x.code} onSelect={()=>setLanguage(x.code)}>{x.name}{language===x.code&&<Check size={16} className="ms-auto"/>}</DropdownMenuItem>)}
   <DropdownMenuSeparator/><DropdownMenuLabel>{w('Appearance','Görünüş','Оформление')}</DropdownMenuLabel>
   <DropdownMenuItem onSelect={()=>setTheme('light')}><Sun size={17}/>{t('Light')}{theme==='light'&&<Check size={16} className="ms-auto"/>}</DropdownMenuItem>
   <DropdownMenuItem onSelect={()=>setTheme('dark')}><Moon size={17}/>{t('Dark')}{theme==='dark'&&<Check size={16} className="ms-auto"/>}</DropdownMenuItem>
  </DropdownMenuContent>
 </DropdownMenu>
}
