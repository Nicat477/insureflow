// if-premium-experience-v1
import { useRouterState } from '@tanstack/react-router'
import { WorkspaceTopNav } from '@/components/layout/workspace-top-nav'
import { GuestAccountMenu } from '@/features/guest/GuestAccountMenu'
import { AccountMenu } from '@/features/account/AccountGate'
import { LanguageSwitcher } from '@/i18n/locale'
import { WorkspaceHeaderTools, WorkspaceBreadcrumb, WorkspacePageTitle } from './WorkspaceExperience'
import type { ReactNode } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import './insurance.css'
import { OfflineNotice } from './FrontendStates'
import { WorkspaceFooter } from './WorkspaceFooter'
export function PageShell({ children, guestAuth, guestAction }: { children: ReactNode; guestAuth?: (mode: 'login' | 'register') => void; guestAction?: () => void }) {
  const path = useRouterState({ select: state => state.location.pathname })
  const page = path === '/' ? 'dashboard' : path.split('/').filter(Boolean)[0] || 'dashboard'
  return (
    <>
      <Header className="if-v11-header border-b bg-card">
        <WorkspaceTopNav />
        <WorkspacePageTitle />
        <WorkspaceHeaderTools guestAuth={guestAction ?? guestAuth} />
        <LanguageSwitcher />
        <ThemeSwitch />
        {guestAuth ? <GuestAccountMenu onAuth={guestAuth} /> : <AccountMenu />}
      </Header>
      <Main id="content" fluid className="if-page if-footer-page if-v11-page" data-v11-page={page}>
        <WorkspaceBreadcrumb />
        <OfflineNotice/>
        {children}
      </Main>
      <WorkspaceFooter guestAuth={guestAction ?? guestAuth} />
    </>
  )
}
