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
export async function request<T>(path: string, init?: RequestInit, timeout = 12000): Promise<T> {
  let ticket = await workspaceAuthorization()
  const headers = new Headers(init?.headers)
  headers.set('Content-Type', 'application/json')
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
  const result = await response.json() as T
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
