import { engine } from './integrations.mjs';

// Only these verified-account GET endpoints may bypass the write queue.
const routes = new Set(['/api/policies', '/api/claims', '/api/customers', '/api/integrations', '/api/integrations/status', '/api/integrations/payment-history']);
export function isWorkspaceRead(method, path) {
  return method === 'GET' && routes.has(path);
}
export function workspaceCustomers(db) {
  const names = [...new Set([...db.policies.map(p => p.customer), ...(db.applications || []).map(a => a.customer)])];
  const added = db.customers || [];
  return [...added, ...names.filter(n => !added.some(c => c.name.toLowerCase() === n.toLowerCase()))
    .map(n => ({ id: 'seed-' + n, name: n, email: '', source: 'Insurance records' }))];
}
// Return only the fields needed by the payment history table. No external mock calls.
export function paymentHistory(payments, applications) {
  const matches = new Map();
  for (const application of applications) {
    if (!matches.has(application.id)) matches.set(application.id, application.payment);
  }
  return payments.map(p => ({ id: p.id, reference: p.reference, amountMinor: p.amountMinor, currency: p.currency, match: matches.get(p.reference) ?? 'Unmatched' }));
}
export async function readWorkspaceEndpoint(path, userId, storage, external) {
  if (!routes.has(path)) throw Error('Unsupported workspace read.');
  if (path === '/api/integrations/status') {
    const health = await external.health();
    return { emlax: health[0], bitrix24: health[1], finance: health[2] };
  }
  const snapshot = await storage.accountRead(userId);
  switch (path) {
    case '/api/integrations/payment-history': return paymentHistory(snapshot.finance, snapshot.db.applications || []);
    case '/api/policies': return snapshot.db.policies;
    case '/api/claims': return snapshot.db.claims;
    case '/api/customers': return workspaceCustomers(snapshot.db);
    case '/api/integrations': return engine({
      read: () => snapshot.db,
      commit: () => { throw Error('Read-only workspace snapshot.'); },
      external,
    }).overview();
    default: throw Error('Unsupported workspace read.');
  }
}
