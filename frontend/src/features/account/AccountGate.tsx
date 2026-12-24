import { useRouterState, useNavigate } from '@tanstack/react-router'
import { gateView, saveGuestReturn, consumeGuestReturn, clearGuestReturn } from '@/features/guest/guest-policy'
import { CookieSettingsButton } from '@/features/privacy/CookieConsent'
import { PhotoBanner } from '@/features/insurance/PhotoBanner'
import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'

import { useQueryClient } from '@tanstack/react-query'
import type { Session, SupabaseClient } from '@supabase/supabase-js'
import {
  ChevronDown,
  LogOut,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  Mail,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react'
import { getAccountClient, getTurnstileSiteKey, createRecoveryClient, subscribeSessionExpired, workspaceSessionBlocked } from './account-client'
import { TurnstileChallenge } from './TurnstileChallenge' // if-turnstile-v1
import { useLocale, LanguageSwitcher } from '@/i18n/locale'
import { ThemeSwitch } from '@/components/theme-switch'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { RESEND_SECONDS, OTP_ATTEMPT_LIMIT, validOtp, validPassword, isDuplicateSignup, isOtpError, verifyEmailCode, updateRecoveredPassword } from './otp-policy'
import './account.css'
import './auth-v121.css'
import './auth-v122.css'
// Defer the shared workspace until the existing session gate permits it.
const GuestWorkspace = lazy(() => import('@/features/guest/GuestWorkspace').then(m => ({ default: m.GuestWorkspace })))
type Mode = 'login' | 'register' | 'forgot' | 'reset'
const AccountContext = createContext<{client: SupabaseClient | null; session: Session | null; startRecovery?: () => Promise<void>}>({client:null,session:null})
// if-auth-polish-v2
const words = {
  sessionEnded: ['Sessiyan başa çatdı. Təhlükəsizlik üçün yenidən daxil ol.', 'Your session has ended. Please sign in again for your security.', 'Ваш сеанс завершён. В целях безопасности войдите снова.'],
  codeTitle:["Email ünvanını təsdiqlə", "Verify your email", "Подтвердите почту"],
  codeLabel:["Təsdiq kodu", "Verification code", "Код подтверждения"],
  codeHint:["Uyğun hesab varsa, emailə kod göndərilib. Ən son kodu daxil et.", "If eligible, a code was sent to your email. Enter the latest code.", "Если возможно, код отправлен на почту. Введите последний код."],
  signupCodeHint:["Qeydiyyat mümkündürsə, emailə kod göndərilib. Artıq hesabın varsa, daxil ol və ya parolu bərpa et.", "If eligible, a code was sent. If you already have an account, sign in or reset your password.", "Если регистрация возможна, код отправлен. Если аккаунт уже есть, войдите или восстановите пароль."],
  verifyCode:["Kodu təsdiqlə", "Verify code", "Подтвердить код"],
  sendCode:["Kod göndər", "Send code", "Отправить код"],
  resendCode:["Yeni kod göndər", "Resend code", "Отправить новый код"],
  codeInvalid:["Kod yanlışdır və ya müddəti bitib. Ən son kodu yoxla və ya yenisini istə.", "Invalid or expired code. Check the latest code or request a new one.", "Код неверен или истёк. Проверьте последний код или запросите новый."],
  codeFormat:["6–10 rəqəmdən ibarət kodu daxil et.", "Enter the 6–10 digit code.", "Введите код из 6–10 цифр."],
  attempts:["Yeni kod tələb et.", "Request a new code to continue.", "Запросите новый код."],
  back:["Girişə qayıt", "Back to sign in", "Вернуться ко входу"],
  resetSuccess:["Parol yeniləndi. Yeni parolla daxil ol.", "Password updated. Sign in with your new password.", "Пароль обновлён. Войдите с новым паролем."],
  finish:["Sessiyaları bağla", "Finish and sign out", "Завершить и выйти"],
  resetFinishError:["Parol yeniləndi, amma sessiyaları bağlamaq alınmadı. Yenidən cəhd et.", "Password changed, but sign-out could not finish. Retry.", "Пароль изменён, но не удалось завершить сеансы. Повторите попытку."],
  legal:["Davam etməklə istifadə şərtləri və məxfilik siyasəti ilə tanış olduğunu təsdiq edirsən.", "By continuing, you acknowledge the Terms of Service and Privacy Policy.", "Продолжая, вы подтверждаете ознакомление с условиями и политикой конфиденциальности."],

  captchaExpired:['Təhlükəsizlik yoxlamasının müddəti bitib. Yeni yoxlamanı tamamla.','The security check expired. Complete the new verification.','Срок проверки истёк. Пройдите новую проверку.'],
  captchaRejected:['Təhlükəsizlik yoxlaması qəbul edilmədi. Yeni yoxlama ilə yenidən cəhd et.','Security verification was rejected. Retry with a new verification.','Проверка безопасности отклонена. Пройдите новую проверку.'],
  signupDisabled:['Hazırda qeydiyyat əlçatan deyil.','Sign-up is currently unavailable.','Регистрация сейчас недоступна.'],
  recoverExisting:['Google ilə hesabın varsa, daxil ol və ya email vasitəsilə parol təyin et.','Already used Google? Sign in with Google or set a password through email.','Уже входили через Google? Войдите через Google или установите пароль через почту.'],
  recoverAction:['Parol təyin et və ya bərpa et','Set or reset password','Установить или восстановить пароль'],
  signupNeutral:['Əgər qeydiyyat mümkündürsə, təsdiq məktubu göndəriləcək. Hesabın artıq varsa, Google ilə daxil ol və ya parolu bərpa et.','If eligible, a confirmation email will be sent. If you already have an account, sign in with Google or reset your password.','Если регистрация возможна, будет отправлено письмо. Если аккаунт уже существует, войдите через Google или восстановите пароль.'],
  reauth:['Yeni parol üçün təkrar təsdiq tələb olunur. Yeni kod istə.','Password change requires verification again. Request a new code.','Для смены пароля нужна повторная проверка. Запросите новый код.'],
  resendVerify:['Məktubu göndər','Send email','Отправить письмо'],
  resendCheck:['Məktubu yenidən göndərmək üçün təhlükəsizlik yoxlamasını tamamla.','Complete the security check to resend the email.','Пройдите проверку безопасности для повторной отправки письма.'],
  captcha:['Təhlükəsizlik yoxlamasını yenidən tamamla.','Complete the security verification again.','Повторите проверку безопасности.'],
  login:['Daxil ol','Sign in','Войти'], register:['Hesab yarat','Create account','Создать аккаунт'], forgot:['Parolu unutmusunuz?','Forgot password?','Забыли пароль?'], reset:['Yeni parol','New password','Новый пароль'], email:['Email ünvanı','Email address','Электронная почта'], password:['Parol','Password','Пароль'], confirm:['Parolu təsdiqlə','Confirm password','Подтвердите пароль'], mismatch:['Parollar eyni deyil.','Passwords do not match.','Пароли не совпадают.'], sent:['Email qutunu yoxla','Check your email','Проверьте почту'], failure:['Əməliyyat alınmadı. Məlumatları yoxla və yenidən cəhd et.','Unable to complete this action. Check your details and retry.','Не удалось выполнить действие. Проверьте данные и повторите.'], waiting:['Yüklənir…','Loading…','Загрузка…'], retry:['Yenidən cəhd et','Retry','Повторить'], logout:['Çıxış','Sign out','Выйти'], subtitle:['Şəxsi sığorta məkanın','Your personal insurance workspace','Ваше личное пространство'], note:['Yalnız uydurma sığorta məlumatlarından istifadə et.','Use fictional insurance records only.','Используйте только вымышленные страховые данные.'], save:['Parolu yenilə','Update password','Обновить пароль'], send:['Bərpa linki göndər','Send reset link','Отправить ссылку'], profile:['Hesab','Account','Аккаунт'], name:['Ad və soyad','Full name','Имя и фамилия'],
  google:['Google ilə davam et','Continue with Google','Продолжить с Google'], googleHint:['Google ilə hesab yaratmaq və daxil olmaq üçün InsureFlow təsdiq məktubu lazım deyil.','Create an account or sign in with Google without an InsureFlow confirmation email.','Для регистрации или входа через Google письмо от InsureFlow не требуется.'], orEmail:['və ya','or','или'], oauthError:['Google ilə giriş tamamlanmadı. Yenidən cəhd et.','Google sign-in could not be completed. Please try again.','Не удалось войти через Google. Попробуйте снова.'],
  hero:['Sığortanın rəqəmsal gələcəyi.','A digital future for insurance.','Цифровое будущее страхования.'], heroText:['Müştərilər, sığorta müqavilələri və müraciətlər — bir iş məkanında.','Customers, policies and applications in one workspace.','Клиенты, полисы и заявки в едином пространстве.'], badge:['RƏQƏMSAL SIĞORTA PLATFORMASI','DIGITAL INSURANCE PLATFORM','ЦИФРОВАЯ СТРАХОВАЯ ПЛАТФОРМА'], private:['Şəxsi iş məkanı','Personal workspace','Личное пространство'], cloud:['Buludda saxlanma','Cloud persistence','Хранение в облаке'], welcome:['Yenidən xoş gördük','Welcome back','С возвращением'], start:['İş məkanını yarat','Create your workspace','Создайте своё пространство'], forgotTitle:['Parolu bərpa et','Reset your password','Восстановление пароля'], resetTitle:['Yeni parol təyin et','Set a new password','Установите новый пароль'], loginText:['Davam etmək üçün hesabına daxil ol.','Sign in to continue to your workspace.','Войдите, чтобы продолжить.'], registerText:['Şəxsi hesabını yarat və funksiyalarını sına.','Create an account and explore the features.','Создайте аккаунт и изучите возможности платформы.'], forgotText:['Email ünvanını daxil et. Uyğun hesab varsa, təsdiq kodu göndəriləcək.','Enter your email. If eligible, a verification code will be sent.','Введите почту. Если возможно, будет отправлен код.'], resetText:['Minimum 12 simvoldan ibarət yeni parol seç.','Choose a new password with at least 12 characters.','Выберите новый пароль от 12 символов.'], show:['Parolu göstər','Show password','Показать пароль'], hide:['Parolu gizlət','Hide password','Скрыть пароль'], min:['Minimum 12 simvol.','At least 12 characters.','Не менее 12 символов.'], noAccount:['Hesabın yoxdur?','New to InsureFlow?','Нет аккаунта?'], haveAccount:['Artıq hesabın var?','Already have an account?','Уже есть аккаунт?'], signupPending:['Təsdiq məktubu gələndə linki aç. Artıq hesabın varsa, daxil ola bilərsən.','When the confirmation email arrives, open its link. If you already have an account, you can sign in.','Когда придёт письмо с подтверждением, откройте ссылку. Если аккаунт уже есть, войдите.'], resetPending:['Əgər uyğun hesab varsa, bərpa məktubu göndəriləcək. Spam qovluğunu da yoxla.','If an eligible account exists, a recovery email will be sent. Check your spam folder too.','Если подходящий аккаунт существует, будет отправлено письмо. Проверьте папку спама.'], spam:['Məktub gəlməyibsə, Spam qovluğunu yoxla.','No email? Check your spam folder.','Нет письма? Проверьте спам.'], resend:['Təsdiq məktubunu yenidən göndər','Resend confirmation email','Отправить подтверждение повторно'], resendDone:['Sorğu qəbul edildi. Email qutunu yoxla.','Request accepted. Check your inbox.','Запрос принят. Проверьте почту.'], editEmail:['Email ünvanını dəyiş','Change email address','Изменить адрес почты'], invalid:['Email və ya parol düzgün deyil.','Email or password is incorrect.','Неверная почта или пароль.'], unconfirmed:['Email təsdiqlənməyib. Təsdiq kodunu daxil et və ya yeni kod istə.','Email is not confirmed. Enter the confirmation code or request a new one.','Почта не подтверждена. Введите код подтверждения или запросите новый.'], limit:['Çox sayda sorğu göndərilib. Bir qədər sonra yenidən cəhd et.','Too many requests. Try again shortly.','Слишком много запросов. Попробуйте позже.'], mailError:['Email göndərilməsi alınmadı. Bir qədər sonra yenidən cəhd et.','Email delivery failed. Try again later.','Не удалось отправить письмо. Попробуйте позже.'], weak:['Parol tələblərə uyğun deyil. Daha güclü parol seç.','Password does not meet the requirements. Choose a stronger password.','Пароль не соответствует требованиям. Выберите более надёжный.'], existing:['Daxil ol və ya parol bərpasını yoxla.','Try signing in or resetting your password.','Попробуйте войти или восстановить пароль.'], loginDone:['Hesabına daxil oldun.','Signed in successfully.','Вход выполнен.'], resetDone:['Parol yeniləndi.','Password updated.','Пароль обновлён.'], badLink:['Email linki etibarsızdır və ya müddəti bitib. Yeni link istə.','Email link is invalid or expired. Request a new link.','Ссылка недействительна или истекла. Запросите новую.']
} as const
type Word = keyof typeof words
function useWords(){const {language}=useLocale();return (key:Word)=>words[key][language==='az'?0:language==='en'?1:2]}
function errorKey(error:unknown):Word { const e=error as {code?:string;status?:number;message?:string}|null;const code=e?.code??'';if(isOtpError(code))return 'codeInvalid';if(code==='captcha_failed')return 'captchaRejected';if(code==='captcha_required')return 'captchaExpired';if(code==='signup_disabled'||code==='email_provider_disabled')return 'signupDisabled';if(code==='reauthentication_needed'||code==='reauthentication_not_valid')return 'reauth';if(code==='session_not_found'||code==='session_expired')return 'badLink';if(e?.status===429||code.includes('rate_limit'))return 'limit';if(code==='invalid_credentials')return 'invalid';if(code==='email_not_confirmed')return 'unconfirmed';if(code==='weak_password')return 'weak';if(code==='user_already_exists'||code==='email_exists')return 'existing';if(code.includes('email')&&(/send|smtp|delivery|not_authorized/.test(code)||/send|smtp/i.test(e?.message??'')))return 'mailError';return 'failure' }
function Brand(){return <div className="if-auth-brand"><img src="/pwa/icon-192.png?v=shield-flow-20261207" alt="" width="56" height="56"/><span className="if-auth-wordmark">Insure<span className="if-brand-flow">Flow</span></span></div>}
function AccountLayout({children}:{children:ReactNode}) {
  const t=useWords()
  const {language}=useLocale()
  const controls=<div className="if-auth-controls"><LanguageSwitcher/><ThemeSwitch/></div>
  return <div className="if-account-screen if-auth-v122">
    <header className="if-auth-mobile-top"><Brand/>{controls}</header>
    <aside className="if-auth-hero if-auth-photo-hero"><PhotoBanner variant="login"/><div className="if-auth-photo-brand"><Brand/></div></aside>
    <section className="if-auth-main">
      <header><Brand/>{controls}</header>
      <main className="if-account-card">{children}</main>
      <footer className="if-auth-legal-footer"><div className="if-auth-a11y-slot" data-if-auth-a11y-slot=""/><div>{t('note')} <span> · </span><a href="/privacy.html" target="_blank" rel="noopener noreferrer" style={{textDecoration:'underline'}}>Privacy Policy</a><span> · </span><a href="/terms.html" target="_blank" rel="noopener noreferrer" style={{textDecoration:'underline'}}>Terms of Service</a><span> · </span><CookieSettingsButton/><span> · </span><a href="/" onClick={()=>{try{clearGuestReturn(window.sessionStorage)}catch{/* storage disabled */}}}>{language==='az'?'Sayta qayıt':language==='ru'?'На сайт':'Back to website'}</a></div></footer>
    </section>
  </div>
}
function AccountForm({client,mode,setMode,onReset,initialError,recoveryUserId,initialEmail}:{client:SupabaseClient;mode:Mode;setMode:(m:Mode)=>void;onReset:()=>void;initialError?:Word;recoveryUserId:string|null;initialEmail:string}) {
  const t=useWords();const [email,setEmail]=useState(initialEmail),[name,setName]=useState(''),[password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState<Word|null>(initialError??null),[notice,setNotice]=useState<Word|null>(null),[pending,setPending]=useState<'register'|'forgot'|null>(null),[visible,setVisible]=useState(false),[confirmVisible,setConfirmVisible]=useState(false),[cooldown,setCooldown]=useState(0);const lock=useRef(false)
  const [resendCheckOpen,setResendCheckOpen]=useState(false)
  const [otp,setOtp]=useState(''), [otpAttempts,setOtpAttempts]=useState(0), [recoveryId,setRecoveryId]=useState<string|null>(null), [passwordChanged,setPasswordChanged]=useState(false), [completed,setCompleted]=useState(false)
  const recoveryClient=useRef<SupabaseClient|null>(null)
  const resetMode=mode==='reset'||!!recoveryId
  useEffect(()=>()=>{const c=recoveryClient.current;recoveryClient.current=null;if(c)void c.auth.signOut({scope:'local'}).catch(()=>{})},[])
  function getRecovery(){return recoveryClient.current??(recoveryClient.current=createRecoveryClient())}
  const siteKey=getTurnstileSiteKey()
  const [captchaToken,setCaptchaToken]=useState<string|null>(null),[captchaCycle,setCaptchaCycle]=useState(0)
  const captchaRef=useRef<{value:string;at:number}|null>(null)
  const receiveCaptcha=useCallback((token:string|null)=>{captchaRef.current=token?{value:token,at:Date.now()}:null;setCaptchaToken(token);if(token)setError(e=>e==='captcha'||e==='captchaExpired'||e==='captchaRejected'?null:e)},[])
  function refreshCaptcha(){receiveCaptcha(null);setCaptchaCycle(x=>x+1)}
  function takeCaptcha(){if(!siteKey)return undefined;const token=captchaRef.current;receiveCaptcha(null);if(!token||Date.now()-token.at>=290000)throw {code:'captcha_required'};return token.value}
  const captchaRequired=!!siteKey&&!resetMode
  const captchaBlocked=captchaRequired&&!captchaToken
  const challenge=siteKey?<TurnstileChallenge key={`${mode}:${pending??'form'}:${captchaCycle}`} siteKey={siteKey} onToken={receiveCaptcha} busy={busy}/>:null
  useEffect(()=>{if(cooldown<=0)return;const timer=window.setTimeout(()=>setCooldown(c=>c-1),1000);return ()=>window.clearTimeout(timer)},[cooldown])
  function change(m:Mode){if(lock.current)return;refreshCaptcha();setError(null);setNotice(null);setPending(null);setResendCheckOpen(false);setOtp('');setOtpAttempts(0);setCompleted(false);setPassword('');setConfirm('');setVisible(false);setConfirmVisible(false);setMode(m)}
  async function run(action:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setError(null);setNotice(null);try{await action()}catch(e){setError(errorKey(e))}finally{refreshCaptcha();lock.current=false;setBusy(false)}}
  const redirectTo=window.location.origin+'/'
  // Codes are entered in the initiating app, not opened as cross-origin links.
  const emailRedirectTo=redirectTo
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    if((mode==='register'||resetMode)&&password!==confirm){setError('mismatch');return}
    if((mode==='register'||resetMode)&&!validPassword(password)){setError('weak');return}
    await run(async()=>{
      const address=email.trim();const captchaToken=resetMode?undefined:takeCaptcha()
      if(resetMode){
        const c=recoveryId?getRecovery():client
        const expected=recoveryId??recoveryUserId
        await updateRecoveredPassword(c,expected,password)
        setPassword('');setConfirm('');setVisible(false);setConfirmVisible(false);setPasswordChanged(true)
        await finishReset(c)
      } else if(mode==='login'){
        const {error}=await client.auth.signInWithPassword({email:address,password,options:{captchaToken}});if(error)throw error;toast.success(t('loginDone'))
      } else if(mode==='register'){
        const {data,error}=await client.auth.signUp({email:address,password,options:{emailRedirectTo,data:{full_name:name.trim()},captchaToken}})
        if(error&&!isDuplicateSignup(error.code))throw error
        if(error||!data.session){setPending('register');setCooldown(RESEND_SECONDS)}
      } else {
        const {error}=await getRecovery().auth.resetPasswordForEmail(address,{redirectTo:emailRedirectTo,captchaToken});if(error)throw error
        setPending('forgot');setCooldown(RESEND_SECONDS)
      }
      setPassword('');setConfirm('');setVisible(false);setConfirmVisible(false)
    })
  }
  async function finishReset(c:SupabaseClient){
    const {error}=await c.auth.signOut({scope:'global'})
    if(error){setError('resetFinishError');return}
    recoveryClient.current=null;setRecoveryId(null);setPasswordChanged(false);setPending(null);setOtp('');setCompleted(true);onReset();setMode('login');toast.success(t('resetSuccess'))
  }
  async function verifyCode(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!pending||otpAttempts>=OTP_ATTEMPT_LIMIT)return
    if(!validOtp(otp)){setError('codeFormat');return}
    await run(async()=>{
      const c=pending==='forgot'?getRecovery():client
      let verifiedId: string
      try { verifiedId=await verifyEmailCode(c,pending,email,otp) } catch(error) {setOtpAttempts(n=>n+1);throw error}
      setOtp('');setPending(null);setResendCheckOpen(false)
      if(pending==='forgot'){setRecoveryId(verifiedId);setPassword('');setConfirm('')}
      else toast.success(t('loginDone'))
    })
  }
  async function googleSignIn(){if(lock.current)return;lock.current=true;setBusy(true);setError(null);setNotice(null);try{try{saveGuestReturn(window.sessionStorage,window.location.pathname)}catch{/* storage disabled */}const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo,scopes:'openid email profile',queryParams:{prompt:'select_account'}}});if(error)throw error}catch{try{clearGuestReturn(window.sessionStorage)}catch{/* storage disabled */}setError('oauthError')}finally{lock.current=false;setBusy(false)}}
  const googleButton=<div className="if-auth-oauth"><Button variant="outline" type="button" className="if-auth-google" disabled={busy} onClick={()=>void googleSignIn()}><GoogleMark className="size-5 shrink-0" />{t('google')}</Button></div>
  async function resend(){if(cooldown>0)return;await run(async()=>{
    const captchaToken=takeCaptcha();const address=email.trim()
    const {error}=pending==='forgot'?await getRecovery().auth.resetPasswordForEmail(address,{redirectTo:emailRedirectTo,captchaToken}):await client.auth.resend({type:'signup',email:address,options:{emailRedirectTo,captchaToken}})
    if(error&&!isDuplicateSignup(error.code))throw error
    if(!pending)setPending('register');setOtp('');setOtpAttempts(0);setCooldown(RESEND_SECONDS);setNotice('resendDone');setResendCheckOpen(false)
  })}
  const title:Word=resetMode?'resetTitle':mode==='login'?'login':mode==='register'?'register':'forgotTitle';const description:Word=resetMode?'resetText':mode==='login'?'loginText':mode==='register'?'registerText':'forgotText'
  const feedback=<>{error&&<div className="if-auth-feedback is-error" role="alert"><AlertCircle size={19}/><span>{t(error)}</span></div>}{notice&&<div className="if-auth-feedback is-success" role="status"><CheckCircle2 size={19}/><span>{t(notice)}</span></div>}</>;
  if(completed)return <AccountLayout><div className="if-auth-form-content"><div className="if-auth-symbol"><CheckCircle2 size={28}/></div><h1>{t('resetDone')}</h1><p>{t('resetSuccess')}</p><Button className="if-auth-primary" onClick={()=>{setCompleted(false);change('login')}}>{t('login')}<ArrowRight size={18}/></Button></div></AccountLayout>
  if(passwordChanged)return <AccountLayout><div className="if-auth-form-content"><h1>{t('resetDone')}</h1>{feedback}<Button disabled={busy} onClick={()=>void run(()=>finishReset(recoveryId?getRecovery():client))}>{t('finish')}</Button></div></AccountLayout>
  return <AccountLayout>{pending?<div className="if-auth-form-content if-auth-confirmation" key="pending">
    <div className="if-auth-symbol"><Mail size={29}/></div>
    <div><h1>{t('codeTitle')}</h1><p role="status">{t(pending==='register'?'signupCodeHint':'codeHint')}</p></div>
    <p className="if-auth-email">{email.trim()}</p>
    <form onSubmit={verifyCode} aria-busy={busy}>
      <label>{t('codeLabel')}<span className="if-auth-input if-auth-code"><input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" minLength={6} maxLength={10} required value={otp} onChange={e=>setOtp(e.target.value.replace(/[^0-9]/g,'').slice(0,10))} disabled={busy||otpAttempts>=OTP_ATTEMPT_LIMIT}/></span><small>{t('codeFormat')}</small></label>
      {feedback}{otpAttempts>=OTP_ATTEMPT_LIMIT&&<p role="alert">{t('attempts')}</p>}
      <Button type="submit" className="if-auth-primary" disabled={busy||!validOtp(otp)||otpAttempts>=OTP_ATTEMPT_LIMIT}>{busy?t('waiting'):t('verifyCode')}<ArrowRight size={18}/></Button>
    </form>
    <div className="if-auth-resend-area"><p>{t('spam')}</p>
      {resendCheckOpen&&siteKey&&<><p>{t('resendCheck')}</p>{challenge}</>}
      <button className="if-auth-link if-auth-resend" type="button" disabled={busy||cooldown>0||(resendCheckOpen&&captchaBlocked)} onClick={()=>{if(siteKey&&!resendCheckOpen){refreshCaptcha();setResendCheckOpen(true)}else void resend()}}>{t('resendCode')}{cooldown>0?` (${cooldown}s)`:''}</button>
      {pending==='register'&&<button type="button" className="if-auth-link" disabled={busy} onClick={()=>change('forgot')}>{t('recoverAction')}</button>}
    </div>
    <button className="if-auth-link" type="button" disabled={busy} onClick={()=>change(pending)}>{t('editEmail')}</button><button className="if-auth-link" type="button" disabled={busy} onClick={()=>change('login')}>{t('back')}</button>
    </div>:<div className="if-auth-form-content" key={resetMode?'reset':mode}><div><h1>{t(title)}</h1><p>{t(description)}</p></div>
    {!resetMode&&(mode==='login'||mode==='register')&&<div className="if-auth-mobile-oauth">{googleButton}<div className="if-auth-divider"><span>{t('orEmail')}</span></div></div>}
    <form onSubmit={submit} aria-busy={busy}>
    {mode==='register'&&!resetMode&&<label>{t('name')}<span className="if-auth-input"><input autoComplete="name" required maxLength={80} value={name} onChange={e=>setName(e.target.value)} disabled={busy}/></span></label>}
    {!resetMode&&<label>{t('email')}<span className="if-auth-input"><input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} disabled={busy}/></span></label>}
    {(mode!=='forgot'||resetMode)&&<label>{t('password')}<span className="if-auth-input"><input type={visible?'text':'password'} autoComplete={mode==='login'&&!resetMode?'current-password':'new-password'} required minLength={mode==='login'&&!resetMode?1:12} maxLength={72} value={password} onChange={e=>setPassword(e.target.value)} disabled={busy}/><button type="button" aria-label={t(visible?'hide':'show')} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></span>{mode!=='login'&&<small>{t('min')}</small>}</label>}
    {(mode==='register'||resetMode)&&<label>{t('confirm')}<span className="if-auth-input"><input type={confirmVisible?'text':'password'} autoComplete="new-password" required minLength={12} maxLength={72} value={confirm} onChange={e=>setConfirm(e.target.value)} disabled={busy}/><button type="button" aria-label={t(confirmVisible?'hide':'show')} aria-pressed={confirmVisible} onClick={()=>setConfirmVisible(v=>!v)}>{confirmVisible?<EyeOff size={19}/>:<Eye size={19}/>}</button></span></label>}
    {mode==='login'&&!resetMode&&<button className="if-auth-link if-auth-forgot" type="button" disabled={busy} onClick={()=>change('forgot')}>{t('forgot')}</button>}
    {mode==='register'&&!resetMode&&<p>{t('legal')}</p>}
    {captchaRequired&&challenge}{feedback}
    {error==='unconfirmed'&&<Button type="button" variant="outline" disabled={busy||cooldown>0||captchaBlocked} onClick={()=>void resend()}>{t('resendCode')}{cooldown>0?` (${cooldown}s)`:''}</Button>}
    <Button className="if-auth-primary" type="submit" disabled={busy||captchaBlocked||(!resetMode&&mode==='forgot'&&cooldown>0)}>{busy?<LoaderCircle size={19} className="if-auth-spin"/>:null}{busy?t('waiting'):t(resetMode?'save':mode==='forgot'?'sendCode':mode)}{!busy&&<ArrowRight size={19}/>}</Button>
    </form>
    {!resetMode&&(mode==='login'||mode==='register')&&<div className="if-auth-desktop-oauth"><div className="if-auth-divider"><span>{t('orEmail')}</span></div>{googleButton}</div>}
    {!resetMode&&mode==='register'&&<button type="button" className="if-auth-link" disabled={busy} onClick={()=>change('forgot')}>{t('recoverAction')}</button>}
    {!resetMode&&<div className="if-account-links"><span>{mode==='login'?t('noAccount'):t('haveAccount')}</span><button type="button" className="if-auth-link" disabled={busy} onClick={()=>change(mode==='login'?'register':'login')}>{t(mode==='login'?'register':'login')}</button></div>}
    {resetMode&&<Button type="button" variant="outline" disabled={busy} onClick={()=>void run(async()=>{const c=recoveryId?getRecovery():client;const {error}=await c.auth.signOut({scope:'local'});if(error)throw error;recoveryClient.current=null;setRecoveryId(null);onReset();setPassword('');setConfirm('');setMode('login')})}>{t('back')}</Button>}
    </div>}</AccountLayout>

}
export function useAccountSession() { return useContext(AccountContext) }
export function useCopilotAccountId() { return useContext(AccountContext).session?.user.id ?? null }

export function AccountGate({children}:{children:ReactNode}) {
  const path=useRouterState({select:(s:{location:{pathname:string}})=>s.location.pathname})
  const navigate=useNavigate()
  const [authRequested,setAuthRequested]=useState(false)
  const t=useWords();const qc=useQueryClient();const [sessionEnded,setSessionEnded]=useState(false);const [initialError]=useState<Word|undefined>(()=>{const p=new URLSearchParams(window.location.hash.slice(1));return p.has('error')||new URLSearchParams(window.location.search).has('error')?'badLink':undefined});const [client,setClient]=useState<SupabaseClient|null>(null),[session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0),[mode,setMode]=useState<Mode>('login');const [recoveryUserId,setRecoveryUserId]=useState<string|null>(null);const [initialEmail,setInitialEmail]=useState('');
  useEffect(()=>subscribeSessionExpired(()=>{
    void qc.cancelQueries();qc.clear();setSessionEnded(true);setRecoveryUserId(null);setInitialEmail('');setMode('login');setSession(null);setReady(true)
  }),[qc])
  useEffect(()=>{let active=true;let unsubscribe:(()=>void)|undefined;let previous:string|null|undefined;
    void getAccountClient().then(c=>{if(!active)return;setClient(c);if(!c){setReady(true);return}
      const legacyMarker='insureflow-legacy-recovery-user'
      const readMarker=()=>{try{return localStorage.getItem(legacyMarker)}catch{return null}}
      const writeMarker=(id:string|null)=>{try{if(id)localStorage.setItem(legacyMarker,id);else localStorage.removeItem(legacyMarker)}catch{/* storage unavailable */}}
      const {data}=c.auth.onAuthStateChange((event,next)=>{
        if(!active)return
        if(next&&workspaceSessionBlocked())return
        const id=next?.user.id??null
        if(previous!==id){qc.clear();if(previous!==undefined){setRecoveryUserId(null);setMode('login')}previous=id}
        if(event==='PASSWORD_RECOVERY'&&id)writeMarker(id)
        if(id&&(event==='PASSWORD_RECOVERY'||readMarker()===id)){setRecoveryUserId(id);setMode('reset')}
        if(event==='SIGNED_OUT'){writeMarker(null);setRecoveryUserId(null);setMode('login')}
        if(next&&event==='SIGNED_IN'){setSessionEnded(false);setAuthRequested(false)}
        setSession(next);setReady(true)
      });unsubscribe=()=>data.subscription.unsubscribe();
    }).catch(()=>{if(active)setFailed(true)});return()=>{active=false;unsubscribe?.()}
  },[qc,attempt]);
  const view=gateView({ready,failed,configured:!!client,hasSession:!!session,recovering:mode==='reset'&&!!session&&session.user.id===recoveryUserId,sessionEnded,authRequested,authError:!!initialError,path,mode})
  useEffect(()=>{
    if(view!=='workspace')return
    // On Google OAuth, the existing callback returns to /. Keep only an allowlisted page.
    // Normal email/OTP sign-in stays on the current page; never replay sample actions or IDs.
    let to: ReturnType<typeof consumeGuestReturn>=null
    try{to=consumeGuestReturn(window.sessionStorage)}catch{/* storage disabled */}
    if(path==='/'&&to&&to!=='/')void navigate({to,replace:true})
  },[view,path,navigate])
  if(view==='error')return <AccountLayout><div className="if-auth-feedback is-error" role="alert"><AlertCircle size={19}/>{t('failure')}</div><Button onClick={()=>{setFailed(false);setAttempt(x=>x+1)}}>{t('retry')}</Button></AccountLayout>
  // V12.9a: do not start login-carousel downloads while the session is still being resolved.
  if(view==='loading')return <div className="if-auth-loading min-h-svh" role="status"><LoaderCircle className="if-auth-spin" size={30}/>{t('waiting')}</div>
  if(view==='guest')return <Suspense fallback={<div className="if-auth-loading min-h-svh" role="status"><LoaderCircle className="if-auth-spin" size={30}/>{t('waiting')}</div>}><GuestWorkspace onAuth={m=>{setAuthRequested(true);setMode(m);window.scrollTo(0,0)}}/></Suspense>
  if(client&&view==='auth')return <AccountForm key={session?.user.id??(sessionEnded?'session-ended':'anonymous')} client={client} mode={mode==='reset'&&!session?'login':mode} setMode={setMode} initialError={sessionEnded?'sessionEnded':initialError} initialEmail={initialEmail} recoveryUserId={recoveryUserId} onReset={()=>{setRecoveryUserId(null);setMode('login')}}/>
  if(view!=='workspace'||!client||!session)return null
  return <AccountContext.Provider value={{client,session,startRecovery: async()=>{if(!client||!session?.user.email)throw new Error('No active account');const email=session.user.email;const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;setInitialEmail(email);setAuthRequested(true);setMode('forgot')}}}>{children}</AccountContext.Provider>
}
// InsureFlow profile menu v2
function GoogleMark({ className = 'if-profile-google' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.2 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.03 46.98 31.89 46.98 24.55z"/>
    <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.77 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.94 23.94 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>
}
// Account identity, not a guess based on the email domain or a claim about the latest sign-in method.
function profileIdentity(user: Session['user']) {
  const primary = user.app_metadata?.provider === 'google'
  const google = user.identities?.find(identity => identity.provider === 'google')
  const linked = !!google || (Array.isArray(user.app_metadata?.providers) && user.app_metadata.providers.includes('google'))
  const kind = primary ? 'google' : linked ? 'linked' : 'email'
  let avatarUrl: string | undefined
  if (kind !== 'email') {
    const candidates = [google?.identity_data?.avatar_url, google?.identity_data?.picture, user.user_metadata?.avatar_url, user.user_metadata?.picture]
    for (const candidate of candidates) {
      if (typeof candidate !== 'string') continue
      try {
        const url = new URL(candidate)
        if (url.protocol === 'https:' && !url.username && !url.password && !url.port && /^lh[0-9]+\.googleusercontent\.com$/.test(url.hostname)) {
          avatarUrl = url.href
          break
        }
      } catch { /* invalid or unsupported avatar: initials instead */ }
    }
  }
  return { kind, avatarUrl }
}
function ProfileAvatar({ initials, url, large = false }: { initials: string; url?: string; large?: boolean }) {
  const [failed, setFailed] = useState(false)
  return <span className={large ? 'if-profile-avatar if-profile-avatar-large' : 'if-profile-avatar'} aria-hidden="true">
    {url && !failed ? <img src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} /> : initials}
  </span>
}

// InsureFlow account-card v1
export function AccountMenu() {
  const { client, session } = useContext(AccountContext)
  const t = useWords()
  const { language } = useLocale()
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  if (!client || !session) return null
  const user = session.user
  const email = user.email ?? ''
  const meta = user.user_metadata ?? {}
  const name = [meta.full_name, meta.name].find((value): value is string => typeof value === 'string' && value.trim().length > 0)?.trim() || email.split('@')[0] || t('profile')
  const initials = name.split(/\s+/u).filter(Boolean).slice(0, 2).map(part => Array.from(part)[0]).join('').toLocaleUpperCase() || 'U'
  const { kind, avatarUrl } = profileIdentity(user)
  const isGoogle = kind !== 'email'
  const labels = language === 'az'
    ? { menu: 'Hesab menyusu', details: 'Hesab məlumatları', google: 'Google hesabı', email: 'Email hesabı', signedIn: 'Şəxsi iş məkanı' }
    : language === 'en'
      ? { menu: 'Account menu', details: 'Account details', google: 'Google account', email: 'Email account', signedIn: 'Personal workspace' }
      : { menu: 'Меню аккаунта', details: 'Данные аккаунта', google: 'Аккаунт Google', email: 'Аккаунт с почтой', signedIn: 'Личное пространство' }
  const linkedLabel = language === 'az' ? 'Google bağlıdır' : language === 'ru' ? 'Google привязан' : 'Google linked'
  const provider = kind === 'linked' ? linkedLabel : isGoogle ? labels.google : labels.email
  const providerIcon = isGoogle ? <GoogleMark /> : <Mail size={13} aria-hidden="true"/>
  async function signOut() {
    if (lock.current || !client) return
    lock.current = true
    setBusy(true)
    try {
      const { error } = await client.auth.signOut({ scope: 'local' })
      if (error) throw error
      window.location.assign('/')
    } catch {
      toast.error(t('failure'))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" className="if-profile-trigger" aria-label={`${labels.menu}: ${name}`} disabled={busy} title={email || name}>
          <ProfileAvatar key={avatarUrl ?? 'initials'} initials={initials} url={avatarUrl}/>
          <span className="if-profile-trigger-meta"><strong>{name}</strong><span className="if-profile-trigger-provider">{providerIcon}{provider}</span></span>
          {busy ? <LoaderCircle size={15} className="if-auth-spin" aria-hidden="true"/> : <ChevronDown size={15} className="if-profile-chevron" aria-hidden="true"/>}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="if-profile-dropdown" align="end" sideOffset={10} collisionPadding={12}>
          <DropdownMenu.Label className="if-profile-heading">{labels.details}</DropdownMenu.Label>
          <div className="if-profile-identity">
            <ProfileAvatar key={avatarUrl ?? 'initials'} initials={initials} url={avatarUrl} large/>
            <div className="if-profile-identity-meta"><strong>{name}</strong><span>{email}</span><span className="if-profile-provider">{providerIcon}{provider}</span></div>
          </div>
          <div className="if-profile-workspace"><ShieldCheck size={16} aria-hidden="true"/>{labels.signedIn}</div>
          <DropdownMenu.Separator className="if-profile-separator"/>
          <DropdownMenu.Item className="if-profile-logout" disabled={busy} onSelect={() => void signOut()}><LogOut size={17} aria-hidden="true"/><span>{t('logout')}</span></DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
