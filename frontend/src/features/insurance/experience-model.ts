import type { Policy, Claim, Customer } from './types'
import type { Application, Property } from './integrationApi'
export type WorkspacePath = '/' | '/customers' | '/policies' | '/calculator' | '/claims' | '/applications' | '/properties' | '/integrations' | '/settings' | '/about' | '/payments'
export const destinations: {to: WorkspacePath; label: string}[] = [
 {to:'/',label:'Dashboard'}, {to:'/customers',label:'Customers'}, {to:'/policies',label:'Policies'}, {to:'/calculator',label:'Calculator'}, {to:'/claims',label:'Claims'}, {to:'/applications',label:'Applications'}, {to:'/properties',label:'Properties'}, {to:'/integrations',label:'Integrations'}, {to:'/payments',label:'Payments'}, {to:'/settings',label:'Settings'}, {to:'/about',label:'About us'}]
export type Notice = {id:string; kind:'expiry'|'claim'|'payment'|'crm'|'issued'; to:WorkspacePath; label:string; detail:string; days?:number}
export function workspaceNotices(policies:Policy[],claims:Claim[],apps:Application[],now=Date.now()):Notice[]{
 const output:Notice[]=[]
 for(const p of policies){const end=Date.parse(p.end);const days=Math.ceil((end-now)/86400000);if(p.status==='Active'&&Number.isFinite(days)&&days>=0&&days<=30)output.push({id:`expiry:${p.id}:${p.end}`,kind:'expiry',to:'/policies',label:p.id,detail:p.type,days})}
 for(const c of claims)if(c.status==='In review'||c.status==='Approved'||c.status==='Rejected')output.push({id:`claim:${c.id}:${c.status}`,kind:'claim',to:'/claims',label:c.id,detail:c.status})
 for(const a of apps){if(a.payment==='Needs review'||a.payment==='Matched')output.push({id:`payment:${a.id}:${a.payment}`,kind:'payment',to:'/applications',label:a.id,detail:a.payment});if(a.crm==='Failed')output.push({id:`crm:${a.id}:Failed`,kind:'crm',to:'/applications',label:a.id,detail:a.crm});if(a.status==='Policy issued')output.push({id:`issued:${a.id}`,kind:'issued',to:'/applications',label:a.id,detail:a.status})}
 return output.slice(0,100)
}
export type SearchRecord={id:string; label:string; detail:string; to:WorkspacePath}
export function searchRecords(customers:Customer[],policies:Policy[],claims:Claim[],apps:Application[],properties:Property[]):SearchRecord[]{return [
 ...customers.map(c=>({id:'customer:'+c.id,label:c.name,detail:c.id+' '+c.email,to:'/customers' as const})),
 ...policies.map(p=>({id:'policy:'+p.id,label:p.id,detail:p.customer+' '+p.type,to:'/policies' as const})),
 ...claims.map(c=>({id:'claim:'+c.id,label:c.id,detail:c.policyId+' '+c.status,to:'/claims' as const})),
 ...apps.map(a=>({id:'application:'+a.id,label:a.id,detail:a.unit+' '+a.customer,to:'/applications' as const})),
 ...properties.map(p=>({id:'property:'+p.id,label:p.unit,detail:p.id,to:'/properties' as const}))]}
export function matchRecords(records:SearchRecord[],query:string){const q=query.trim().toLocaleLowerCase();return q?records.filter(r=>(r.label+' '+r.detail).toLocaleLowerCase().includes(q)).slice(0,30):[]}
