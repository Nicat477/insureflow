import {createHash} from 'node:crypto';
const languages=['az','en','ru'];
const hosts=new Set(['www.cbar.az','cbar.az','e-qanun.az','frameworks.e-qanun.az','isb.az','www.isb.az','www.iais.org','iais.org','asa.az','www.asa.az']);
export function trustedSourceUrl(raw){try{const u=new URL(raw);return u.protocol==='https:'&&hosts.has(u.hostname)&&!u.username&&!u.password&&!u.port&&!u.hash}catch{return false}}
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
export const contentHash=e=>createHash('sha256').update(JSON.stringify(languages.map(l=>[norm(e.title[l]),norm(e.text[l])]))).digest('hex');
const clean=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(s);
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function validateSupplement(entries,base=[]){
 if(!Array.isArray(entries)||!Array.isArray(base)||base.length+entries.length>2000)throw Error('Expected reviewed array; maximum 2000 total topics');
 const ids=new Set(base.map(e=>e.id)), hashes=new Set(base.map(contentHash)), byLang=new Map(languages.map(l=>[l,new Set(base.map(e=>norm(e.text[l])))]));
 for(const e of entries){
  if(!e||!/^v9-[a-z0-9-]{1,75}$/.test(e.id)||ids.has(e.id)||!['general','official'].includes(e.source)||!clean(e.terms,600))throw Error('Invalid or duplicate V9 topic: '+e?.id);
  for(const l of languages)if(!clean(e.title?.[l],180)||!clean(e.text?.[l],1100)||byLang.get(l).has(norm(e.text[l])))throw Error('Missing/duplicate translation: '+e.id+' '+l);
  const meta=e.meta;
  if(!meta||!clean(meta.category,60)||!date(meta.reviewedOn)||meta.kind!==(e.source==='official'?'source-summary':'educational-note'))throw Error('Missing review metadata: '+e.id);
  if(e.source==='official'&&(!trustedSourceUrl(e.url)||!clean(meta.sourceId,100)||!clean(meta.publisher,180)||!clean(meta.section,180)||!clean(meta.version,150)||!languages.includes(meta.sourceLanguage)))throw Error('Invalid official source metadata: '+e.id);
  if(e.source==='general'&&e.url)throw Error('Educational note must not present unreviewed official source: '+e.id);
  const hash=contentHash(e);if(hashes.has(hash))throw Error('Duplicate content: '+e.id);
  ids.add(e.id);hashes.add(hash);for(const l of languages)byLang.get(l).add(norm(e.text[l]));
 }
 return entries;
}
export function supplementBlock(entries){return '// V9_SUPPLEMENT_START\nconst supplementalKnowledge: Entry[] = '+JSON.stringify(entries,null,2)+'\n// V9_SUPPLEMENT_END'}
export function updateFrontend(text,entries){const re=/\/\/ V9_SUPPLEMENT_START\n[\s\S]*?\n\/\/ V9_SUPPLEMENT_END/g;if([...text.matchAll(re)].length!==1)throw Error('V9 frontend marker not found or duplicated');return text.replace(re,()=>supplementBlock(entries));}
