import { catalog, normalize, queryTerms, validQuery } from './copilot-store.mjs';
import { estimate, types } from './domain.mjs';
const languages=['az','en','ru'];
const objectSchema=(properties,required)=>({type:'object',properties,required,additionalProperties:false});
const lang={type:'string',enum:languages};
export const tools=[
 {name:'search_insurance_knowledge',description:'Search the public educational InsureFlow catalog; no account data. Not legal or coverage advice.',inputSchema:objectSchema({question:{type:'string',minLength:1,maxLength:800},language:lang},['question','language']),annotations:{readOnlyHint:true,openWorldHint:false}},
 {name:'calculate_demo_premium',description:'Calculate an illustrative premium with the existing InsureFlow formula, not an actual insurer quote.',inputSchema:objectSchema({type:{type:'string',enum:types},coverage:{type:'number',minimum:100,maximum:1000000},months:{type:'integer',enum:[1,3,6,12]}},['type','coverage','months']),annotations:{readOnlyHint:true,openWorldHint:false}},
 {name:'list_insurance_products',description:'List the four demo products; no personal records.',inputSchema:objectSchema({language:lang},['language']),annotations:{readOnlyHint:true,openWorldHint:false}}
];
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const names={az:['Avtomobil','Əmlak','Səyahət','Sağlamlıq'],en:types,ru:['Автомобиль','Имущество','Путешествия','Здоровье']};
export function callPublicTool(name,args){
 switch(name){
 case 'search_insurance_knowledge': {
  if(!exact(args,['question','language'])||!validQuery(args.question)||!languages.includes(args.language))throw Error('Invalid tool arguments.');
  const q=normalize(args.question), terms=queryTerms(q); const l=args.language;
  const hits=catalog.map(e=>{const words=queryTerms(e.terms+' '+Object.values(e.title).join(' '));const title=normalize(e.title[l]);const score=terms.reduce((n,t)=>n+(words.includes(t)?3: t.length>=4&&words.some(w=>w.length>=4&&(w.startsWith(t)||t.startsWith(w)))?1.5:0),0)+(title.length>=4&&q.includes(title)?5:0);return {e,score}}).filter(h=>h.score>=3).sort((a,b)=>b.score-a.score||a.e.id.localeCompare(b.e.id)).slice(0,3).map(({e})=>({id:e.id,title:e.title[l],text:e.text[l],source:e.source,...(e.url?{url:e.url}:{})}));
  return {mode:'public-catalog',matches:hits};
 }
 case 'calculate_demo_premium':
  if(!exact(args,['type','coverage','months']))throw Error('Invalid tool arguments.');
  return {premium:estimate(args.type,args.coverage,args.months),currency:'AZN',illustrative:true};
 case 'list_insurance_products':
  if(!exact(args,['language'])||!languages.includes(args.language))throw Error('Invalid tool arguments.');
  return {products:types.map((type,i)=>({type,label:names[args.language][i]})),illustrative:true};
 default: throw Error('Unknown tool.');
 }
}
