import { useLocale } from '@/i18n/locale'
import { createFileRoute } from '@tanstack/react-router'
import { PageShell } from '@/features/insurance/PageShell'
import { Heading, Panel, Field } from '@/features/insurance/ui'
import { useTheme } from '@/context/theme-provider'
function DemoSettings() {
  const { t } = useLocale()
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
      <Panel title="About this workspace">
        <p className="if-muted">{t("InsureFlow provides a unified workspace for managing insurance operations, customer records, policies, claims and integrated services in a simulated environment.")}</p>
      </Panel>
    </PageShell>
  )
}
export const Route = createFileRoute('/_authenticated/settings/')({
  component: DemoSettings,
})
