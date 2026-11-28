import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { App } from '@capacitor/app'
import { Browser } from '@capacitor/browser'
import type { SupabaseClient } from '@supabase/supabase-js'
import { toast } from 'sonner'

export const isNative = Capacitor.isNativePlatform()
const hosted = 'https://insureflow-demo.onrender.com'
const callback = 'com.insureflow.demo://auth/callback'
export function apiUrl(path: string) { return isNative ? hosted + path : path }
export function syncSystemBars(dark: boolean) {
  if (isNative) void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
}
export async function openWebAccount(mode: 'register' | 'forgot') {
  await Browser.open({ url: `${hosted}/?account=${mode}` })
}
export async function googleOAuth(client: SupabaseClient, webRedirect: string) {
  const { data, error } = await client.auth.signInWithOAuth({ provider: 'google', options: {
    redirectTo: isNative ? callback : webRedirect,
    scopes: 'openid email profile', queryParams: { prompt: 'select_account' },
    ...(isNative ? { skipBrowserRedirect: true } : {}),
  } })
  if (error) throw error
  if (isNative) {
    if (!data.url || new URL(data.url).protocol !== 'https:') throw new Error('Missing OAuth URL')
    await Browser.open({ url: data.url })
  }
}
let bound = false
const handled = new Set<string>()
function reportCallbackFailure() {
  const lang = document.documentElement.lang
  toast.error(lang === 'az' ? 'Google girişi tamamlanmadı. Yenidən cəhd et.' : lang === 'ru' ? 'Не удалось войти через Google. Повторите попытку.' : 'Google sign-in failed. Please retry.')
}
export async function bindNativeAuth(client: SupabaseClient) {
  if (!isNative || bound) return
  async function receive(raw: string) {
    let u: URL
    try { u = new URL(raw) } catch { return }
    if (u.protocol !== 'com.insureflow.demo:' || u.host !== 'auth' || u.pathname !== '/callback') return
    // Only accept a short-lived authorization code, never access/refresh tokens from a URI.
    const code = u.searchParams.get('code')
    if (!code) { if (u.searchParams.has('error') || u.hash.includes('error=')) reportCallbackFailure(); return }
    if (handled.has(code)) return
    handled.add(code)
    try {
      const { error } = await client.auth.exchangeCodeForSession(code)
      if (error) throw error
      await Browser.close().catch(() => {})
    } catch { reportCallbackFailure() }
    finally { if (handled.size > 32) handled.clear() }
  }
  await App.addListener('appUrlOpen', ({ url }) => { void receive(url) })
  bound = true
  const launch = await App.getLaunchUrl().catch(() => undefined)
  if (launch?.url) await receive(launch.url)
}
