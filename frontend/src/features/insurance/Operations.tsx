import { AdvancedTable, type AdvancedRow } from './AdvancedTable'
import { useGuestPreview } from '@/features/guest/GuestPreviewProvider'
import { estimatePremium } from '@/features/guest/guest-policy'
import { PanoramaV2 } from './PanoramaV2'
// if-premium-experience-v1
import { PremiumPropertyGrid } from './PremiumGallery'
import { useExperienceWords } from './WorkspaceExperience'
import { useLocale } from '@/i18n/locale'
import { useState } from 'react'
import { ProductPhoto, IntegrationBrand, WorkflowProgress } from './Visuals'
import { ProductTiles, PolicyLibrary, ClaimStage, PropertyExplorer, ReservationPreview } from './Redesign'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { api } from './api'
import { integrations } from './integrationApi'
import type { Action, Application } from './integrationApi'
import { products, claimStatuses } from './types'
import type { Product, ClaimStatus } from './types'
import {
  Heading,
  Panel,
  Table,
  Status,
  Field,
  ErrorMessage,
  QueryState,
  useData,
  useAction,
} from './ui'

export function Customers() {
  const guest = useGuestPreview()
  const { t } = useLocale()
  const q = useData('customers', api.customers),
    [search, setSearch] = useState(''),
    [name, setName] = useState(''),
    [email, setEmail] = useState(''),
    [open, setOpen] = useState(false),
    [validationError,setValidationError]=useState(false)
  const {language}=useLocale()
  const add = useAction((v: { name: string; email: string }) =>
    api.createCustomer(v.name, v.email),
    'Customer saved.',
    ['customers'],
  )
  return (
    <>
      <Heading
        title="Customers"
        description="View customer records and add fictional demo contacts."
        action={
          <Button onClick={() => guest ? guest.requestAuth() : setOpen(!open)}>
            {open ? t("Close form") : t("+ Add customer")}
          </Button>
        }
      />
      {open && (
        <Panel title="New customer">
          <form
            className="if-form"
            onSubmit={(e) => {
              e.preventDefault()
              if(add.isPending)return
              if(name.trim().length<2){setValidationError(true);return}
              setValidationError(false)
              add.mutate(
                { name:name.trim(), email:email.trim() },
                {
                  onSuccess: () => {
                    setName('')
                    setEmail('')
                    setOpen(false)
                  },
                },
              )
            }}
          >
            <div className="if-form-row">
              <Field label="Full name">
                <input
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  autoComplete="name"
                  aria-invalid={validationError||undefined}
                  aria-describedby={validationError?'if-v127-name-error':undefined}
                  onChange={(e) => {setName(e.target.value);setValidationError(false)}}
                />
              </Field>
              <Field label="Email (optional)">
                <input
                  type="email"
                  autoComplete="email"
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
            </div>
            {validationError&&<p id="if-v127-name-error" role="alert" className="if-error">{language==='az'?'Ad ən azı 2 simvol olmalıdır.':language==='ru'?'Имя должно содержать не менее 2 символов.':'Enter at least 2 characters for the name.'}</p>}
            <ErrorMessage error={add.error} />
            <div>
              <Button disabled={add.isPending} type="submit">
                {add.isPending ? t("Saving…") : t("Save customer")}
              </Button>
            </div>
          </form>
        </Panel>
      )}
      {add.isSuccess && (
        <p role="status" className="if-notice">{t("Customer saved.")}</p>
      )}
      <Panel sampleData title="Customer directory">
        <div className="if-toolbar">
          <input
            className="if-search"
            aria-label={t("Search customers")}
            placeholder={t("Search customers…")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <QueryState
          loading={q.isPending}
          error={q.error}
          retry={() => void q.refetch()}
        />
        {q.data && (
          <AdvancedTable
            sortable={[0,1,2]}
            headers={['Name', 'Email', 'Source']}
            rows={q.data
              .filter((c) =>
                [c.name, c.email]
                  .join(' ')
                  .toLocaleLowerCase()
                  .includes(search.toLocaleLowerCase()),
              )
              .map((c):AdvancedRow => ({
                id: c.id,
                values:[c.name,c.email,t(c.source)],
                details:[['Name',c.name],['Email',c.email||'—'],['Source',t(c.source)]],
                cells: [<span className="if-v6-customer"><span aria-hidden="true" className="if-v6-avatar">{c.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('')}</span>{c.name}</span>, c.email || '—', t(c.source)],
              }))}
          />
        )}
      </Panel>
    </>
  )
}
const insuranceTabs = [
  ['/policies', 'Policies'],
  ['/calculator', 'Calculator'],
  ['/applications', 'Applications'],
  ['/properties', 'Properties'],
] as const
export type InsuranceTab = (typeof insuranceTabs)[number][0]
export function InsuranceWorkspace({ tab }: { tab: InsuranceTab }) {
  const { t } = useLocale()
  return (
    <>
      <Heading
        title="Insurance"
        description="Manage policies, calculate premiums and issue property insurance."
      />
      <nav aria-label={t("Insurance sections")} className="if-tabs">
        {insuranceTabs.map(([path, label]) => (
          <Link
            key={path}
            to={path}
            aria-current={tab === path ? 'page' : undefined}
            className="if-tab"
          >
            {t(label)}
          </Link>
        ))}
      </nav>
      {tab === '/policies' ? (
        <Policies />
      ) : tab === '/calculator' ? (
        <Calculator />
      ) : tab === '/properties' ? (
        <Properties />
      ) : (
        <Applications />
      )}
    </>
  )
}
function Policies() {
  const { t } = useLocale()
  const q = useData('policies', api.policies),
    [search, setSearch] = useState(''),
    [status, setStatus] = useState('All')
  return (
    <Panel
      sampleData title="Policies"
      description="All issued and existing demo insurance records."
    >
      <div className="if-toolbar">
        <input
          className="if-search"
          aria-label={t("Search policies")}
          placeholder={t("Search policy, customer or product…")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="if-select max-w-40"
          aria-label={t("Filter policy status")}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {['All', 'Active', 'Pending', 'Expired'].map((s) => (
            <option key={s} value={s}>{t(s)}</option>
          ))}
        </select>
        <Button asChild variant="outline">
          <Link to="/applications">{t("New application")}</Link>
        </Button>
      </div>
      <QueryState
        loading={q.isPending}
        error={q.error}
        retry={() => void q.refetch()}
      />
      {q.data && (
        <PolicyLibrary items={q.data
            .filter(
              (p) =>
                (status === 'All' || p.status === status) &&
                [p.id, p.customer, p.type, t(p.type)]
                  .join(' ')
                  .toLocaleLowerCase()
                  .includes(search.toLocaleLowerCase()),
            )} />
      )}
    </Panel>
  )
}
function Calculator() {
  const { t, money, months: monthLabel } = useLocale()
  const [type, setType] = useState<Product>(() => { const hash = window.location.hash.slice(1).replace(/^product-/, ''); return products.find(p => p === hash) ?? 'Property' }),
    [coverage, setCoverage] = useState('100000'),
    [months, setMonths] = useState('12')
  const quote = useAction(
    (v: { type: Product; coverage: number; months: number }) =>
      api.quote(v.type, v.coverage, v.months),
    'Premium calculated successfully.',
    [],
    async (v) => {
      const premium = estimatePremium(v.type, v.coverage, v.months)
      if (premium === null) throw new Error('Enter a valid coverage amount and period.')
      return { premium, currency: 'AZN', illustrative: true }
    },
  )
  return (
    <>
    <ProductTiles value={type} onSelect={product => { setType(product); quote.reset() }} />
    <div className="if-grid">
      <Panel
        title="Premium calculator"
        description="Estimate a premium with three simple fields."
      >
        <form
          className="if-form"
          onSubmit={(e) => {
            e.preventDefault()
            quote.mutate({
              type,
              coverage: Number(coverage),
              months: Number(months),
            })
          }}
        >
          <Field label="Insurance product">
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value as Product)
                quote.reset()
              }}
            >
              {products.map((p) => (
                <option key={p} value={p}>{t(p)}</option>
              ))}
            </select>
          </Field>
          <Field label="Coverage amount (AZN)">
            <input
              type="number"
              min={100}
              max={1000000}
              step="0.01"
              required
              value={coverage}
              onChange={(e) => {
                setCoverage(e.target.value)
                quote.reset()
              }}
            />
          </Field>
          <Field label="Coverage amount (AZN)">
            <input type="range" min={100} max={1000000} step={100} value={Math.max(100, Math.min(1000000, Number(coverage) || 100))} onChange={e => { setCoverage(e.target.value); quote.reset() }} />
          </Field>
          <Field label="Coverage period">
            <select
              value={months}
              onChange={(e) => {
                setMonths(e.target.value)
                quote.reset()
              }}
            >
              {[1, 3, 6, 12].map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
          </Field>
          <ErrorMessage error={quote.error} />
          <Button disabled={quote.isPending} type="submit">
            {quote.isPending ? t("Calculating…") : t("Calculate premium")}
          </Button>
        </form>
      </Panel>
      <Panel title="Estimated premium">
        <ProductPhoto product={type} />
        <p className="if-v115-context-note">{t("Demo estimate")}</p>
        <p className="if-amount my-5" aria-live="polite">
          {quote.data ? money(quote.data.premium) : '—'}
        </p>
        <p className="if-muted mb-4">{t("Property reservations can be turned into applications through the Emlax demo.")}</p>
        <Button asChild variant="outline">
          <Link to="/applications">{t("Go to applications")}</Link>
        </Button>
      </Panel>
    </div>
    </>
  )
}
function Properties() {
  const { t, money, language } = useLocale()
  const q = useData('integrations', integrations.load)
  const [view, setView] = useState<'grid' | 'table' | 'map'>('grid')
  return (
    <Panel
      sampleData title="Property reservations"
      description="Read-only reservations from the simulated Emlax API."
    >
      <PanoramaV2 property/>
      <QueryState
        loading={q.isPending}
        error={q.error}
        retry={() => void q.refetch()}
      />
      {q.data && (
        <>
          {q.data.emlaxError && (
            <ErrorMessage error={new Error(q.data.emlaxError)} />
          )}
          <div id="property-reservations" className="if-v6-view-switch" role="group" aria-label={t('Property view')}>
            <Button type="button" variant={view === 'grid' ? 'default' : 'outline'} aria-pressed={view === 'grid'} onClick={() => setView('grid')}>{t('Grid view')}</Button>
            <Button type="button" variant={view === 'table' ? 'default' : 'outline'} aria-pressed={view === 'table'} onClick={() => setView('table')}>{t('Table view')}</Button>
            <Button type="button" variant={view === 'map' ? 'default' : 'outline'} aria-pressed={view === 'map'} onClick={() => setView('map')}>{language === 'az' ? 'Demo xəritə' : language === 'ru' ? 'Демо-карта' : 'Demo map'}</Button>
          </div>
          {view === 'map' ? <PropertyExplorer items={q.data.properties} applications={q.data.applications}/> : view === 'grid' ? (
            <PremiumPropertyGrid items={q.data.properties} applications={q.data.applications}/>
          ) : (<Table
            headers={['Property', 'Customer', 'Value', 'Status']}
            rows={q.data.properties.map((p) => ({
              id: p.id,
              cells: [
                p.unit,
                p.customer,
                money(p.value),
                <Status value={p.status} />,
              ],
            }))}
          />)}
          <Button asChild className="mt-4">
            <Link to="/applications">{t("Create insurance application")}</Link>
          </Button>
        </>
      )}
    </Panel>
  )
}
function Applications() {
  const guest = useGuestPreview()
  const { t, money } = useLocale()
  const q = useData('integrations', integrations.load),
    [property, setProperty] = useState(() => window.location.hash.startsWith('#property-') ? window.location.hash.slice(10) : ''),
    [key, setKey] = useState(() => crypto.randomUUID()),
    [selected, setSelected] = useState(''),
    [scenario, setScenario] = useState('exact')
  const create = useAction((v: { property: string; key: string }) =>
      integrations.create(v.property, v.key),
      'Application created successfully.',
    ),
    act = useAction((v: { id: string; action: Action; data?: object }) =>
      integrations.action(v.id, v.action, v.data),
    )
  // if-application-selection-stability-v1
  const busy = create.isPending || act.isPending
  const a = property ? undefined : q.data?.applications.find((x) => x.id === selected),
    available =
      q.data?.properties.filter(
        (p) =>
          p.status === 'Reserved' &&
          !q.data?.applications.some((x) => x.propertyId === p.id),
      ) ?? []
  const action = (app: Application, action: Action, data?: object) => {
    if (busy || !a || a.id !== app.id) return
    act.mutate({ id: app.id, action, data })
  }
  return (
    <>
      <QueryState
        loading={q.isPending}
        error={q.error}
        retry={() => void q.refetch()}
      />
      {q.data && (
        <>
          <Panel
            sampleData title="New property insurance"
            description="Choose an Emlax reservation. The application and premium are created automatically."
          >
            {q.data.emlaxError && (
              <ErrorMessage error={new Error(q.data.emlaxError)} />
            )}
            <form
              className="if-form"
              onSubmit={(e) => {
                e.preventDefault()
                if (busy || !available.some(p => p.id === property)) return
                create.mutate(
                  { property, key },
                  {
                    onSuccess: (app) => {
                      setSelected(app.id)
                      setProperty('')
                      setKey(crypto.randomUUID())
                      setScenario('exact')
                      act.reset()
                    },
                  },
                )
              }}
            >
              <Field label="Reserved property">
                <select
                  required
                  value={property}
                  disabled={busy}
                  onChange={(e) => {
                    if (busy) return
                    setProperty(e.target.value)
                    setSelected('')
                    setScenario('exact')
                    create.reset()
                    act.reset()
                    setKey(crypto.randomUUID())
                  }}
                >
                  <option value="">{t("Select a reservation")}</option>
                  {available.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.unit} — {p.customer}
                    </option>
                  ))}
                </select>
              </Field>
              {available.filter(p => p.id === property).map(p => <ReservationPreview key={p.id} property={p}/>)}
              {!available.length && (
                <p className="if-muted">{t("No unused reservations are available.")}</p>
              )}
              <ErrorMessage error={create.error} />
              <div>
                <Button type={guest ? "button" : "submit"} onClick={guest ? guest.requestAuth : undefined} disabled={!guest && (!available.some(p => p.id === property) || busy)}>
                  {create.isPending ? t("Creating…") : t("Create application")}
                </Button>
              </div>
            </form>
          </Panel>
          <Panel sampleData title="Applications">
            <Table
              headers={[
                'Application',
                'Customer',
                'Premium',
                'Status',
                'Action',
              ]}
              rows={q.data.applications.map((x) => ({
                id: x.id,
                cells: [
                  x.id,
                  x.customer,
                  money(x.premiumMinor / 100),
                  <Status value={x.status} />,
                  <Button
                    size="sm"
                    variant={a?.id === x.id ? 'secondary' : 'outline'}
                    disabled={busy}
                    onClick={() => {
                      if (busy) return
                      setProperty('')
                      setKey(crypto.randomUUID())
                      setSelected(x.id)
                      create.reset()
                      act.reset()
                      setScenario('exact')
                    }}
                  >
                    {a?.id === x.id ? t("Selected") : t("View")}
                  </Button>,
                ],
              }))}
              empty="Create a property application to begin."
            />
          </Panel>
          {a && (
            <Panel
              sampleData title={`${t('Application')} ${a.id}`}
              description={`${a.customer} · ${a.unit} · ${money(a.premiumMinor / 100)}`}
            >
              <WorkflowProgress crm={a.crm} payment={a.payment} status={a.status} />
              <div className="if-card-list">
                <div className="if-step">
                  <div className="flex justify-between gap-2">
                    <h3>{t("1. Sync customer with CRM")}</h3>
                    <Status value={a.crm} />
                  </div>
                  <p>{t("Create a Bitrix24 demo deal. A failed request can safely be retried.")}</p>
                  <div className="if-actions">
                    <Button
                      size="sm"
                      disabled={act.isPending || a.crm === 'Synced'}
                      onClick={() => action(a, 'sync')}
                    >
                      {a.crm === 'Failed' ? t("Retry CRM sync") : t("Sync CRM")}
                    </Button>
                    {a.crmId && <span className="if-muted">{a.crmId}</span>}
                  </div>
                </div>
                <div className="if-step">
                  <div className="flex justify-between gap-2">
                    <h3>{t("2. Match the payment")}</h3>
                    <Status value={a.payment} />
                  </div>
                  <p>{t("Generate a fictional payment, then match its reference and amount.")}</p>
                  <div className="if-actions">
                    <select
                      aria-label={t("Demo payment scenario")}
                      className="if-select max-w-48"
                      value={scenario}
                      onChange={(e) => setScenario(e.target.value)}
                      disabled={busy || a.status !== 'Awaiting payment'}
                    >
                      <option value="exact">{t("Exact amount")}</option>
                      <option value="wrong">{t("Wrong amount (test)")}</option>
                      <option value="duplicate">{t("Duplicate (test)")}</option>
                    </select>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={
                        act.isPending ||
                        a.status !== 'Awaiting payment' ||
                        a.payment === 'Needs review'
                      }
                      onClick={() => action(a, 'payment', { scenario })}
                    >{t("Generate demo payment")}</Button>
                    <Button
                      size="sm"
                      disabled={
                        act.isPending || a.status !== 'Awaiting payment'
                      }
                      onClick={() => action(a, 'reconcile')}
                    >{t("Match payment")}</Button>
                    {a.payment === 'Needs review' && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={act.isPending}
                        onClick={() => action(a, 'reset-payment')}
                      >{t("Clear incorrect demo payment")}</Button>
                    )}
                  </div>
                </div>
                <div className="if-step">
                  <div className="flex justify-between gap-2">
                    <h3>{t("3. Issue policy")}</h3>
                    <Status value={a.status} />
                  </div>
                  <p>{t("Requires a synced CRM record and a matched payment.")}</p>
                  <div className="if-actions">
                    <Button
                      size="sm"
                      disabled={
                        act.isPending ||
                        a.crm !== 'Synced' ||
                        a.status !== 'Paid'
                      }
                      onClick={() => action(a, 'issue')}
                    >{t("Issue policy")}</Button>
                    {a.policyId && (
                      <Button asChild variant="outline" size="sm">
                        <Link to="/policies">{t('View')} {a.policyId}</Link>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              {act.isPending && (
                <p className="if-muted mt-3" role="status">{t("Processing…")}</p>
              )}
              <ErrorMessage error={act.error} />
              
            </Panel>
          )}
        </>
      )}
    </>
  )
}
export function Claims() {
  const guest = useGuestPreview()
  const { t, money, date } = useLocale()
  const { w } = useExperienceWords()
  const [review, setReview] = useState(false)
  const [reviewError, setReviewError] = useState(false)
  const q = useData('claims', api.claims),
    p = useData('policies', api.policies),
    [open, setOpen] = useState(false),
    [policyId, setPolicyId] = useState(''),
    [amount, setAmount] = useState(''),
    [description, setDescription] = useState(''),
    [search, setSearch] = useState(''),
    [filter, setFilter] = useState('All')
  const add = useAction(api.createClaim, 'Claim submitted successfully.', ['claims']),
    update = useAction((v: { id: string; status: ClaimStatus }) =>
      api.updateClaim(v.id, v.status),
      'Claim status updated successfully.',
      ['claims'],
    )
  const pendingStatus=(id:string,status:ClaimStatus)=>!guest&&update.isPending&&update.variables?.id===id?update.variables.status:status
  return (
    <>
      <Heading
        title="Claims"
        description="Submit and track claims for active insurance policies."
        action={
          <Button disabled={add.isPending} onClick={() => { if (guest) { guest.requestAuth(); return } setOpen(!open); setReview(false); setReviewError(false) }}>
            {open ? t("Close form") : t("+ Create claim")}
          </Button>
        }
      />
      {open && (
        <Panel title="New claim">
          <form
            className="if-form"
            onSubmit={(e) => {
              e.preventDefault()
              if (add.isPending || !p.data?.some(x => x.id === policyId && x.status === 'Active') || !Number.isFinite(Number(amount)) || Number(amount) < .01 || Number(amount) > 1000000 || description.trim().length < 10 || description.length > 500) { setReviewError(true); return }
              setReviewError(false)
              if (!review) { setReview(true); return }
              add.mutate(
                { policyId, description, amount: Number(amount) },
                {
                  onSuccess: () => {
                    setOpen(false)
                    setReview(false)
                    setPolicyId('')
                    setDescription('')
                    setAmount('')
                  },
                },
              )
            }}
          >
            <QueryState
              loading={p.isPending}
              error={p.error}
              retry={() => void p.refetch()}
            />
            <div className="if-ex-form-step" aria-label={w('Claim progress','Müraciət mərhələsi','Этап обращения')}><span data-active={!review}>1 · {w('Details','Məlumatlar','Данные')}</span><span data-active={review}>2 · {w('Review','Yoxla','Проверка')}</span></div>
            {!review ? <><div className="if-form-row">
              <Field label="Active policy">
                <select
                  required
                  value={policyId}
                  onChange={(e) => setPolicyId(e.target.value)}
                >
                  <option value="">{t("Choose a policy")}</option>
                  {p.data
                    ?.filter((x) => x.status === 'Active')
                    .map((x) => (
                      <option value={x.id} key={x.id}>
                        {x.id} — {x.customer}
                      </option>
                    ))}
                </select>
              </Field>
              <Field label="Claim amount (AZN)">
                <input
                  type="number"
                  min="0.01"
                  max="1000000"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </Field>
            </div>
            <Field label="Description (10–500 characters)">
              <textarea
                required
                minLength={10}
                maxLength={500}
                value={description}
                aria-describedby="if-v127-claim-count"
                onChange={(e) => setDescription(e.target.value)}
              />
              <small id="if-v127-claim-count" className="if-muted">{description.length}/500</small>
            </Field></> : <dl className="if-ex-claim-review"><dt>{t('Active policy')}</dt><dd>{policyId}</dd><dt>{t('Amount')}</dt><dd>{money(Number(amount))}</dd><dt>{t('Description')}</dt><dd>{description}</dd></dl>}
            {reviewError && <p role="alert" className="if-error">{w('Check the active policy, amount and description.','Aktiv müqaviləni, məbləği və təsviri yoxla.','Проверьте полис, сумму и описание.')}</p>}
            <ErrorMessage error={add.error} />
            <div className="if-actions">
              {review && <Button type="button" variant="outline" disabled={add.isPending} onClick={()=>setReview(false)}>{w("Back","Geri","Назад")}</Button>}
              <Button type="submit" disabled={add.isPending || !policyId}>
                {add.isPending ? t("Submitting…") : review ? t("Submit claim") : w("Review claim","Məlumatları yoxla","Проверить данные")}
              </Button>
            </div>
          </form>
        </Panel>
      )}
      {add.isSuccess && (
        <p className="if-notice" role="status">{t("Claim submitted successfully.")}</p>
      )}
      <Panel sampleData title="Claim records">
        <div className="if-toolbar">
          <input
            className="if-search"
            aria-label={t("Search claims")}
            placeholder={t("Search claims…")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="if-select max-w-40"
            aria-label={t("Filter claims")}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {['All', ...claimStatuses].map((s) => (
              <option key={s} value={s}>{t(s)}</option>
            ))}
          </select>
        </div>
        <QueryState
          loading={q.isPending}
          error={q.error}
          retry={() => void q.refetch()}
        />
        <ErrorMessage error={update.error} />
        {q.data && (
          <AdvancedTable
            sortable={[0,1,2,3,4]}
            headers={[
              'Claim / policy',
              'Description',
              'Amount',
              'Date',
              'Status',
              'Update status',
            ]}
            rows={q.data
              .filter(
                (x) =>
                  (filter === 'All' || filter === x.status) &&
                  [x.id, x.policyId, x.description]
                    .join(' ')
                    .toLocaleLowerCase()
                    .includes(search.toLocaleLowerCase()),
              )
              .map((x):AdvancedRow => ({
                id: x.id,
                values:[x.id,x.description,x.amount,x.date,t(x.status)],
                details:[['Claim / policy',x.id+' / '+x.policyId],['Description',x.description],['Amount',money(x.amount)],['Date',date(x.date)],['Status',t(x.status)]],
                cells: [
                  <>
                    {x.id}
                    <div className="if-muted">{x.policyId}</div>
                  </>,
                  x.description,
                  money(x.amount),
                  date(x.date),
                  <><ClaimStage status={pendingStatus(x.id,x.status)}/>{!guest&&update.isPending&&update.variables?.id===x.id&&<span role="status" className="if-muted">{t('Saving…')}</span>}</>,
                  <select
                    className="if-select min-w-30"
                    aria-label={`${t('Update status')}: ${x.id}`}
                    value={pendingStatus(x.id,x.status)}
                    disabled={update.isPending}
                    onChange={(e) =>
                      update.mutate({
                        id: x.id,
                        status: e.target.value as ClaimStatus,
                      })
                    }
                  >
                    {claimStatuses.map((s) => (
                      <option key={s} value={s}>{t(s)}</option>
                    ))}
                  </select>,
                ],
              }))}
          />
        )}
      </Panel>
    </>
  )
}
export function Payments() {
  const { t, money } = useLocale()
  const q = useData('paymentHistory', integrations.paymentHistory)
  return (
    <>
      <Heading
        title="Payments"
        description="Review simulated 1C payment records and matching results."
        action={
          <Button asChild>
            <Link to="/applications">{t("Match a payment")}</Link>
          </Button>
        }
      />
      <Panel
        sampleData title="Payment history"
        description="Fictional transactions generated through insurance applications."
      >
        <QueryState
          loading={q.isPending}
          error={q.error}
          retry={() => void q.refetch()}
        />
        {q.data && (
          <Table
            headers={[
              'Payment',
              'Application',
              'Amount',
              'Currency',
              'Application match',
            ]}
            rows={q.data.map((p) => ({
              id: p.id,
              cells: [
                p.id,
                p.reference,
                money(p.amountMinor / 100),
                p.currency,
                <Status value={p.match} />,
              ],
            }))}
            empty="No payments yet. Generate a demo payment from an application."
          />
        )}
      </Panel>
    </>
  )
}
export function IntegrationCenter() {
  const { t, money, errorText } = useLocale()
  const h = useData('health', integrations.health),
    q = useData('integrations', integrations.load),
    d = useData('deals', integrations.deals)
  const act = useAction((id: string) =>
    integrations.action(id, 'sync', { simulateFailure: true }),
    'CRM failure simulated. Retry from applications.',
  )
  return (
    <>
      <Heading
        title="Integrations"
        description="Monitor the three local mock systems from one workspace."
        action={
          <Button
            variant="outline"
            onClick={() => {
              void h.refetch()
              void q.refetch()
              void d.refetch()
            }}
          >{t("Refresh status")}</Button>
        }
      />
      <QueryState
        loading={h.isPending}
        error={h.error}
        retry={() => void h.refetch()}
      />
      <div className="if-grid">
        {(
          [
            {
              name: 'Emlax',
              ok: h.data?.emlax,
              description: 'Property reservations',
              path: '/properties',
            },
            {
              name: 'Bitrix24 CRM',
              ok: h.data?.bitrix24,
              description: 'Customer and deal synchronization',
              path: '/applications',
            },
            {
              name: '1C Finance',
              ok: h.data?.finance,
              description: 'Payment records and reconciliation',
              path: '/payments',
            },
          ] as const
        ).map((s) => (
          <Panel key={s.name} title={s.name} sampleData>
            <IntegrationBrand name={s.name} />
            <Status
              value={
                h.isPending ? 'Checking' : s.ok ? 'Connected' : 'Unavailable'
              }
            />
            <p className="if-muted my-3">{t(s.description)} · {t('Local simulation')}</p>
            <Button asChild variant="outline" size="sm">
              <Link to={s.path}>{t("Open workspace")}</Link>
            </Button>
          </Panel>
        ))}
      </div>
      <Panel
        sampleData title="CRM delivery history"
        description="Persistent integration events and retry attempts."
      >
        <QueryState
          loading={q.isPending}
          error={q.error}
          retry={() => void q.refetch()}
        />
        <ErrorMessage error={act.error} />
        {q.data && (
          <Table
            headers={['Application', 'Status', 'Attempts', 'Last result']}
            rows={q.data.outbox.map((j) => ({
              id: j.id,
              cells: [
                j.applicationId,
                <Status value={j.status} />,
                j.attempts,
                j.error ? errorText(j.error) : '—',
              ],
            }))}
            empty="No events yet."
          />
        )}
        {q.data?.outbox.some((j) => j.status === 'Failed') && (
          <Button asChild variant="outline" className="mt-3">
            <Link to="/applications">{t("Retry from applications")}</Link>
          </Button>
        )}
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-medium">{t("Optional failure simulation")}</summary>
          <p className="if-muted my-2">{t("Demonstrate safe retries by simulating a CRM outage before synchronization.")}</p>
          {q.data?.outbox
            .filter((j) => j.status === 'Pending')
            .map((j) => (
              <Button
                key={j.id}
                variant="outline"
                size="sm"
                disabled={act.isPending}
                className="me-2 mb-2"
                onClick={() => act.mutate(j.applicationId)}
              >
                {t('Simulate failure:')} {j.applicationId}
              </Button>
            ))}
          {!q.data?.outbox.some((j) => j.status === 'Pending') && (
            <p className="if-muted">{t("Create a new application first.")}</p>
          )}
        </details>
      </Panel>
      <Panel sampleData title="Synchronized CRM deals">
        <QueryState
          loading={d.isPending}
          error={d.error}
          retry={() => void d.refetch()}
        />
        {d.data && (
          <Table
            headers={['Deal', 'Customer', 'Property', 'Premium']}
            rows={d.data.map((x) => ({
              id: x.id,
              cells: [x.id, x.customer, x.unit, money(x.premiumMinor / 100)],
            }))}
          />
        )}
      </Panel>
    </>
  )
}
