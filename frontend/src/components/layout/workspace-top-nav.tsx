import { Link, useRouterState } from '@tanstack/react-router'
import { LayoutDashboard, Users, ShieldCheck, FileText, Wallet, Network, ChevronDown, Info, Settings } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

const items = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, paths: ['/','/reports'] },
  { to: '/customers', label: 'Customers', icon: Users, paths: ['/customers'] },
  { to: '/policies', label: 'Insurance', icon: ShieldCheck, paths: ['/policies','/calculator','/applications','/properties','/emlax'] },
  { to: '/claims', label: 'Claims', icon: FileText, paths: ['/claims'] },
  { to: '/payments', label: 'Payments', icon: Wallet, paths: ['/payments','/finance'] },
  { to: '/integrations', label: 'Integrations', icon: Network, paths: ['/integrations','/bitrix24'] },
] as const
export function WorkspaceTopNav() {
  const { t, language } = useLocale()
  const path = useRouterState({ select: s => s.location.pathname.replace(/\/$/, '') || '/' })
  const more = language === 'az' ? 'Daha' : language === 'ru' ? 'Ещё' : 'More'
  const navLabel = language === 'az' ? 'Əsas naviqasiya' : language === 'ru' ? 'Основная навигация' : 'Main navigation'
  const isMore = path === '/about' || path.startsWith('/settings')
  return <>
    <Link to="/" className="if-v11-brand" aria-label="InsureFlow">
      <img src="/pwa/icon-192.png?v=shield-flow-20261207" width={40} height={40} alt="" />
      <strong>Insure<span>Flow</span></strong>
    </Link>
    <nav className="if-v11-nav" aria-label={navLabel}>
      {items.map(({ to, label, icon: Icon, paths }) => {
        const active = paths.some(p => path === p)
        return <Link key={to} to={to} className="if-v11-nav-link" aria-label={t(label)} title={t(label)} data-current={active} aria-current={active ? (path === to ? 'page' : 'true') : undefined}><Icon size={17} aria-hidden="true"/><span>{t(label)}</span></Link>
      })}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild><button type="button" className="if-v11-nav-link" data-current={isMore}>{more}<ChevronDown size={15} aria-hidden="true"/></button></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="if-v11-more-menu min-w-44">
          <DropdownMenuItem asChild><Link to="/about"><Info size={17}/>{t('About us')}</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/settings"><Settings size={17}/>{t('Settings')}</Link></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  </>
}
