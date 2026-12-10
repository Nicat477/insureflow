import { normalize, validQuery } from './copilot-store.mjs';
import { validUserId } from './account-auth.mjs';
// Strict, auditable intents. Unknown prose never authorizes a workspace lookup.
const phrases = new Map(Object.entries({
  policies: ['aktiv muqavilelerim','muqavilelerimi goster','my active policies','show my policies','мои активные полисы','покажи мои полисы'],
  claims: ['hadiselerimi goster','hadiselerimin statusu','my claims','show my claims','мои заявления','покажи мои заявления'],
  applications: ['muracietlerimin statusu','muracietlerimi goster','my application status','show my applications','статус моих заявок','покажи мои заявки'],
  summary: ['is mekanimin xulasesi','hesabimin icmali','my workspace summary','show my workspace summary','сводка моего аккаунта','покажи сводку аккаунта'],
}).flatMap(([id, names]) => names.map(name => [name,id])));
const compound = new Map([
  ['aktiv muqavilelerim ve hadiselerimi goster',['policies','claims']],
  ['my active policies and claims',['policies','claims']],
  ['мои активные полисы и заявления',['policies','claims']],
]);
export function planTools(question) {
  if (!validQuery(question)) return [];
  const q=normalize(question);
  if (compound.has(q)) return [...compound.get(q)];
  // Require every part to be an explicitly supported phrase; no partial execution.
  const parts=q.split(/ (?:ve|and|и) /u);
  if(parts.length>3 || parts.some(p=>!phrases.has(p))) return [];
  return [...new Set(parts.map(p=>phrases.get(p)))];
}
const openClaims = new Set(['Pending','In review']);
const limited=(rows,project)=>({count:rows.length,rows:rows.slice(0,10).map(project)});
const registry=Object.freeze({
  policies: db=>limited(db.policies.filter(p=>p.status==='Active'),p=>({id:p.id,type:p.type,premium:p.premium,end:p.end})),
  claims: db=>limited(db.claims,c=>({id:c.id,status:c.status,amount:c.amount})),
  applications: db=>limited(db.applications||[],a=>({id:a.id,status:a.status,crm:a.crm,payment:a.payment})),
  summary: db=>({counts:{activePolicies:db.policies.filter(p=>p.status==='Active').length,openClaims:db.claims.filter(c=>openClaims.has(c.status)).length,applications:(db.applications||[]).length}}),
});
// No model-driven arbitrary tool names, SQL, mutations or account identifiers from the request.
export async function runTools(question,userId,storage) {
  if(!validUserId(userId))throw Error('Verified account required');
  const plan=planTools(question);
  if(!plan.length)return {handled:false,results:[]};
  const snapshot=await storage.accountRead(userId);
  return {handled:true,results:plan.map(tool=>({tool,...registry[tool](snapshot.db)}))};
}
