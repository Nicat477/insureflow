// A guest can only read fixtures; an unknown key must never fall back to the real API.
export function previewRead<T>(guest:boolean, real:()=>Promise<T>, sample:()=>T):()=>Promise<T>{
 return guest ? async()=>sample() : real
}
export function previewAction<T,V>(guest:boolean, real:(value:V)=>Promise<T>, local?: (value:V)=>Promise<T>):(value:V)=>Promise<T>{
 if(!guest)return real
 if(local)return local
 return async()=>{throw new Error('Authentication required')}
}
export function previewQueryKey(guest:boolean,key:string){return [guest?'insureflow-guest-preview':'insurance',key] as const}
