import { useRef, useState, type ReactNode } from 'react'
import { Eye, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useUIWords } from './FrontendStates'

type RecordDetailContentProps = {
  id: string
  fields: readonly [string, ReactNode][]
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
}

// Shared by AdvancedTable (Customers/Claims) and RecordDetails (Policies).
export function RecordDetailContent({ id, fields, onClose, onCloseAutoFocus }: RecordDetailContentProps) {
  const w = useUIWords()
  const close = w('Close', 'Bağla', 'Закрыть')
  return (
    <DialogContent className="if-v127-detail-panel" showCloseButton={false} onCloseAutoFocus={onCloseAutoFocus}>
      <div className="if-v128-detail-heading">
        <DialogTitle>{w('View details', 'Ətraflı bax', 'Подробнее')}</DialogTitle>
        <DialogDescription>{id}</DialogDescription>
        <Button className="if-v128-detail-mobile-close" type="button" size="icon" variant="ghost" aria-label={close} onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </Button>
      </div>
      <dl className="if-v128-detail-fields">
        {fields.map(([label, value], i) => (
          <div key={i}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <Button className="if-v128-detail-footer-close" type="button" variant="outline" onClick={onClose}>{close}</Button>
    </DialogContent>
  )
}

export function RecordDetails({ id, fields }: { id: string; fields: readonly [string, ReactNode][] }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const w = useUIWords()
  return (
    <>
      <Button ref={trigger} type="button" variant="outline" onClick={() => setOpen(true)}>
        <Eye size={16} aria-hidden="true" />{w('View details', 'Ətraflı bax', 'Подробнее')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <RecordDetailContent id={id} fields={fields} onClose={() => setOpen(false)} onCloseAutoFocus={e => { e.preventDefault(); trigger.current?.focus() }} />
      </Dialog>
    </>
  )
}
