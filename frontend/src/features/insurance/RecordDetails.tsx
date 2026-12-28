import { useRef, useState, type ReactNode, type ReactElement } from 'react'
import * as Tooltip from '@radix-ui/react-tooltip'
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

// Desktop preview only; the original click dialog remains unchanged.
export function RecordDetailPreview({ id, fields, children }: {
  id: string
  fields: readonly [string, ReactNode][]
  children: ReactElement
}) {
  const w = useUIWords()
  return (
    <Tooltip.Provider delayDuration={350} skipDelayDuration={0}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content className="if-detail-hover-preview" side="left" align="center" sideOffset={10} collisionPadding={16}>
            <div className="if-detail-hover-heading">
              <strong>{w('View details', 'Ətraflı bax', 'Подробнее')}</strong>
              <span>{id}</span>
            </div>
            <dl>{fields.map(([label, value], i) => <div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            <div className="if-detail-hover-hint">{w('Click to open', 'Açmaq üçün kliklə', 'Нажмите, чтобы открыть')}</div>
            <Tooltip.Arrow className="if-detail-hover-arrow" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}

export function RecordDetails({ id, fields }: { id: string; fields: readonly [string, ReactNode][] }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const w = useUIWords()
  return (
    <>
      <RecordDetailPreview id={id} fields={fields}>
      <Button ref={trigger} type="button" variant="outline" onClick={() => setOpen(true)}>
        <Eye size={16} aria-hidden="true" />{w('View details', 'Ətraflı bax', 'Подробнее')}
      </Button>
      </RecordDetailPreview>
      <Dialog open={open} onOpenChange={setOpen}>
        <RecordDetailContent id={id} fields={fields} onClose={() => setOpen(false)} onCloseAutoFocus={e => { e.preventDefault(); trigger.current?.focus() }} />
      </Dialog>
    </>
  )
}
