import { useEffect, useState } from 'react'
import { useStagedSlides } from './use-staged-slides'
import { useAccessibilityMotion } from '@/features/accessibility/use-accessibility-motion'
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import './photo-banner.css'

const slides = [
  { image: 'banners/dashboard-property.jpg', title: 'Property insurance', text: 'Calculate a premium or create an application from an available Emlax reservation.', label: 'Calculate premium', to: '/calculator', hash: 'product-Property', position: 'center 55%' },
  { image: 'banners/dashboard-motor.jpg', title: 'Motor insurance', text: 'Estimate the cost of coverage for your vehicle.', label: 'Calculate premium', to: '/calculator', hash: 'product-Motor', position: 'center' },
  { image: 'banners/dashboard-workspace.jpg', title: 'Insurance, made simpler.', text: 'Quotes, policies, claims and payments from a single workspace.', label: 'New application', to: '/applications', hash: undefined, position: 'center' },
] as const
const loginSlides = [
  // V11.10: first login photo uses a separate high-resolution local asset.
  { image: 'login-baku.jpg', position: 'center', az: ['Sığortanı bir məkandan idarə et.', 'InsureFlow ilə sığorta əməliyyatlarını daha rahat idarə et.'], en: ['Manage insurance in one place.', 'Manage your insurance operations more easily with InsureFlow.'], ru: ['Управляйте страхованием в одном месте.', 'Управляйте страховыми операциями проще с InsureFlow.'] },
  { image: 'banners/login-digital.jpg', position: 'center', az: ['Sığortanın rəqəmsal gələcəyi.', 'Müştərilər, müqavilələr və müraciətlər — vahid iş məkanında.'], en: ['A digital future for insurance.', 'Customers, policies and applications in one workspace.'], ru: ['Цифровое будущее страхования.', 'Клиенты, полисы и заявки в едином пространстве.'] },
  { image: 'banners/login-home.jpg', position: 'center', az: ['Əmlak sığortası daha sadə.', 'Sığorta təkliflərini hesabla və müraciət prosesini izlə.'], en: ['Property insurance made simple.', 'Estimate premiums and explore the application process.'], ru: ['Страхование имущества проще.', 'Рассчитывайте стоимость и изучайте процесс подачи заявки.'] },
  { image: 'banners/login-operations.jpg', position: 'center', az: ['Bütün əməliyyatlar bir məkanda.', 'Müqavilələr, hadisələr və demo ödənişlər əlçatan olsun.'], en: ['Every operation in one place.', 'Explore policies, claims and simulated payments.'], ru: ['Все операции в одном месте.', 'Изучайте полисы, страховые случаи и демо-платежи.'] },
] as const
const controls = {
  az: { label: 'Sığorta təqdimatı', previous: 'Əvvəlki slayd', next: 'Növbəti slayd', slide: 'Slayd', demo: 'RƏQƏMSAL SIĞORTA PLATFORMASI' },
  en: { label: 'Insurance highlights', previous: 'Previous slide', next: 'Next slide', slide: 'Slide', demo: 'DIGITAL INSURANCE PLATFORM' },
  ru: { label: 'Страховые продукты', previous: 'Предыдущий слайд', next: 'Следующий слайд', slide: 'Слайд', demo: 'ЦИФРОВАЯ СТРАХОВАЯ ПЛАТФОРМА' },
} as const
export function PhotoBanner({ variant = 'dashboard' }: { variant?: 'dashboard' | 'login' }) {
  const { t, language } = useLocale()
  const w = controls[language]
  const login = variant === 'login'
  const visibleSlides = login ? loginSlides : slides
  const slideCount = visibleSlides.length
  const [index, setIndex] = useState(0)
  const [primaryReady, setPrimaryReady] = useState(false)
  const shouldLoad = useStagedSlides(slideCount, index, primaryReady)
  const [focused, setFocused] = useState(false)
  const [bakuFallback, setBakuFallback] = useState(0)
  const [visible, setVisible] = useState(() => !document.hidden)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(media.matches)
    const visibility = () => setVisible(!document.hidden)
    media.addEventListener('change', change)
    document.addEventListener('visibilitychange', visibility)
    change(); visibility()
    return () => { media.removeEventListener('change', change); document.removeEventListener('visibilitychange', visibility) }
  }, [])
  const accessibilityPaused = useAccessibilityMotion()
  const running = visible && !reduced && !focused && !accessibilityPaused
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setIndex(i => (i + 1) % slideCount), 5000)
    return () => window.clearTimeout(timer)
  }, [running, index, slideCount])
  const move = (i: number) => { setIndex((i + slideCount) % slideCount) }
  return <section className={`if-photo-banner if-photo-banner--${variant}`} aria-label={w.label} aria-roledescription="carousel" data-running={running}
    onPointerDownCapture={() => setFocused(false)}
    onKeyDownCapture={e => { if (e.target instanceof HTMLElement && e.target.matches(':focus-visible')) setFocused(true) }}
    onFocusCapture={e => setFocused(e.target.matches(':focus-visible'))} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false) }}>
    {visibleSlides.map((source, i) => {
      const active = index === i
      return <div className="if-photo-slide" key={source.image} data-active={active} aria-hidden={!active}>
        {login && i === 0 ? <div className="if-photo-background if-login-baku-photo">
          <img
            key={bakuFallback}
            src={bakuFallback === 0 ? '/v1110-art/login-baku-2400.jpg' : bakuFallback === 1 ? '/v119-art/premium-baku-skyline-1920.webp' : '/insurance-images/premium/baku-skyline.jpg'}
            srcSet={bakuFallback === 0 ? '/v1110-art/login-baku-960.jpg 960w, /v1110-art/login-baku-2400.jpg 2400w' : bakuFallback === 1 ? '/v119-art/premium-baku-skyline-960.webp 960w, /v119-art/premium-baku-skyline-1920.webp 1920w' : undefined}
            sizes="(max-width: 850px) 100vw, 50vw"
            alt="" fetchPriority="auto" decoding="async" onLoad={() => setPrimaryReady(true)} onError={() => { if (bakuFallback === 2) setPrimaryReady(true); else setBakuFallback(n => Math.min(n + 1, 2)) }}
          />
        </div> : <div className="if-photo-background" style={{backgroundImage: shouldLoad(i) ? `url('/insurance-images/${source.image}')` : undefined, backgroundPosition: source.position}} />}
        <div className="if-photo-shade" />
        <div className="if-photo-content">
          <span className="if-photo-eyebrow">{w.demo}</span>
          <h2>{'title' in source ? t(source.title) : source[language][0]}</h2>
          <p>{'title' in source ? t(source.text) : source[language][1]}</p>
          {'title' in source && active && <Link to={source.to} hash={source.hash} className="if-photo-cta">{t(source.label)} <ArrowRight size={19} aria-hidden="true"/></Link>}
        </div>
      </div>
    })}
    <div className="if-photo-dots" role="group" aria-label={w.label}>
      {visibleSlides.map((source, i) => <button key={source.image} type="button" aria-label={`${w.slide} ${i+1}`} aria-current={index===i?'true':undefined} onClick={() => move(i)}><span /></button>)}
    </div>
  </section>
}
