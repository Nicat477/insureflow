import { Link, useRouterState } from '@tanstack/react-router'
import { LayoutDashboard, Users, ShieldCheck, FileText, Menu } from 'lucide-react'
import { useSidebar } from '@/components/ui/sidebar'
import { useLocale } from '@/i18n/locale'
import './mobile-navigation.css'

const copy = {
  az: { nav: 'Əsas naviqasiya', home: 'Ana səhifə', customers: 'Müştərilər', insurance: 'Sığorta', claims: 'Hadisələr', menu: 'Menyu' },
  en: { nav: 'Main navigation', home: 'Home', customers: 'Customers', insurance: 'Insurance', claims: 'Claims', menu: 'Menu' },
  ru: { nav: 'Основная навигация', home: 'Главная', customers: 'Клиенты', insurance: 'Страхование', claims: 'Случаи', menu: 'Меню' },
} as const

const tabs = [
  { to: '/', label: 'home', icon: LayoutDashboard },
  { to: '/customers', label: 'customers', icon: Users },
  { to: '/policies', label: 'insurance', icon: ShieldCheck },
  { to: '/claims', label: 'claims', icon: FileText },
] as const

function selected(path: string, target: (typeof tabs)[number]['to']) {
  if (target === '/') return path === '/'
  const within = (base: string) => path === base || path.startsWith(base + '/')
  if (target === '/policies') return ['/policies', '/applications', '/properties', '/calculator', '/insurance'].some(within)
  return within(target)
}

export function MobileNavigation() {
  const { language } = useLocale()
  const t = copy[language]
  const path = useRouterState({ select: (state) => state.location.pathname })
  const { isMobile, openMobile, setOpenMobile } = useSidebar()
  if (!isMobile) return null
  const moreSelected = !tabs.some(tab => selected(path, tab.to))

  return (
    <nav className="if-mobile-nav" aria-label={t.nav}>
      {tabs.map(({ to, label, icon: Icon }) => {
        const active = selected(path, to)
        return (
          <Link key={to} to={to} className="if-mobile-nav__item" data-current={active} aria-current={active ? (path === to ? 'page' : 'true') : undefined} onClick={() => setOpenMobile(false)}>
            <span className="if-mobile-nav__icon"><Icon size={21} aria-hidden="true" /></span>
            <span className="if-mobile-nav__label">{t[label]}</span>
          </Link>
        )
      })}
      <button type="button" className="if-mobile-nav__item" data-current={moreSelected || openMobile} aria-expanded={openMobile} onClick={() => setOpenMobile(!openMobile)}>
        <span className="if-mobile-nav__icon"><Menu size={21} aria-hidden="true" /></span>
        <span className="if-mobile-nav__label">{t.menu}</span>
      </button>
    </nav>
  )
}
