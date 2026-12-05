import { engine } from './integrations.mjs';

// Only these verified-account GET endpoints may bypass the write queue.
const routes = new Set(['/api/policies', '/api/claims', '/api/customers', '/api/integrations', '/api/integrations/status']);
export function isWorkspaceRead(method, path) {
  return method === 'GET' && routes.has(path);
}
export function workspaceCustomers(db) {
  const names = [...new Set([...db.policies.map(p => p.customer), ...(db.applications || []).map(a => a.customer)])];
  const added = db.customers || [];
  return [...added, ...names.filter(n => !added.some(c => c.name.toLowerCase() === n.toLowerCase()))
    .map(n => ({ id: 'seed-' + n, name: n, email: '', source: 'Insurance records' }))];
}
export async function readWorkspaceEndpoint(path, userId, storage, external) {
  if (!routes.has(path)) throw Error('Unsupported workspace read.');
  if (path === '/api/integrations/status') {
    const health = await external.health();
    return { emlax: health[0], bitrix24: health[1], finance: health[2] };
  }
  const snapshot = await storage.accountRead(userId);
  switch (path) {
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
