// Workspace authentication only. Recovery/OTP clients are deliberately excluded.
export type WorkspaceSession = { access_token: string; user: { id: string } }
export type SessionResult = { data: { session: WorkspaceSession | null }; error: unknown }
export type SessionTicket = { authorization: string; userId: string; epoch: number }
type AuthPort = {
  getSession(): Promise<SessionResult>
  refreshSession(): Promise<SessionResult>
  signOut(): Promise<{ error: unknown }>
}
export class SessionEndedError extends Error {
  readonly status = 401
  constructor() { super('Sign in to access your workspace.'); this.name = 'SessionEndedError' }
}
export function isTerminalAuthError(error: unknown) {
  const e = error as { code?: string; status?: number; name?: string } | null
  return !!e && (['session_not_found','session_expired','refresh_token_not_found','refresh_token_already_used','invalid_refresh_token','bad_jwt','user_not_found','user_banned'].includes(e.code ?? '') || e.name === 'AuthSessionMissingError' || [401, 403].includes(e.status ?? 0))
}
export function createSessionRecovery(auth: AuthPort, notifyExpired: () => void) {
  let observed: WorkspaceSession | null = null
  let epoch = 0
  let blocked = false
  let blockedAuthorization: string | null = null
  let lastNotice = -1
  let ending: Promise<void> | null = null
  let flight: { epoch: number; promise: Promise<SessionTicket> } | null = null
  const observe = (event: string, session: WorkspaceSession | null) => {
    if (blocked && session && (event !== 'SIGNED_IN' || ending || `Bearer ${session.access_token}` === blockedAuthorization)) return
    if (event === 'SIGNED_IN' && session && !ending) { blocked = false; blockedAuthorization = null }
    if (observed?.user.id !== session?.user.id) epoch++
    observed = session
  }
  const makeTicket = (s: WorkspaceSession): SessionTicket => ({ authorization: `Bearer ${s.access_token}`, userId: s.user.id, epoch })
  const same = (t: SessionTicket) => !blocked && observed?.user.id === t.userId && epoch === t.epoch
  const endedNaturally = (t: SessionTicket) => !observed && epoch === t.epoch + 1
  async function expire(t: SessionTicket, requireSameToken = false): Promise<never> {
    // Do not sign out a newly signed-in account because an older request failed.
    if (same(t) && (!requireSameToken || makeTicket(observed!).authorization === t.authorization)) {
      blocked = true
      blockedAuthorization = makeTicket(observed!).authorization
      ending = (async () => { try { await auth.signOut() } catch { /* still deny workspace access */ } })()
      await ending
      ending = null
      observed = null
      epoch++
      lastNotice = t.epoch
      notifyExpired()
    } else if (endedNaturally(t) && !blocked && lastNotice !== t.epoch) {
      // SDK already removed an invalid refresh session.
      lastNotice = t.epoch
      notifyExpired()
    }
    throw new SessionEndedError()
  }
  async function ticket(): Promise<SessionTicket> {
    if (blocked) throw new SessionEndedError()
    const prior = observed ? makeTicket(observed) : null
    const {data, error} = await auth.getSession()
    if (blocked) throw new SessionEndedError()
    if (error) {
      if (prior && isTerminalAuthError(error)) return expire(prior)
      throw error
    }
    if (!data.session) { if (prior) return expire(prior); throw new SessionEndedError() }
    if (prior && (!same(prior) || data.session.user.id !== prior.userId)) throw new SessionEndedError()
    if (observed?.user.id !== data.session.user.id) throw new SessionEndedError()
    return makeTicket(data.session)
  }
  async function recover(t: SessionTicket): Promise<SessionTicket> {
    if (!same(t)) return expire(t)
    if (flight?.epoch === t.epoch) return flight.promise
    const work = (async () => {
      // getSession may have already refreshed the token (including in another tab).
      const current = await auth.getSession()
      if (current.error) { if (isTerminalAuthError(current.error)) return expire(t); throw current.error }
      if (!same(t) || !current.data.session || current.data.session.user.id !== t.userId) return expire(t)
      const fresh = makeTicket(current.data.session)
      if (fresh.authorization !== t.authorization) return fresh
      const result = await auth.refreshSession()
      if (result.error) { if (isTerminalAuthError(result.error)) return expire(t); throw result.error }
      if (!same(t) || !result.data.session || result.data.session.user.id !== t.userId) return expire(t)
      return makeTicket(result.data.session)
    })()
    flight = {epoch: t.epoch, promise: work}
    try { return await work } finally { if (flight?.promise === work) flight = null }
  }
  return { observe, ticket, recover, rejectAgain: (t: SessionTicket) => expire(t, true), isBlocked: () => blocked, isCurrent: same }
}
