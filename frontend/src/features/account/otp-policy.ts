import type { SupabaseClient } from '@supabase/supabase-js'
// No OTPs, passwords or session tokens are persisted by this module.
export const RESEND_SECONDS = 60
export const OTP_ATTEMPT_LIMIT = 5
export function validOtp(value: string) { return /^[0-9]{6,10}$/.test(value.trim()) }
export function sameEmail(a: string | undefined, b: string) { return !!a && a.trim().toLowerCase() === b.trim().toLowerCase() }
export function otpType(flow: 'register' | 'forgot') { return flow === 'register' ? 'signup' as const : 'recovery' as const }
export function validPassword(value: string) { return Array.from(value).length >= 12 && new TextEncoder().encode(value).length <= 72 }
export function isDuplicateSignup(code: string | undefined) { return code === 'user_already_exists' || code === 'email_exists' }
export function isOtpError(code: string) { return ['otp_expired','otp_disabled','invalid_otp','invalid_token','validation_failed'].includes(code) }

// The verification endpoint, not the UI, decides whether a code is valid.
export async function verifyEmailCode(client: SupabaseClient, flow: 'register' | 'forgot', email: string, code: string) {
  if (!validOtp(code)) throw {code: 'invalid_otp'}
  const {data,error} = await client.auth.verifyOtp({email: email.trim(), token: code.trim(), type: otpType(flow)})
  if (error) throw error
  if (!data.session || !data.user || !sameEmail(data.user.email,email) || !data.user.email_confirmed_at) {
    await client.auth.signOut({scope:'local'})
    throw {code:'session_expired'}
  }
  return data.user.id
}
export async function updateRecoveredPassword(client: SupabaseClient, expectedId: string | null, password: string) {
  if (!validPassword(password)) throw {code:'weak_password'}
  const {data,error} = await client.auth.getUser()
  if (error || !expectedId || data.user?.id !== expectedId || !data.user.email_confirmed_at) throw {code:'session_expired'}
  const result = await client.auth.updateUser({password})
  if (result.error) throw result.error
}
