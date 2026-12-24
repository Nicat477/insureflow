export const publicPaths = ['/', '/about', '/calculator', '/customers', '/policies', '/applications', '/properties', '/claims', '/payments', '/integrations', '/settings', '/reports', '/finance', '/emlax', '/bitrix24'] as const
export type GuestPath = typeof publicPaths[number]
export function normalizeGuestPath(path: string): GuestPath | null {
 return publicPaths.find(p=>path===p || (p!=='/' && path===p+'/')) ?? null
}
export function isPublicPath(path: string) { return normalizeGuestPath(path)!==null }
// Only approved local paths, never query strings, hashes, external URLs or sample IDs.
const returnKey='insureflow.guest.oauth-return.v1252'
export type ReturnStore = Pick<Storage,'getItem'|'setItem'|'removeItem'>
export function saveGuestReturn(store: ReturnStore, path: string, now=Date.now()) {
 try { const to=normalizeGuestPath(path); if(to && to!=='/')store.setItem(returnKey,JSON.stringify({to,at:now}));else store.removeItem(returnKey) }catch{/* storage disabled */}
}
export function clearGuestReturn(store: ReturnStore) {try{store.removeItem(returnKey)}catch{/* storage disabled */}}
export function consumeGuestReturn(store: ReturnStore, now=Date.now()):GuestPath|null {
 try{const raw=store.getItem(returnKey);store.removeItem(returnKey);if(!raw)return null;const v=JSON.parse(raw);if(typeof v.at!=='number'||!Number.isFinite(v.at)||now-v.at<0||now-v.at>15*60*1000||typeof v.to!=='string')return null;return normalizeGuestPath(v.to)}catch{return null}
}

export function gateView(x:{ready:boolean;failed:boolean;configured:boolean;hasSession:boolean;recovering:boolean;sessionEnded:boolean;authRequested:boolean;authError:boolean;path:string;mode:string}) {
 if(x.failed || (x.ready&&!x.configured)) return 'error'
 if(!x.ready) return 'loading'
 if(x.recovering) return 'auth'
 if(x.hasSession) return 'workspace'
 if(x.sessionEnded || x.authRequested || x.authError || x.mode!=='login' || !isPublicPath(x.path)) return 'auth'
 return 'guest'
}
export const demoRates = { Motor:.018, Property:.009, Travel:.025, Health:.035 } as const
export type DemoProduct = keyof typeof demoRates
export function estimatePremium(product:string,coverage:number,months:number):number|null {
 if(!Object.prototype.hasOwnProperty.call(demoRates,product)||!Number.isFinite(coverage)||coverage<100||coverage>1000000||![1,3,6,12].includes(months))return null
 return Math.round(Math.max(10,coverage*demoRates[product as DemoProduct]*months/12)*100)/100
}
