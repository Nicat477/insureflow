// Offline, explicitly reviewed entries only. No network or LLM calls.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {fileURLToPath} from 'node:url';
import {validateSupplement,updateFrontend} from './copilot-kb-v9.mjs';
try{
 const args=process.argv.slice(2), file=args.find(a=>!a.startsWith('--'));
 if(!file||args.filter(a=>!a.startsWith('--')).length!==1||args.some(a=>a.startsWith('--')&&a!=='--dry-run'))throw Error('Usage: node backend/server/copilot-kb-import.mjs reviewed.json [--dry-run] (from any directory)');
 if(fs.statSync(file).size>12*1024*1024)throw Error('Import file too large');
 const server=path.dirname(fileURLToPath(import.meta.url)), root=path.resolve(server,'../..');
 const data=path.join(server,'copilot-knowledge-v9.json'),front=path.join(root,'frontend/src/features/copilot/knowledge.ts');
 const base=JSON.parse(fs.readFileSync(path.join(server,'copilot-knowledge.json'),'utf8'));
 const before=fs.readFileSync(data,'utf8'),oldFront=fs.readFileSync(front,'utf8').replace(/\r\n/g,'\n');
 const current=validateSupplement(JSON.parse(before),base);
 if(updateFrontend(oldFront,current)!==oldFront)throw Error('Existing frontend and backend supplements differ. Resolve before import.');
 const incoming=JSON.parse(fs.readFileSync(file,'utf8'));if(!Array.isArray(incoming)||!incoming.length)throw Error('Import must be a nonempty array');
 const entries=validateSupplement([...current,...incoming],base), nextFront=updateFrontend(oldFront,entries);
 console.log(`Adding ${incoming.length} reviewed topics. Total: ${base.length+entries.length}; vectors: ${(base.length+entries.length)*3}.`);
 if(args.includes('--dry-run')){console.log('Dry run passed.');process.exit(0)}
 const backup=fs.mkdtempSync(path.join(os.tmpdir(),'insureflow-kb-import-'));fs.writeFileSync(path.join(backup,'copilot-knowledge-v9.json'),before);fs.writeFileSync(path.join(backup,'knowledge.ts'),oldFront);
 try{fs.writeFileSync(data,JSON.stringify(entries,null,2)+'\n');fs.writeFileSync(front,nextFront);}catch(e){fs.writeFileSync(data,before);fs.writeFileSync(front,oldFront);throw e}
 console.log('Imported. Backup: '+backup+'\nRe-run copilot:init and copilot:embed, and rebuild frontend.');
}catch(e){console.error(e.message);process.exitCode=1;}
