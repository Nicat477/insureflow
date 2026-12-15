import { useEffect, useRef, useState } from 'react'
import { useLocale } from '@/i18n/locale'
import { useTheme } from '@/context/theme-provider'
import './turnstile.css'

type API = { render: (element: HTMLElement, options: Record<string, unknown>) => string; remove: (id: string) => void }
const getAPI = () => (window as Window & { turnstile?: API }).turnstile
let loading: Promise<API> | undefined
function load(): Promise<API> {
  const existing = getAPI()
  if (existing) return Promise.resolve(existing)
  if (!loading) loading = new Promise<API>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    let timer: number
    const finish = (error?: Error) => {
      window.clearTimeout(timer)
      script.onload = null
      script.onerror = null
      if (error) { script.remove(); reject(error); return }
      const api = getAPI()
      if (api) resolve(api)
      else { script.remove(); reject(new Error('Turnstile unavailable')) }
    }
    script.onload = () => finish()
    script.onerror = () => finish(new Error('Turnstile failed to load'))
    timer = window.setTimeout(() => finish(new Error('Turnstile timed out')), 20000)
    document.head.appendChild(script)
  }).catch(error => { loading = undefined; throw error })
  return loading
}
const copy = {
  az: { label: 'Təhlükəsizlik yoxlaması', wait: 'Yoxlama aparılır…', success: 'Təhlükəsizlik yoxlaması tamamlandı.', error: 'Yoxlama alınmadı və ya müddəti bitdi.', retry: 'Yenidən yoxla', privacy: 'Cloudflare məxfilik siyasəti' },
  en: { label: 'Security verification', wait: 'Verifying…', success: 'Security verification completed.', error: 'Verification failed or expired.', retry: 'Retry verification', privacy: 'Cloudflare privacy policy' },
  ru: { label: 'Проверка безопасности', wait: 'Выполняется проверка…', success: 'Проверка безопасности завершена.', error: 'Проверка не удалась или истекла.', retry: 'Повторить проверку', privacy: 'Политика конфиденциальности Cloudflare' },
} as const
export function TurnstileChallenge({ siteKey, onToken, busy }: { siteKey: string; onToken: (token: string | null) => void; busy: boolean }) {
  const { language } = useLocale()
  const { resolvedTheme } = useTheme()
  const w = copy[language]
  const host = useRef<HTMLDivElement>(null)
  const [attempt, setAttempt] = useState(0)
  const [compact, setCompact] = useState(() => window.innerWidth < 420)
  useEffect(() => {
    const el = host.current
    if (!el) return
    const measure = () => setCompact(el.clientWidth < 300)
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(el)
    window.addEventListener('resize', measure)
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure) }
  }, [])
  const [status, setStatus] = useState<'wait' | 'success' | 'error'>('wait')
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    setSlow(false)
    if (status !== 'wait') return
    const timer = window.setTimeout(() => setSlow(true), 15000)
    return () => window.clearTimeout(timer)
  }, [status, attempt, siteKey, language, resolvedTheme, compact])
  useEffect(() => {
    let active = true
    let api: API | undefined
    let id: string | undefined
    onToken(null)
    setStatus('wait')
    const fail = () => { if (active) { onToken(null); setStatus('error') } }
    void load().then(instance => {
      if (!active || !host.current) return
      api = instance
      id = api.render(host.current, {
        sitekey: siteKey, theme: resolvedTheme, size: compact ? 'compact' : 'flexible',
        language: language === 'az' ? 'auto' : language,
        retry: 'auto', 'retry-interval': 8000, 'refresh-expired': 'auto', 'refresh-timeout': 'auto',
        'response-field': false,
        callback: (token: string) => { if (active) { onToken(token); setStatus('success') } },
        'error-callback': fail, 'expired-callback': fail, 'timeout-callback': fail, 'unsupported-callback': fail,
      })
    }).catch(fail)
    return () => { active = false; onToken(null); if (api && id !== undefined) { try { api.remove(id) } catch { /* widget already removed */ } } }
  }, [siteKey, resolvedTheme, language, attempt, compact, onToken])
  return <div className="if-turnstile" role="group" aria-label={w.label}>
    <div ref={host} className="if-turnstile-host" />
    <p role="status" aria-live="polite">{w[status]}</p>
    {(status === 'error' || slow) && <button type="button" className="if-auth-link" disabled={busy} onClick={() => setAttempt(x => x + 1)}>{w.retry}</button>}
    <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">{w.privacy}</a>
  </div>
}
