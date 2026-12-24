import { createContext, useContext, useCallback, useRef, useState, type ReactNode } from 'react'
import { UserRound, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useLocale } from '@/i18n/locale'
import type { GuestAuth } from './GuestAccountMenu'

type GuestPreview = { requestAuth: () => void }
const PreviewContext = createContext<GuestPreview|null>(null)
export function useGuestPreview(){return useContext(PreviewContext)}
export function GuestPreviewProvider({children,onAuth}:{children:ReactNode;onAuth:GuestAuth}){
 const {language}=useLocale();const w=(en:string,az:string,ru:string)=>language==='az'?az:language==='ru'?ru:en
 const [open,setOpen]=useState(false)
 const trigger=useRef<HTMLElement|null>(null),leaving=useRef(false)
 const requestAuth=useCallback(()=>{trigger.current=document.activeElement instanceof HTMLElement?document.activeElement:null;leaving.current=false;setOpen(true)},[])
 const proceed=(mode:'login'|'register')=>{leaving.current=true;setOpen(false);onAuth(mode)}
 return <PreviewContext.Provider value={{requestAuth}}>{children}
  <Dialog open={open} onOpenChange={setOpen}>
   <DialogContent className="if-guest-auth-dialog" showCloseButton={false} onCloseAutoFocus={(e:Event)=>{e.preventDefault();if(!leaving.current)trigger.current?.focus()}}>
    <div className="if-guest-auth-icon" aria-hidden="true"><UserRound size={30}/></div>
    <DialogTitle className="text-xl text-center">{w('Continue with your account','Hesabınızla davam edin','Продолжите с аккаунтом')}</DialogTitle>
    <DialogDescription className="text-center">{w('Sign in or create an account to perform this action in your own workspace. You can continue exploring without an account.','Bu əməliyyatı şəxsi iş məkanınızda etmək üçün daxil olun və ya hesab yaradın. Hesabsız baxışa davam edə bilərsiniz.','Войдите или создайте аккаунт, чтобы выполнить действие в своём пространстве. Можно продолжить просмотр без аккаунта.')}</DialogDescription>
    <Button className="w-full" onClick={()=>proceed('login')}>{w('Sign in','Daxil ol','Войти')}<ArrowRight size={17}/></Button>
    <Button className="w-full" variant="outline" onClick={()=>proceed('register')}>{w('Create account','Hesab yarat','Создать аккаунт')}</Button>
    <Button className="w-full" variant="ghost" onClick={()=>setOpen(false)}>{w('Continue browsing','Baxmağa davam et','Продолжить просмотр')}</Button>
   </DialogContent>
  </Dialog>
 </PreviewContext.Provider>
}
// Inline disclosure only where the UI presents synthetic records.
export function SampleDataLabel(){
 const guest=useGuestPreview();const {language}=useLocale()
 if(!guest)return null
 return <span className="if-sample-data-label">{language==='az'?'Nümunəvi məlumatlar':language==='ru'?'Пример данных':'Sample data'}</span>
}
