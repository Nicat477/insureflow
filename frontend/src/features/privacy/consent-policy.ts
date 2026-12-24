export const CONSENT_KEY = 'insureflow.cookie-consent.v1'
export const CONSENT_VERSION = 1
export type Consent = { version: 1; functional: boolean; decidedAt: number }
export const optionalPrefixes = ['insureflow:copilot:history:v1:', 'insureflow.experience.read.', 'insureflow.experience.favorites.'] as const
export function parseConsent(raw: string | null): Consent | null {
  try {
    const x = JSON.parse(raw ?? 'null')
    if (x?.version !== CONSENT_VERSION || typeof x.functional !== 'boolean' || !Number.isFinite(x.decidedAt) || x.decidedAt <= 0 || x.decidedAt > Date.now() + 60000) return null
    return { version: 1, functional: x.functional, decidedAt: x.decidedAt }
  } catch { return null }
}
export function clearOptionalStorage(storage: Pick<Storage, 'length' | 'key' | 'removeItem'>) {
  const keys: string[] = []
  for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k && optionalPrefixes.some(p => k.startsWith(p))) keys.push(k) }
  for (const k of keys) storage.removeItem(k)
}
export function createConsentStore(storage: () => Storage) {
  const read=()=>{try{return parseConsent(storage().getItem(CONSENT_KEY))}catch{return null}}
  const clear=()=>{try{clearOptionalStorage(storage())}catch{/* storage unavailable */}}
  let current: Consent | null = read()
  if(current?.functional===false)clear()
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach(fn => fn())
  return {
    get:()=>current,
    allowsFunctional:()=>current?.functional===true,
    subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn)}},
    save:(functional:boolean)=>{
      current={version:1,functional,decidedAt:Date.now()}
      try{storage().setItem(CONSENT_KEY,JSON.stringify(current))}catch{/* tab only */}
      if(!functional)clear()
      notify()
    },
    sync:()=>{current=read();if(current?.functional===false)clear();notify()},
  }
}
