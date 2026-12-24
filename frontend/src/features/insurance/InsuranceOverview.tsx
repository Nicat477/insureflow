// if-premium-experience-v1
import { ExperienceQuickActions } from './WorkspaceExperience'
import { useLocale } from '@/i18n/locale'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { api } from './api'
import { integrations } from './integrationApi'
import { products } from './types'
import { PolicyChart } from './Visuals'
import { ProductTiles } from './Redesign'
import { ShieldCheck, FileText, Users, Wallet } from 'lucide-react'
import { Heading, Panel, Status, Table, QueryState, useData } from './ui'
export default function InsuranceOverview() {
  const { t, money } = useLocale()
  const policies = useData('policies', api.policies),
    claims = useData('claims', api.claims),
    customers = useData('customers', api.customers),
    health = useData('health', integrations.health)
  const data = policies.data,
    c = claims.data,
    error = policies.error || claims.error || customers.error
  return (
    <>
      <Heading
        title="Dashboard"
        description="Manage policies, claims and insurance operations in one place."
        action={
          <Button asChild>
            <Link to="/calculator">{t("+ New insurance quote")}</Link>
          </Button>
        }
      />
      <QueryState
        loading={!data && !c && !customers.data && (policies.isPending || claims.isPending || customers.isPending)}
        error={error}
        retry={() => {
          void policies.refetch()
          void claims.refetch()
          void customers.refetch()
        }}
      />
      <>
          <div className="if-metrics">
            {[
              [
                'Active policies',
                data ? data.filter((p) => p.status === 'Active').length : '—',
              ],
              [
                'Open claims',
                c ? c.filter((x) => ['Pending', 'In review'].includes(x.status)).length : '—',
              ],
              ['Customers', customers.data?.length ?? '—'],
              [
                'Active premiums',
                data ? money(
                  data
                    .filter((p) => p.status === 'Active')
                    .reduce((n, p) => n + p.premium, 0),
                ) : '—',
              ],
            ].map(([label, value], index) => {
              const Icon = [ShieldCheck, FileText, Users, Wallet][index]
              return (
              <div className="if-metric" key={label}>
                <Icon size={22} className="mb-2 text-primary" aria-hidden="true"/>
                <span>{t(String(label))}</span>
                <strong className="if-v127-metric-value">{value}</strong>
              </div>
            )})}
          </div>
          <ExperienceQuickActions />
          <ProductTiles />
          <div className="if-grid">
            <Panel
              sampleData title="Policy distribution"
              description="Current records by insurance product"
            >
              {data ? <PolicyChart items={products.map(name => ({ name, count: data.filter(p => p.type === name).length }))} /> : <QueryState loading={policies.isPending} error={policies.error} retry={() => void policies.refetch()} />}
            </Panel>
            <Panel
              sampleData title="System connections"
              description="Local mock services, not real corporate systems"
            >
              {[
                ['Emlax', health.data?.emlax],
                ['Bitrix24 CRM', health.data?.bitrix24],
                ['1C Finance', health.data?.finance],
              ].map(([name, ok]) => (
                <div key={String(name)} className="if-line">
                  <span>{t(String(name))}</span>
                  <Status
                    value={
                      health.isPending
                        ? 'Checking'
                        : ok
                          ? 'Connected'
                          : 'Unavailable'
                    }
                  />
                </div>
              ))}
              <Button asChild variant="outline" className="mt-3">
                <Link to="/integrations">{t("Integration center")}</Link>
              </Button>
            </Panel>
          </div>
          <Panel sampleData title="Recent claims">
            {c ? <Table
              headers={['Claim', 'Policy', 'Amount', 'Status']}
              rows={[...c]
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 5)
                .map((x) => ({
                  id: x.id,
                  cells: [
                    x.id,
                    x.policyId,
                    money(x.amount),
                    <Status value={x.status} />,
                  ],
                }))}
            /> : <QueryState loading={claims.isPending} error={claims.error} retry={() => void claims.refetch()} />}
            <Button asChild variant="outline" className="mt-3">
              <Link to="/claims">{t("View all claims")}</Link>
            </Button>
          </Panel>
      </>
    </>
  )
}
