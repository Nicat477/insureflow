import { useRef, useState, type ReactNode } from 'react'
import { Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useUIWords } from './FrontendStates'
export function RecordDetails({id,fields}:{id:string;fields:readonly [string,ReactNode][]}){
 const [open,setOpen]=useState(false);const trigger=useRef<HTMLButtonElement>(null);const w=useUIWords();const label=w('View details','Ətraflı bax','Подробнее')
 return <><Button ref={trigger} type="button" variant="outline" onClick={()=>setOpen(true)}><Eye size={16} aria-hidden="true"/>{label}</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent className="if-v127-detail-panel" showCloseButton={false} onCloseAutoFocus={(e:Event)=>{e.preventDefault();trigger.current?.focus()}}><DialogTitle>{label}</DialogTitle><DialogDescription>{id}</DialogDescription><dl>{fields.map(([label,value],i)=><div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><Button type="button" variant="outline" onClick={()=>setOpen(false)}>{w('Close','Bağla','Закрыть')}</Button></DialogContent></Dialog></>
}
