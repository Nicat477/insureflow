import { useSyncExternalStore } from 'react'
import { CONSENT_KEY, createConsentStore } from './consent-policy'
const store=createConsentStore(()=>window.localStorage)
export const getConsent=store.get
export const allowsFunctional=store.allowsFunctional
export const saveConsent=store.save
export function useConsent(){return useSyncExternalStore(store.subscribe,store.get,()=>null)}
export function openCookieSettings(){window.dispatchEvent(new Event('insureflow:cookie-settings'))}
if(typeof window!=='undefined')window.addEventListener('storage',e=>{if(e.key===CONSENT_KEY||e.key===null)store.sync()})
