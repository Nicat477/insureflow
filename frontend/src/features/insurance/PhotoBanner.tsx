import { useEffect, useState } from 'react'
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
  const [index, setIndex] = useState(0)
  const [hover, setHover] = useState(false)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(() => !document.hidden)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(media.matches)
    const visibility = () => setVisible(!document.hidden)
    media.addEventListener('change', change)
    document.addEventListener('visibilitychange', visibility)
    return () => { media.removeEventListener('change', change); document.removeEventListener('visibilitychange', visibility) }
  }, [])
  const accessibilityPaused = useAccessibilityMotion()
  const running = visible && !reduced && !hover && !focused && !accessibilityPaused
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setIndex(i => (i + 1) % slides.length), 6500)
    return () => window.clearInterval(timer)
  }, [running])
  const move = (i: number) => { setIndex((i + slides.length) % slides.length) }
  return <section className={`if-photo-banner if-photo-banner--${variant}`} aria-label={w.label} aria-roledescription="carousel" data-running={running}
    onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true) }} onPointerLeave={() => setHover(false)}
    onFocusCapture={e => setFocused(e.target.matches(':focus-visible'))} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false) }}>
    {slides.map((s, i) => {
      const auth = loginSlides[i]
      const source = login ? auth : s
      const active = index === i
      return <div className="if-photo-slide" key={s.image} data-active={active} aria-hidden={!active}>
        <div className="if-photo-background" style={{backgroundImage: `url('/insurance-images/${source.image}')`, backgroundPosition: source.position}} />
        <div className="if-photo-shade" />
        <div className="if-photo-content">
          <span className="if-photo-eyebrow">{w.demo}</span>
          <h2>{login ? auth[language][0] : t(s.title)}</h2>
          <p>{login ? auth[language][1] : t(s.text)}</p>
          {!login && active && <Link to={s.to} hash={s.hash} className="if-photo-cta">{t(s.label)} <ArrowRight size={19} aria-hidden="true"/></Link>}
        </div>
      </div>
    })}
    <div className="if-photo-dots" role="group" aria-label={w.label}>
      {slides.map((s, i) => <button key={s.image} type="button" aria-label={`${w.slide} ${i+1}`} aria-current={index===i?'true':undefined} onClick={() => move(i)}><span /></button>)}
    </div>
  </section>
}
