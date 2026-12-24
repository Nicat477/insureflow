import { previewRead, previewAction, previewQueryKey } from '@/features/guest/preview-boundary'
import { useGuestPreview, SampleDataLabel } from '@/features/guest/GuestPreviewProvider'
import { readSample } from '@/features/guest/sample-data'
import { workspaceQueryOptions } from './query-options'
import { RedesignTilesV11 } from './RedesignTilesV11'
import { PanoramaV2 } from './PanoramaV2'
import { useLocale, currentText, currentError } from '@/i18n/locale'
import { toast } from 'sonner'
import type { ReactNode } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { EmptyState, QueryErrorState, WorkspaceSkeleton } from './FrontendStates'
export function Heading({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  const { t } = useLocale()
  const guest = useGuestPreview()
  return (
    <>
      {title === 'Dashboard' && <PanoramaV2 afterHero={<RedesignTilesV11 />} />}
      <header className="if-heading">
      <div>
        <p className="if-eyebrow">{t("INSUREFLOW / OPERATIONS")}</p>
        {guest && title === 'Dashboard' ? <h1 className="if-sample-data-heading"><span>{t(title)}</span><SampleDataLabel /></h1> : <h1>{t(title)}</h1>}
        <p>{t(description)}</p>
      </div>
      {action}
    </header>
    </>
  )
}
export function Panel({
  title,
  description,
  children,
  sampleData = false,
}: {
  title: string
  description?: string
  children: ReactNode
  sampleData?: boolean
}) {
  const { t } = useLocale()
  const guest = useGuestPreview()
  return (
    <section className="if-panel">
      {guest && sampleData ? <h2 className="if-sample-data-heading"><span>{t(title)}</span><SampleDataLabel /></h2> : <h2>{t(title)}</h2>}
      {description && <p className="if-muted mb-4">{t(description)}</p>}
      {children}
    </section>
  )
}
export function Status({ value }: { value: string }) {
  const { t } = useLocale()
  const tone = [
    'Active',
    'Approved',
    'Synced',
    'Paid',
    'Policy issued',
    'Matched',
    'Connected',
    'Reserved',
  ].includes(value)
    ? 'good'
    : ['Failed', 'Rejected', 'Needs review', 'Unavailable'].includes(value)
      ? 'bad'
      : ['Pending', 'Awaiting payment', 'In review', 'Unmatched'].includes(
            value,
          )
        ? 'wait'
        : 'neutral'
  return <span className={'if-status ' + tone}>{t(value)}</span>
}
export function Table({
  headers,
  rows,
  empty = 'No records found.',
}: {
  headers: string[]
  rows: { id: string; cells: ReactNode[] }[]
  empty?: string
}) {
  const { t } = useLocale()
  return rows.length ? (
    <div className="if-table-wrap">
      <table className="if-table" role="table">
        <thead role="rowgroup">
          <tr role="row">
            {headers.map((h) => (
              <th role="columnheader" scope="col" key={h}>
                {t(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((r) => (
            <tr key={r.id} role="row">
              {r.cells.map((c, i) => (
                <td role="cell" key={i} data-label={t(headers[i] ?? '')}><div className="if-v2-cell">{c}</div></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <EmptyState message={t(empty)}/>
  )
}
export function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  const { t } = useLocale()
  return (
    <label className="if-field">
      <span>{t(label)}</span>
      {children}
    </label>
  )
}
export function ErrorMessage({ error }: { error: unknown }) {
  const { errorText } = useLocale()
  return error ? (
    <p role="alert" className="if-error">
      {error instanceof Error
        ? errorText(error.message)
        : errorText('Something went wrong. Please retry.')}
    </p>
  ) : null
}
export function QueryState({
  loading,
  error,
  retry,
}: {
  loading: boolean
  error: unknown
  retry: () => void
}) {
  const { errorText } = useLocale()
  return loading ? <WorkspaceSkeleton/> : error ? <QueryErrorState message={errorText(error instanceof Error?error.message:'Something went wrong. Please retry.')} retry={retry}/> : null
}
export function useData<T>(key: string, fn: () => Promise<T>) {
  const guest = useGuestPreview()
  return useQuery<T>({
    queryKey: previewQueryKey(!!guest, key),
    queryFn: previewRead(!!guest, fn, () => readSample<T>(key)),
    ...workspaceQueryOptions,
    ...(guest ? { initialData: () => readSample<T>(key), staleTime: Infinity, gcTime: 0, networkMode: 'always' as const } : {}),
  })
}
// Report business outcomes, not just an HTTP 200 response.
function notifyOutcome(result: unknown, variables: unknown, message: string) {
  const data = result && typeof result === 'object' ? result as Record<string, unknown> : {}
  const input = variables && typeof variables === 'object' ? variables as Record<string, unknown> : {}
  const success = (key: string) => toast.success(currentText(key))
  const warn = (key: string) => toast.warning(currentText(key))
  if (message === 'CRM failure simulated. Retry from applications.') {
    if (data.crm === 'Failed') warn(message)
    else toast.info(currentText('CRM response received. Check the current status.'))
    return
  }
  switch (input.action) {
    case 'sync':
      if (data.crm === 'Synced') success('CRM synchronized successfully.')
      else toast.error(currentText('CRM synchronization failed. Please retry.'))
      return
    case 'payment': {
      const scenario = (input.data as { scenario?: string } | undefined)?.scenario
      if (scenario === 'wrong' || scenario === 'duplicate') warn('Test payment created. Verify the payment before issuing a policy.')
      else success('Demo payment created successfully.')
      return
    }
    case 'reconcile':
      if (data.payment === 'Matched') success('Payment matched successfully.')
      else if (data.payment === 'Needs review') warn('Payment requires review. Check the amount or duplicates.')
      else warn('No matching payment found.')
      return
    case 'issue':
      if (data.status === 'Policy issued') success('Policy issued successfully.')
      else toast.info(currentText('Request processed. Check the updated status above.'))
      return
    case 'reset-payment': success('Incorrect demo payment cleared.'); return
    default: success(message)
  }
}
export function useAction<T, V>(fn: (value: V) => Promise<T>, message = 'Operation completed successfully.', affectedKeys?: readonly string[], guestFn?: (value: V) => Promise<T>) {
  const qc = useQueryClient()
  const guest = useGuestPreview()
  const mutation = useMutation<T, Error, V>({
    mutationFn: previewAction(!!guest, fn, guestFn),
    ...(guest ? { networkMode: 'always' as const } : {}),
    onError: (error:Error) => { toast.error(currentError(error.message)) },
    onSuccess: (data, variables) => {
      notifyOutcome(data, variables, message)
      if (guest) return
      // Quote estimates do not change workspace data. Writes refresh only affected records.
      if (affectedKeys) return Promise.all(affectedKeys.map(key => qc.invalidateQueries({ queryKey: ['insurance', key], exact: true })))
      return qc.invalidateQueries({ queryKey: ['insurance'] })
    },
  })
  if (!guest || guestFn) return mutation
  // No real mutation, success callback, cache invalidation or private API in preview.
  const mutate: typeof mutation.mutate = () => guest.requestAuth()
  const mutateAsync: typeof mutation.mutateAsync = async () => { guest.requestAuth(); throw new Error('Authentication required') }
  return { ...mutation, mutate, mutateAsync }
}
