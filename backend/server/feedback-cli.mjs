import { connectPostgres } from './postgres-store.mjs';
let store;
try { store=await connectPostgres(); await store.initializeFeedback(); console.log('Feedback database ready. Existing feedback and workspace data preserved.'); }
catch { console.error('Feedback initialization failed. Check database connection, certificate and schema permissions.'); process.exitCode=1; }
finally { if(store) await store.close(); }
