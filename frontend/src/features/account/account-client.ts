import { createSessionRecovery, type SessionTicket } from './session-recovery'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
let client: SupabaseClient | null = null
let workspaceRecovery: ReturnType<typeof createSessionRecovery> | null = null
const expiredListeners = new Set<() => void>()
export function subscribeSessionExpired(listener: () => void) {
  expiredListeners.add(listener)
  return () => { expiredListeners.delete(listener) }
}
export function workspaceSessionBlocked() { return workspaceRecovery?.isBlocked() ?? false }
export function currentWorkspaceTicket(ticket: SessionTicket) { return workspaceRecovery?.isCurrent(ticket) ?? false }
export async function recoverWorkspaceAuthorization(ticket: SessionTicket) {
  if (!workspaceRecovery) throw new Error('Authentication is not configured.')
  return workspaceRecovery.recover(ticket)
}
export async function rejectWorkspaceAuthorization(ticket: SessionTicket) {
  if (!workspaceRecovery) throw new Error('Authentication is not configured.')
  return workspaceRecovery.rejectAgain(ticket)
}
let recoveryConfig: {url:string;key:string} | null = null
// Recovery sessions must never populate the normal workspace session storage.
export function createRecoveryClient() {
  if (!recoveryConfig) throw new Error('Authentication is not configured.')
  return createClient(recoveryConfig.url, recoveryConfig.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: `insureflow-recovery-${crypto.randomUUID()}` } })
}
// if-turnstile-v1
let turnstileSiteKey: string | null = null
export function getTurnstileSiteKey() { return turnstileSiteKey }
let pending: Promise<SupabaseClient | null> | null = null
export function getAccountClient() {
  if (!pending) pending = (async () => {
    const response = await fetch('/api/auth/config', { cache: 'no-store', signal: AbortSignal.timeout(10000) })
    if (!response.ok) throw new Error('Cannot load authentication configuration.')
    const config = await response.json() as { enabled: boolean; url?: string; key?: string; turnstileSiteKey?: string }
    turnstileSiteKey = null
    if (!config.enabled) return null
    if (config.turnstileSiteKey !== undefined) {
      if (typeof config.turnstileSiteKey !== 'string' || !/^[A-Za-z0-9_-]{10,128}$/.test(config.turnstileSiteKey)) throw new Error('Invalid CAPTCHA configuration.')
      turnstileSiteKey = config.turnstileSiteKey
    }
    if (!config.url || !config.key) throw new Error('Authentication is not configured.')
    recoveryConfig = {url: config.url, key: config.key}
    client = createClient(config.url, config.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'insureflow-supabase-auth' } })
    const workspace = client
    workspaceRecovery = createSessionRecovery({
      getSession: () => workspace.auth.getSession(),
      refreshSession: () => workspace.auth.refreshSession(),
      signOut: () => workspace.auth.signOut({scope:'local'}),
    }, () => { for (const listener of expiredListeners) listener() })
    workspace.auth.onAuthStateChange((event, next) => { workspaceRecovery?.observe(event, next) })
    return client
  })().catch(error => { pending = null; throw error })
  return pending
}
export async function workspaceAuthorization(): Promise<SessionTicket | null> {
  const c = client ?? await getAccountClient()
  if (!c) return null
  if (!workspaceRecovery) throw new Error('Authentication is not configured.')
  return workspaceRecovery.ticket()
}
export async function accountAuthorization() {
  return (await workspaceAuthorization())?.authorization ?? null
}
