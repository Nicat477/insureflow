import { connectPostgres } from './postgres-store.mjs';
import { localEnabled } from './copilot-rag.mjs';
let store;
try{
  if(!localEnabled(process.env))throw Error('Local AI is disabled');
  store=await connectPostgres();
  const count=await store.initSemantic();
  console.log(`Semantic index ready: ${count} multilingual embeddings.`);
}catch(e){console.error('Semantic indexing failed. Check local Ollama models, COPILOT_LOCAL_AI=1, V3 migration and pgvector. Code: '+(/^[A-Z0-9_]+$/.test(e.code||'')?e.code:'UNKNOWN'));process.exitCode=1;}finally{if(store)await store.close();}
