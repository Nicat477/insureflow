import { useEffect, useRef, useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { Users, ShieldCheck, FileText, Menu, Wallet, Network, Info, Settings } from 'lucide-react'
import { useSidebar } from '@/components/ui/sidebar'
import { useLocale } from '@/i18n/locale'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { nextScrollState, initialScrollState } from './mobile-nav-scroll'
import './mobile-navigation.css'

const copy = {
  az: { nav: 'Əsas naviqasiya', home: 'Ana səhifə', customers: 'Müştərilər', insurance: 'Sığorta', claims: 'Hadisələr', menu: 'Daha çox' },
  en: { nav: 'Main navigation', home: 'Home', customers: 'Customers', insurance: 'Insurance', claims: 'Claims', menu: 'More' },
  ru: { nav: 'Основная навигация', home: 'Главная', customers: 'Клиенты', insurance: 'Страхование', claims: 'Случаи', menu: 'Ещё' },
} as const

function HomeIcon({ size = 21 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/></svg>
}
const tabs = [
  { to: '/', label: 'home', icon: HomeIcon },
  { to: '/customers', label: 'customers', icon: Users },
  { to: '/policies', label: 'insurance', icon: ShieldCheck },
  { to: '/claims', label: 'claims', icon: FileText },
] as const
const moreItems = [
  { to: '/payments', label: 'Payments', icon: Wallet },
  { to: '/integrations', label: 'Integrations', icon: Network },
  { to: '/about', label: 'About us', icon: Info },
  { to: '/settings', label: 'Settings', icon: Settings },
] as const

function selected(path: string, target: (typeof tabs)[number]['to']) {
  if (target === '/') return path === '/'
  const within = (base: string) => path === base || path.startsWith(base + '/')
  if (target === '/policies') return ['/policies', '/applications', '/properties', '/calculator', '/insurance', '/emlax'].some(within)
  return within(target)
}

// Ignore scrolling inside dialogs, chat history, tables and the sidebar itself.
function pageScrollTarget(target: EventTarget | null): HTMLElement | null {
  if (target === document || target === window || target === document.body || target === document.documentElement) return document.scrollingElement as HTMLElement | null
  if (target instanceof HTMLElement && target.matches('.if-mobile-workspace, [data-slot="sidebar-wrapper"], main.if-v11-page')) return target
  return null
}

export function MobileNavigation() {
  const { language, t: translate } = useLocale()
  const t = copy[language]
  const path = useRouterState({ select: (state) => state.location.pathname })
  const { isMobile, openMobile, setOpenMobile } = useSidebar()
  const [hidden, setHidden] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const scroll = useRef(initialScrollState(0))
  const lastTarget = useRef<HTMLElement | null>(null)

  useEffect(() => {
    setHidden(false)
    setMoreOpen(false)
    scroll.current = initialScrollState(document.scrollingElement?.scrollTop ?? 0)
    lastTarget.current = document.scrollingElement as HTMLElement | null
  }, [path, isMobile])

  useEffect(() => {
    if (!isMobile) return
    let frame = 0
    let pendingTarget: HTMLElement | null = null
    const reveal = () => {
      setHidden(false)
      scroll.current = initialScrollState(lastTarget.current?.scrollTop ?? 0)
    }
    const onScroll = (event: Event) => {
      const target = pageScrollTarget(event.target)
      if (!target) return
      pendingTarget = target
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const current = pendingTarget
        if (!current) return
        const maxScroll = Math.max(0, current.scrollHeight - current.clientHeight)
        const y = Math.max(0, Math.min(current.scrollTop, maxScroll))
        if (lastTarget.current !== current) {
          lastTarget.current = current
          scroll.current = initialScrollState(y)
          return
        }
        if (openMobile || moreOpen || nav.current?.querySelector(':focus-visible')) {
          reveal()
          return
        }
        // Removing the hidden navigation's reserved space can clamp scrollTop at
        // the page end. This is a layout adjustment, not an upward user gesture.
        if (scroll.current.hidden && maxScroll > 12 && scroll.current.last > maxScroll && y >= maxScroll - 1) {
          scroll.current = { ...initialScrollState(y), hidden: true }
          return
        }
        scroll.current = nextScrollState(scroll.current, y)
        setHidden(scroll.current.hidden)
      })
    }
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Tab') reveal() }
    document.addEventListener('scroll', onScroll, { capture: true, passive: true })
    document.addEventListener('keydown', onKey)
    if (openMobile || moreOpen) reveal()
    return () => {
      document.removeEventListener('scroll', onScroll, true)
      document.removeEventListener('keydown', onKey)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [isMobile, openMobile, moreOpen, path])

  useEffect(() => {
    if (!isMobile || !nav.current) return
    const el = nav.current
    const sync = () => document.documentElement.style.setProperty('--if-v124-nav-height', `${Math.ceil(el.getBoundingClientRect().height)}px`)
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    return () => { observer.disconnect(); document.documentElement.style.removeProperty('--if-v124-nav-height') }
  }, [isMobile, language])

  if (!isMobile) return null
  const moreSelected = !tabs.some(tab => selected(path, tab.to))
  const concealed = hidden && !openMobile && !moreOpen
  return (
    <nav ref={nav} className="if-mobile-nav" data-hidden={concealed} inert={concealed} aria-hidden={concealed || undefined} aria-label={t.nav}>
      {tabs.map(({ to, label, icon: Icon }) => {
        const active = selected(path, to)
        return (
          <Link key={to} to={to} className="if-mobile-nav__item" data-current={active} aria-current={active ? (path === to ? 'page' : 'true') : undefined} onClick={() => setOpenMobile(false)}>
            <span className="if-mobile-nav__icon"><Icon size={21} aria-hidden="true" /></span>
            <span className="if-mobile-nav__label">{t[label]}</span>
          </Link>
        )
      })}
      <DropdownMenu modal={false} open={moreOpen} onOpenChange={value => { setMoreOpen(value); if (value) { setHidden(false); setOpenMobile(false) } }}>
        <DropdownMenuTrigger asChild>
          <button type="button" className="if-mobile-nav__item" data-current={moreSelected || moreOpen}>
            <span className="if-mobile-nav__icon"><Menu size={21} aria-hidden="true" /></span>
            <span className="if-mobile-nav__label">{t.menu}</span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" sideOffset={10} className="if-v124-more-menu min-w-44">
          {moreItems.map(({ to, label, icon: Icon }) => <DropdownMenuItem key={to} asChild><Link to={to} onClick={() => setMoreOpen(false)}><Icon size={18} aria-hidden="true"/>{translate(label)}</Link></DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  )
}
