export const limits = {contrast:3,text:4,spacing:3,line:3,alignment:3,links:2,headings:2,motion:1,images:1,readable:2,cursor:2,guide:2,mask:2,warm:3,saturation:3,hints:1,alt:1,magnify:3,mute:1} as const
export type Key=keyof typeof limits
export type Preferences=Record<Key,number>
export const keys=Object.keys(limits) as Key[]
export const defaults=Object.fromEntries(keys.map(k=>[k,0])) as Preferences
export const storageKey='insureflow.accessibility.v2'
export function normalize(value:unknown):Preferences{
 const out={...defaults};if(!value||typeof value!=='object'||Array.isArray(value))return out
 const source=value as Record<string,unknown>
 for(const k of keys){if(!Object.prototype.hasOwnProperty.call(source,k))continue;const v=source[k];if(typeof v==='boolean')out[k]=v?1:0;else if(typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=limits[k])out[k]=v}
 if(out.mask)out.guide=0;return out
}
export function toggle(p:Preferences,k:Key):Preferences{const next={...p,[k]:(p[k]+1)%(limits[k]+1)};if(k==='guide'&&next.guide)next.mask=0;if(k==='mask'&&next.mask)next.guide=0;return normalize(next)}
export function load(storage:Pick<Storage,'getItem'>):Preferences{try{return normalize(JSON.parse(storage.getItem(storageKey)??storage.getItem('insureflow.accessibility.v1')??'null'))}catch{return {...defaults}}}
export function save(storage:Pick<Storage,'setItem'>,p:Preferences){try{storage.setItem(storageKey,JSON.stringify(normalize(p)))}catch{/* storage unavailable */}}
export function applyPreferences(root:HTMLElement,p:Preferences){for(const k of keys){const attr='data-if-a11y-'+k;if(p[k])root.setAttribute(attr,String(p[k]));else root.removeAttribute(attr)}}
