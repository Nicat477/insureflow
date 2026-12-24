import { workspaceAuthorization, recoverWorkspaceAuthorization, rejectWorkspaceAuthorization, currentWorkspaceTicket } from '@/features/account/account-client'
import { SessionEndedError } from '@/features/account/session-recovery'
import type {
  Policy,
  Claim,
  ClaimInput,
  ClaimStatus,
  Product,
  Customer,
} from './types'
export async function request<T>(path: string, init?: RequestInit, timeout = 12000, onProgress?: (phase: string) => void): Promise<T> {
  let ticket = await workspaceAuthorization()
  const headers = new Headers(init?.headers)
  headers.set('Content-Type', 'application/json')
  if (onProgress) headers.set('Accept', 'application/x-ndjson')
  if (ticket) headers.set('Authorization', ticket.authorization)
  const send = async () => {
    if (ticket && !currentWorkspaceTicket(ticket)) throw new SessionEndedError()
    try {
      return await fetch('/api' + path, {
        ...init,
        headers,
        signal: init?.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(timeout)]) : AbortSignal.timeout(timeout),
      })
    } catch (error) {
      if (init?.signal?.aborted) throw error
      throw new Error('Cannot reach InsureFlow. Check the backend and try again.')
    }
  }
  let response = await send()
  if (response.status === 401 && ticket) {
    ticket = await recoverWorkspaceAuthorization(ticket)
    // Do not automatically replay writes. The original request may have side effects.
    if (!['GET','HEAD'].includes((init?.method ?? 'GET').toUpperCase())) {
      throw new Error('Session renewed. Please retry this operation.')
    }
    headers.set('Authorization', ticket.authorization)
    response = await send()
    if (response.status === 401) await rejectWorkspaceAuthorization(ticket)
  }
  if (ticket && !currentWorkspaceTicket(ticket)) throw new SessionEndedError()
  if (!response.ok) {
    let message = 'Request failed. Please retry.'
    try {
      message = (await response.json()).message || message
    } catch {
      /* non-JSON error */
    }
    throw new Error(message)
  }
  let result: T
  if (onProgress && response.headers.get('content-type')?.includes('application/x-ndjson')) {
    if (!response.body) throw new Error('Missing response stream')
    const reader = response.body.getReader(), decoder = new TextDecoder('utf-8', { fatal: true })
    let buffer = '', size = 0, final: T | undefined
    try {
      for (;;) {
        const { value, done } = await reader.read()
        if (ticket && !currentWorkspaceTicket(ticket)) throw new SessionEndedError()
        if (done) break
        size += value.byteLength
        if (size > 256000) throw new Error('Response too large')
        buffer += decoder.decode(value, { stream: true })
        let end: number
        while ((end = buffer.indexOf('\n')) !== -1) {
          const line = buffer.slice(0, end); buffer = buffer.slice(end + 1)
          if (!line.trim()) continue
          const event = JSON.parse(line)
          if (event.type === 'progress' && ['retrieving','generating'].includes(event.phase)) onProgress(event.phase)
          if (event.type === 'error') throw new Error('Copilot request failed')
          if (event.type === 'result') final = event.value as T
        }
      }
      buffer += decoder.decode()
      if (buffer.trim() || final === undefined) throw new Error('Incomplete response stream')
      result = final
    } finally { try { await reader.cancel() } catch { /* already closed */ } reader.releaseLock() }
  } else result = await response.json() as T
  if (ticket && !currentWorkspaceTicket(ticket)) throw new SessionEndedError()
  return result
}
const post = (body: object): RequestInit => ({
  method: 'POST',
  body: JSON.stringify(body),
})
export const api = {
  policies: () => request<Policy[]>('/policies'),
  claims: () => request<Claim[]>('/claims'),
  customers: () => request<Customer[]>('/customers'),
  createCustomer: (name: string, email: string) =>
    request<Customer>('/customers', post({ name, email })),
  createClaim: (data: ClaimInput) => request<Claim>('/claims', post(data)),
  updateClaim: (id: string, status: ClaimStatus) =>
    request<Claim>('/claims/' + encodeURIComponent(id), {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  quote: (type: Product, coverage: number, months: number) =>
    request<{ premium: number; currency: string; illustrative: boolean }>(
      '/quotes',
      post({ type, coverage, months }),
    ),
}
