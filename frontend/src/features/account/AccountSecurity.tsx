import { useRef, useState, type FormEvent } from 'react'
import type { Session, SupabaseClient } from '@supabase/supabase-js'
import { useLocale } from '@/i18n/locale'
import { Button } from '@/components/ui/button'
import { useAccountSession } from './AccountGate'

const copy = {
  az: { title: 'Hesab və təhlükəsizlik', info: 'Şəxsi məlumatlar', name: 'Ad və soyad', email: 'Email ünvanı', save: 'Dəyişiklikləri saxla', saved: 'Ad və soyad yeniləndi.', methods: 'Giriş üsulları', google: 'Google bağlıdır', password: 'Email və parol', hint: 'Parol əlavə etmək və ya dəyişmək üçün hesabdan çıxıb təsdiqlənmiş email ünvanına göndərilən kodu daxil edin. Mövcud hesabınız və məlumatlarınız dəyişməyəcək.', start: 'Parol təyin et / dəyiş (çıxış)', send: 'Bərpa linki göndər', cancel: 'Ləğv et', sent: 'Sorğu qəbul edildi. Email və Spam qovluğunu yoxlayın. Yalnız öz hesabınıza aid linki açın.', busy: 'Gözləyin…', invalid: 'Ad və soyad 1–80 simvol olmalıdır.', failure: 'Əməliyyat alınmadı. Yenidən cəhd edin.', verify: 'Yeni təhlükəsizlik yoxlamasını tamamlayın.', limit: 'Çox sayda sorğu. Bir qədər sonra yenidən cəhd edin.', session: 'Hesab dəyişib və ya sessiya bitib. Yenidən daxil olun.', mail: 'Məktub göndərilmədi. Email xidmətinin konfiqurasiyasını yoxlayın.' },
  en: { title: 'Account & Security', info: 'Personal information', name: 'Full name', email: 'Email address', save: 'Save changes', saved: 'Your name was updated.', methods: 'Authentication methods', google: 'Google connected', password: 'Email & password', hint: 'To set or change a password, sign out and verify a code sent to your email. Your existing account and workspace data stay the same.', start: 'Set / change password (sign out)', send: 'Send recovery link', cancel: 'Cancel', sent: 'Request accepted. Check your inbox and spam folder. Open only the link for your own account.', busy: 'Please wait…', invalid: 'Full name must contain 1–80 characters.', failure: 'Unable to complete this action. Please retry.', verify: 'Complete the new security verification.', limit: 'Too many requests. Try again shortly.', session: 'Account changed or session expired. Sign in again.', mail: 'Email delivery failed. Check the email service configuration.' },
  ru: { title: 'Аккаунт и безопасность', info: 'Личные данные', name: 'Имя и фамилия', email: 'Электронная почта', save: 'Сохранить изменения', saved: 'Имя обновлено.', methods: 'Способы входа', google: 'Google подключён', password: 'Почта и пароль', hint: 'Для установки или смены пароля выйдите и подтвердите код, отправленный на вашу почту. Ваш аккаунт и данные рабочего пространства сохранятся.', start: 'Установить / сменить пароль (выход)', send: 'Отправить ссылку', cancel: 'Отмена', sent: 'Запрос принят. Проверьте почту и папку спама. Открывайте только ссылку для своего аккаунта.', busy: 'Подождите…', invalid: 'Имя должно содержать 1–80 символов.', failure: 'Не удалось выполнить действие. Повторите попытку.', verify: 'Пройдите новую проверку безопасности.', limit: 'Слишком много запросов. Попробуйте позже.', session: 'Аккаунт изменился или сеанс истёк. Войдите снова.', mail: 'Не удалось отправить письмо. Проверьте настройки почтового сервиса.' },
} as const

type Message = 'saved' | 'sent' | 'invalid' | 'failure' | 'verify' | 'limit' | 'session' | 'mail'
function errorMessage(error: unknown): Message {
  const e = error as {code?: string; status?: number; message?: string} | null
  const code = e?.code ?? ''
  if (code === 'captcha_failed' || code === 'captcha_required') return 'verify'
  if (code === 'session_expired' || code === 'session_not_found') return 'session'
  if (e?.status === 429 || code.includes('rate_limit')) return 'limit'
  if (/smtp|email.*(send|delivery|not_authorized)/i.test(code) || /smtp|error sending/i.test(e?.message ?? '')) return 'mail'
  return 'failure'
}
function displayName(session: Session) {
  const meta = session.user.user_metadata
  return [meta?.full_name, meta?.name].find((value): value is string => typeof value === 'string' && value.trim().length > 0)?.trim() ?? ''
}
export function AccountSecurity() {
  const { client, session, startRecovery } = useAccountSession()
  if (!client || !session || !session.user.email || !session.user.email_confirmed_at) return null
  return <SecurityForm key={session.user.id} client={client} session={session} startRecovery={startRecovery} />
}
function SecurityForm({client, session, startRecovery}: {client: SupabaseClient; session: Session; startRecovery?: () => Promise<void>}) {
  const { language } = useLocale()
  const w = copy[language]
  const [name, setName] = useState(() => displayName(session))
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<Message | null>(null)
  const lock = useRef(false)
  const email = session.user.email ?? ''
  const google = session.user.identities?.some(i => i.provider === 'google') || session.user.app_metadata?.provider === 'google' || (Array.isArray(session.user.app_metadata?.providers) && session.user.app_metadata.providers.includes('google'))
  async function verifyAccount() {
    const {data, error} = await client.auth.getUser()
    if (error || data.user?.id !== session.user.id || data.user.email !== email || !data.user.email_confirmed_at) throw {code: 'session_expired'}
  }
  async function run(action: () => Promise<void>) {
    if (lock.current) return
    lock.current = true; setBusy(true); setMessage(null)
    try { await action() } catch (error) { setMessage(errorMessage(error)) }
    finally { lock.current = false; setBusy(false) }
  }
  async function saveName(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = name.trim()
    if (!value || value.length > 80) { setMessage('invalid'); return }
    await run(async () => {
      await verifyAccount()
      const {data, error} = await client.auth.updateUser({data: {full_name: value}})
      if (error) throw error
      if (data.user?.id !== session.user.id) throw {code: 'session_expired'}
      setName(value); setMessage('saved')
    })
  }
  async function beginRecovery() {
    if (!startRecovery) return
    await run(async()=>{await verifyAccount();await startRecovery()})
  }
  async function logoutAll() {
    await run(async()=>{await verifyAccount();const {error}=await client.auth.signOut({scope:'global'});if(error)throw error})
  }
  const allSessions=language==='az'?'Bütün cihazlardan çıxış':language==='ru'?'Выйти на всех устройствах':'Sign out on all devices'
  return <section className="if-panel min-w-0" aria-labelledby="if-account-security-heading">
    <h2 id="if-account-security-heading">{w.title}</h2>
    <div className="mt-4 grid min-w-0 gap-5 md:grid-cols-2">
      <form className="grid min-w-0 content-start gap-3" onSubmit={saveName} aria-busy={busy}>
        <h3 className="font-semibold">{w.info}</h3>
        <label className="if-field"><span>{w.name}</span><input className="w-full min-w-0 rounded-lg border bg-background px-3 py-2 min-h-11" autoComplete="name" maxLength={80} required value={name} onChange={e=>setName(e.target.value)} disabled={busy}/></label>
        <label className="if-field"><span>{w.email}</span><input className="w-full min-w-0 rounded-lg border bg-background px-3 py-2 min-h-11" type="email" value={email} readOnly /></label>
        <Button type="submit" className="min-h-11 w-fit max-w-full" disabled={busy || !name.trim() || name.trim() === displayName(session)}>{busy ? w.busy : w.save}</Button>
      </form>
      <div className="grid min-w-0 content-start gap-3">
        <h3 className="font-semibold">{w.methods}</h3>
        {google && <p className="text-sm font-medium">✓ {w.google}</p>}
        <p className="font-medium">{w.password}</p>
        <p className="if-muted break-words">{w.hint}</p>
        <Button type="button" variant="outline" className="min-h-11 w-fit max-w-full whitespace-normal" disabled={busy||!startRecovery} onClick={()=>void beginRecovery()}>{w.start}</Button>
        <Button type="button" variant="outline" className="min-h-11 w-fit max-w-full whitespace-normal" disabled={busy} onClick={()=>void logoutAll()}>{allSessions}</Button>
      </div>
    </div>
    {message && <p className={`mt-4 break-words text-sm ${message==='saved'||message==='sent'?'text-foreground':'text-destructive'}`} role={message==='saved'||message==='sent'?'status':'alert'}>{w[message]}</p>}
  </section>
}
