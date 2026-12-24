import { CookieSettingsButton } from '@/features/privacy/CookieConsent'
import { AccountSecurity } from '@/features/account/AccountSecurity'
import { useLocale } from '@/i18n/locale'
import { createFileRoute } from '@tanstack/react-router'
import { PageShell } from '@/features/insurance/PageShell'
import { Heading, Panel, Field } from '@/features/insurance/ui'
import { useTheme } from '@/context/theme-provider'
function DemoSettings() {
  const { t, language, setLanguage } = useLocale()
  const { theme, setTheme } = useTheme()
  return (
    <PageShell>
      <Heading
        title="Settings"
        description="Personalize your local workspace."
      />
      <Panel
        title="Appearance"
        description="Your theme preference is saved in this browser."
      >
        <Field label="Color theme">
          <select
            value={theme}
            onChange={(e) =>
              setTheme(e.target.value as 'light' | 'dark')
            }
          >
            <option value="light">{t("Light")}</option>
            <option value="dark">{t("Dark")}</option>
          </select>
        </Field>
      </Panel>
      <Panel
        title="Language"
        description="Your language preference is saved in this browser."
      >
        <Field label="Language preference">
          <select
            value={language}
            onChange={(e) => {
              const next = e.target.value
              if (next === 'az' || next === 'en' || next === 'ru') setLanguage(next)
            }}
          >
            <option value="az" lang="az">Azərbaycan dili</option>
            <option value="en" lang="en">English</option>
            <option value="ru" lang="ru">Русский</option>
          </select>
        </Field>
      </Panel>
      <AccountSecurity />
      <Panel title={language==='az'?'Məxfilik və kukilər':language==='ru'?'Конфиденциальность и cookie':'Privacy & cookies'}>
        <p className="if-muted mb-3">{language==='az'?'Brauzer yaddaşı seçimlərini istənilən vaxt dəyiş.':language==='ru'?'Изменяйте настройки хранения данных в любое время.':'Change your browser storage choices at any time.'}</p>
        <CookieSettingsButton className="if-ex-secondary" />
      </Panel>
      <Panel title="About this workspace">
        <p className="if-muted">{t("InsureFlow provides a unified workspace for managing insurance operations, customer records, policies, claims and integrated services in a simulated environment.")}</p>
      </Panel>
    </PageShell>
  )
}
export const Route = createFileRoute('/_authenticated/settings/')({
  component: DemoSettings,
})
