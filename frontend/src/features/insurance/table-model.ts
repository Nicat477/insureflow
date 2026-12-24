export type SortValue = string | number
export function sortRecords<T extends {values:readonly SortValue[]}>(rows:readonly T[],column:number,direction:'asc'|'desc',locale:string):T[]{
 const collator=new Intl.Collator(locale,{numeric:true,sensitivity:'base'})
 return [...rows].sort((a,b)=>{const x=a.values[column],y=b.values[column];const diff=typeof x==='number'&&typeof y==='number'?x-y:collator.compare(String(x??''),String(y??''));return direction==='asc'?diff:-diff})
}
export function pageRecords<T>(rows:readonly T[],page:number,size:number){const total=Math.max(1,Math.ceil(rows.length/size));const current=Math.min(Math.max(0,page),total-1);return {total,current,rows:rows.slice(current*size,(current+1)*size)}}
