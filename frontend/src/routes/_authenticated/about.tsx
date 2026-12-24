import { createFileRoute } from '@tanstack/react-router'
import { PageShell } from '@/features/insurance/PageShell'
import { AboutContent } from '@/features/insurance/AboutContent'
function AboutPage(){return <PageShell><AboutContent/></PageShell>}
export const Route = createFileRoute('/_authenticated/about')({ component: AboutPage })
