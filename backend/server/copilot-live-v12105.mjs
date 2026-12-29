// Optional real-provider evaluation. No Supabase, personal records, or write access.
// Run locally with the existing backend .env; never commit or print that file.
import {runSemanticAgent} from './copilot-agent-v12101.mjs';
import {cloudAnswer} from './copilot-hybrid-v10.mjs';
import {catalog} from './copilot-store.mjs';
const env=process.env;
if(!process.argv.includes('--live')){console.error('Explicit --live required. This uses your existing Groq quota.');process.exit(2);}
if(!env.GROQ_API_KEY?.trim()||env.COPILOT_CLOUD_AI!=='1'||['12101','12102','12103','12104'].some(n=>env['COPILOT_AGENT_V'+n]!=='1')){console.error('Missing Groq configuration or V12.10.1–4 flags. Check backend/.env locally.');process.exit(2);}
const user='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const date=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
const fixture={db:{policies:[{id:'POL-EVAL71',type:'Property',customer:'Synthetic Customer',premium:360,status:'Active',start:date(-20),end:date(12)},{id:'POL-EVAL72',type:'Motor',customer:'Synthetic Customer',premium:420,status:'Active',start:date(-20),end:date(220)},{id:'POL-EVAL73',type:'Travel',customer:'Synthetic Customer',premium:10,status:'Expired',start:date(-50),end:date(-1)}],claims:[{id:'CLM-EVAL71',policyId:'POL-EVAL71',status:'In review',amount:720,date:date(-2)},{id:'CLM-EVAL72',policyId:'POL-EVAL72',status:'Approved',amount:500,date:date(-1)}],applications:[],customers:[]},finance:[]};
const storage={accountRead:async id=>{if(id!==user)throw Error('Wrong user');return structuredClone(fixture);}};
let calls=0;
const cap=8;
const fetcher=async(url,opts)=>{if(url!=='https://api.groq.com/openai/v1/chat/completions')throw Error('Unexpected endpoint');if(calls>=cap)throw Error('Evaluation cap reached');calls++;return fetch(url,opts);};
const cases=[
 {q:'Hal-hazırda hansı sığortalarım qüvvədədir?',check:r=>r.handled&&/POL-EVAL71/.test(r.answer)&&/POL-EVAL72/.test(r.answer)&&!/POL-EVAL73/.test(r.answer)},
 {q:'Mənim müqavilələrimdən ən tez hansının vaxtı qurtaracaq?',check:r=>r.handled&&/POL-EVAL71/.test(r.answer)&&!/POL-EVAL72|POL-EVAL73/.test(r.answer)},
 {key:'claims',q:'Hansı sığorta hadisələrim hələ baxılma mərhələsindədir?',check:r=>r.handled&&/CLM-EVAL71/.test(r.answer)&&!/CLM-EVAL72/.test(r.answer)},
 {q:'Which of my policies are no longer in force?',lang:'en',check:r=>r.handled&&/POL-EVAL73/.test(r.answer)&&!/POL-EVAL71|POL-EVAL72/.test(r.answer)},
 {key:'knowledge',q:'Səfərdə qəfil xəstələnsəm, sığorta xəstəxana xərclərinə necə kömək edir?',public:true,check:r=>r?.engine==='cloud'&&typeof r.answer==='string'&&r.entries?.some(e=>e.id==='travel'||e.id==='health')},
];
const mode=process.argv.find(a=>a.startsWith('--case='))?.split('=')[1]||'all';
if(!['all','failed','claims','knowledge'].includes(mode)){console.error('Use --case=all, --case=failed, --case=claims or --case=knowledge.');process.exit(2);}
const selected=cases.filter(t=>mode==='all'||mode==='failed'&&!!t.key||t.key===mode);
let pass=0,fail=0,partial=0,skipped=0;
for(const t of selected){
 if(calls>=cap){console.log('SKIP — quota cap: '+t.q);skipped++;continue;}
 try{const r=t.public?await cloudAnswer(t.q,'az',[],[],catalog,{env,fetcher}):await runSemanticAgent(t.q,t.lang||'az',user,storage,{env,fetcher});const ok=!!t.check(r),degraded=t.public&&r?.engine==='curated'&&r.entries?.length>0;console.log((ok?'PASS':degraded?'PARTIAL':'FAIL')+' — '+t.q);if(ok)pass++;else{if(degraded)partial++;else fail++;console.log('Synthetic diagnostic: '+JSON.stringify({handled:r?.handled,engine:r?.engine,sourceIds:r?.entries?.map(e=>e.id),answer:String(r?.answer||'[no answer]').slice(0,700)}));}if(t.public)console.log('Public answer (manual content review still required): '+String(r?.answer||'[no answer]'));}
 catch{console.log('FAIL — '+t.q+' (provider or validation error)');fail++;}
}
console.log(JSON.stringify({pass,fail,partial,skipped,providerAttempts:calls,syntheticData:true}));
if(fail||partial||skipped)process.exitCode=1;
