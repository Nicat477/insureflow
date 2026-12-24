import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isWorkspaceRead, workspaceCustomers, readWorkspaceEndpoint } from './workspace-reads.mjs';
import { makeAccountStore } from './account-store.mjs';
const a = '12345678-1234-1234-1234-123456789abc', b = '12345678-1234-1234-1234-123456789abd';
const snapshot = name => ({ db: { policies: [{ customer: name }], claims: [], applications: [], outbox: [], customers: [] }, crm: [], finance: [] });
test('only allowlisted GET endpoints use the read path', () => {
  assert.equal(isWorkspaceRead('GET', '/api/customers'), true);
  assert.equal(isWorkspaceRead('POST', '/api/customers'), false);
  assert.equal(isWorkspaceRead('PATCH', '/api/claims'), false);
  assert.equal(isWorkspaceRead('GET', '/api/integrations/payments'), false);
  assert.equal(isWorkspaceRead('GET', '/api/auth/config'), false);
});
test('customer list keeps manual records and removes case-insensitive duplicates', () => {
  const db = { policies: [{ customer: 'Demo' }, { customer: 'Other' }], applications: [{ customer: 'Other' }], customers: [{ id: 'one', name: 'demo', email: '', source: 'Manual demo' }] };
  assert.deepEqual(workspaceCustomers(db).map(c => c.name), ['demo', 'Other']);
});
test('parallel existing-account reads use a parameterized SELECT, never a write transaction', async () => {
  const calls = []; const rows = new Map([[a, snapshot('A')], [b, snapshot('B')]]);
  const storage = makeAccountStore({ async query(sql, args) { calls.push([sql, args]); return { rows: [{ payload: rows.get(args[0]) }] }; }, async connect() { throw Error('Unexpected write'); } }, x => x);
  const [x, y] = await Promise.all([readWorkspaceEndpoint('/api/customers', a, storage, {}), readWorkspaceEndpoint('/api/customers', b, storage, {})]);
  assert.equal(x[0].name, 'A'); assert.equal(y[0].name, 'B'); assert.equal(calls.length, 2);
  assert.ok(calls.every(([sql]) => sql.includes('WHERE user_id = $1') && !sql.includes('FOR UPDATE')));
  await assert.rejects(storage.accountRead('bad'), /Invalid account ID/); assert.equal(calls.length, 2);
  const copy = await storage.accountRead(a); copy.db.policies[0].customer = 'Changed'; assert.equal(rows.get(a).db.policies[0].customer, 'A');
});
test('first read initializes through existing account transaction', async () => {
  const storage = makeAccountStore({ async query() { return {rows: []}; } }, x => x);
  storage.accountTransaction = async (id, fn) => { assert.equal(id, a); const result = fn(snapshot('new')); assert.equal(result.commit, true); return result; };
  assert.equal((await storage.accountRead(a)).db.policies[0].customer, 'new');
});
test('integration health requires no database snapshot; Emlax overview remains an actual mock call', async () => {
  const health = await readWorkspaceEndpoint('/api/integrations/status', a, {accountRead: async () => {throw Error('Unexpected database read');}}, {health: async () => [true, false, true]});
  assert.deepEqual(health, {emlax:true,bitrix24:false,finance:true});
  const s = snapshot('A'); s.db.applications = [{id:'APP-A'}];
  const overview = await readWorkspaceEndpoint('/api/integrations', a, {accountRead: async id => { assert.equal(id,a); return s; }}, {properties: async () => [{id:'EML-101'}]});
  assert.equal(overview.properties[0].id, 'EML-101'); assert.equal(overview.applications[0].id,'APP-A');
  const failed = await readWorkspaceEndpoint('/api/integrations', a, {accountRead: async () => s}, {properties: async () => { throw Error('down'); }});
  assert.equal(failed.emlaxError, 'Emlax mock is unavailable.');
});

 test('V12.9a payment history uses only the verified account snapshot and no mock/transaction', async () => {
  const one = snapshot('A'), two = snapshot('B');
  one.finance = [{id:'P1',reference:'A1',amountMinor:200,currency:'AZN',externalId:'hidden'}, {id:'P2',reference:'unknown',amountMinor:50,currency:'AZN'}];
  two.finance = [{id:'P3',reference:'B1',amountMinor:400,currency:'AZN'}];
  one.db.applications = [{id:'A1',payment:'Matched',customer:'private'}];
  two.db.applications = [{id:'B1',payment:'Needs review'}];
  const rows = new Map([[a,one],[b,two]]); let calls = 0;
  const store = { accountRead: async id => { calls++; return rows.get(id); }, accountTransaction: async () => {throw Error('Unexpected transaction');} };
  const external = new Proxy({}, {get(){throw Error('Unexpected mock request');}});
  const route = '/api/integrations/payment-history';
  assert.equal(isWorkspaceRead('GET',route),true);
  assert.equal(isWorkspaceRead('POST',route),false);
  const [x,y] = await Promise.all([readWorkspaceEndpoint(route,a,store,external),readWorkspaceEndpoint(route,b,store,external)]);
  assert.deepEqual(x,[{id:'P1',reference:'A1',amountMinor:200,currency:'AZN',match:'Matched'}, {id:'P2',reference:'unknown',amountMinor:50,currency:'AZN',match:'Unmatched'}]);
  assert.deepEqual(y,[{id:'P3',reference:'B1',amountMinor:400,currency:'AZN',match:'Needs review'}]);
  assert.equal(calls,2);
  assert.deepEqual(await readWorkspaceEndpoint(route,a,{accountRead:async()=>snapshot('empty')},external),[]);
 });
