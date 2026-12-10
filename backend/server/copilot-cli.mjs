import { connectPostgres } from './postgres-store.mjs';
let store;
try { store=await connectPostgres(); const count=await store.initCopilot(); const result=await store.searchCopilot('Franşiza nədir?'); if(result[0]?.id!=='deductible')throw Error('Search smoke test failed'); console.log(`Copilot database ready: ${count} topics. Search smoke test PASS.`); }
catch(e){ console.error('Copilot database setup failed. Check existing database configuration and enable vector in Supabase Database > Extensions if needed. Code: '+(/^[A-Z0-9_]+$/.test(e.code||'')?e.code:'UNKNOWN')); process.exitCode=1; }
finally{if(store)await store.close();}
