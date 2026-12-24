import type { Customer, Claim, Policy } from '@/features/insurance/types'
import type { IntegrationData, Payment, PaymentHistoryRow, Deal } from '@/features/insurance/integrationApi'
// Synthetic fixtures created for this preview. Never sourced from workspace records.
const stamp = (offset: number) => new Date(Date.now() + offset * 86400000).toISOString()
const customers: Customer[] = [
 {id:'GUEST-CUST-01',name:'Sample Customer A',email:'sample-a@example.invalid',source:'Demo'},
 {id:'GUEST-CUST-02',name:'Sample Customer B',email:'sample-b@example.invalid',source:'Demo'},
 {id:'GUEST-CUST-03',name:'Sample Customer C',email:'sample-c@example.invalid',source:'Demo'},
 {id:'GUEST-CUST-04',name:'Sample Customer D',email:'sample-d@example.invalid',source:'Demo'},
]
const policies: Policy[] = [
 {id:'GUEST-POL-01',customer:customers[0].name,type:'Motor',premium:540,status:'Active',start:stamp(-70),end:stamp(295)},
 {id:'GUEST-POL-02',customer:customers[1].name,type:'Property',premium:900,status:'Active',start:stamp(-120),end:stamp(245)},
 {id:'GUEST-POL-03',customer:customers[2].name,type:'Travel',premium:125,status:'Pending',start:stamp(5),end:stamp(35)},
 {id:'GUEST-POL-04',customer:customers[3].name,type:'Health',premium:350,status:'Active',start:stamp(-35),end:stamp(330)},
]
const claims: Claim[] = [
 {id:'GUEST-CLM-01',policyId:policies[0].id,description:'Sample motor claim',amount:350,status:'Pending',date:stamp(-3)},
 {id:'GUEST-CLM-02',policyId:policies[1].id,description:'Sample property claim',amount:750,status:'In review',date:stamp(-8)},
 {id:'GUEST-CLM-03',policyId:policies[3].id,description:'Sample claim',amount:120,status:'Approved',date:stamp(-18)},
]
const integrations: IntegrationData = {
 properties:[
 {id:'GUEST-EML-101',unit:'Caspian Residence / A-12',customer:customers[1].name,value:120000,status:'Reserved'},
 {id:'GUEST-EML-102',unit:'Park View / B-07',customer:customers[2].name,value:185000,status:'Reserved'},
 {id:'GUEST-EML-103',unit:'City Garden / C-03',customer:'—',value:90000,status:'Available'},
 {id:'GUEST-EML-104',unit:'Sample Residence / D-04',customer:customers[0].name,value:100000,status:'Reserved'}],
 applications:[{id:'GUEST-APP-01',propertyId:'GUEST-EML-101',unit:'Caspian Residence / A-12',customer:customers[1].name,coverage:120000,premiumMinor:108000,crm:'Pending',status:'Awaiting payment',payment:'Unmatched',createdAt:stamp(-2)},
 {id:'GUEST-APP-02',propertyId:'GUEST-EML-104',unit:'Sample Residence / D-04',customer:customers[0].name,coverage:100000,premiumMinor:90000,crm:'Synced',crmId:'GUEST-CRM-02',status:'Paid',payment:'Matched',createdAt:stamp(-7)}],
 outbox:[{id:'GUEST-JOB-01',applicationId:'GUEST-APP-01',status:'Pending',attempts:0,error:'',updatedAt:stamp(-2)},
 {id:'GUEST-JOB-02',applicationId:'GUEST-APP-02',status:'Synced',attempts:1,error:'',updatedAt:stamp(-6)}],emlaxError:''
}
const payments: Payment[]=[{id:'GUEST-PAY-01',reference:'GUEST-APP-02',amountMinor:90000,currency:'AZN'}]
const deals: Deal[]=[{id:'GUEST-CRM-02',applicationId:'GUEST-APP-02',customer:customers[0].name,unit:'Sample Residence / D-04',premiumMinor:90000}]
const paymentHistory: PaymentHistoryRow[] = payments.map(p => ({ ...p, match: integrations.applications.find(a => a.id === p.reference)?.payment ?? 'Unmatched' }))
const samples = {customers,policies,claims,integrations,payments,paymentHistory,deals,health:{emlax:true,bitrix24:true,finance:true}}
export function readSample<T>(key:string):T {
 // Unknown keys must fail closed, not fall back to a network request.
 if(!Object.prototype.hasOwnProperty.call(samples,key))throw new Error('Preview unavailable')
 return structuredClone(samples[key as keyof typeof samples]) as T
}
