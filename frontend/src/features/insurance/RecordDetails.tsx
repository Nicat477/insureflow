import { useRef, useState, type ReactNode } from 'react'
import { Eye, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useUIWords } from './FrontendStates'
export function RecordDetails({id,fields}:{id:string;fields:readonly [string,ReactNode][]}){
 const [open,setOpen]=useState(false);const trigger=useRef<HTMLButtonElement>(null);const w=useUIWords();const label=w('View details','Ətraflı bax','Подробнее')
 return <><Button ref={trigger} type="button" variant="outline" onClick={()=>setOpen(true)}><Eye size={16} aria-hidden="true"/>{label}</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent className="if-v127-detail-panel" showCloseButton={false} onCloseAutoFocus={(e:Event)=>{e.preventDefault();trigger.current?.focus()}}><div className="if-v128-detail-heading"><DialogTitle>{label}</DialogTitle><DialogDescription>{id}</DialogDescription><Button className="if-v128-detail-mobile-close" type="button" size="icon" variant="ghost" aria-label={w('Close','Bağla','Закрыть')} onClick={()=>setOpen(false)}><X size={21} aria-hidden="true"/></Button></div><dl>{fields.map(([label,value],i)=><div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><Button type="button" variant="outline" onClick={()=>setOpen(false)}>{w('Close','Bağla','Закрыть')}</Button></DialogContent></Dialog></>
}
