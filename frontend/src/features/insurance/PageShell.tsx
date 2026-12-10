// if-premium-experience-v1
import { AccountMenu } from '@/features/account/AccountGate'
import { LanguageSwitcher } from '@/i18n/locale'
import { WorkspaceHeaderTools, WorkspaceBreadcrumb, WorkspacePageTitle } from './WorkspaceExperience'
import type { ReactNode } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import './insurance.css'
import { WorkspaceFooter } from './WorkspaceFooter'
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header className="border-b bg-card">
        <WorkspacePageTitle />
        <WorkspaceHeaderTools />
        <LanguageSwitcher />
        <ThemeSwitch />
        <AccountMenu />
      </Header>
      <Main id="content" className="if-page if-footer-page">
        <WorkspaceBreadcrumb />
        {children}
      </Main>
      <WorkspaceFooter />
    </>
  )
}
