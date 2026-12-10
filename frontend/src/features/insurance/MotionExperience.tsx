import { useEffect, useState } from 'react'
import { useAccessibilityMotion } from '@/features/accessibility/use-accessibility-motion'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Pause, Play, ShieldCheck, Home, FileCheck, Wallet, CheckCircle2 } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import './motion-experience.css'

function useMotionPreference() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => { const mq = window.matchMedia('(prefers-reduced-motion: reduce)'); const update = () => setReduced(mq.matches); mq.addEventListener('change', update); update(); return () => mq.removeEventListener('change', update) }, [])
  return reduced
}
function usePageVisible() {
  const [visible, setVisible] = useState(() => !document.hidden)
  useEffect(() => { const update = () => setVisible(!document.hidden); document.addEventListener('visibilitychange', update); update(); return () => document.removeEventListener('visibilitychange', update) }, [])
  return visible
}
function useCopy() {
  const { language } = useLocale()
  return language === 'az' ? { carousel: 'Sığorta məhsullarının təqdimatı', previous: 'Əvvəlki', next: 'Növbəti', pause: 'Animasiyanı dayandır', play: 'Animasiyanı başlat', slide: 'Slayd', demo: 'Demo inteqrasiyalar', demoNote: 'Simulyasiya edilmiş sistemlər — rəsmi tərəfdaşlıq deyil.', visual: 'Sığorta əməliyyatlarının vizual nümunəsi' } : language === 'ru' ? { carousel: 'Страховые продукты', previous: 'Назад', next: 'Далее', pause: 'Приостановить анимацию', play: 'Запустить анимацию', slide: 'Слайд', demo: 'Демо-интеграции', demoNote: 'Симуляция систем, не официальное партнёрство.', visual: 'Визуальный пример страховых операций' } : { carousel: 'Insurance product highlights', previous: 'Previous', next: 'Next', pause: 'Pause animation', play: 'Play animation', slide: 'Slide', demo: 'Demo integrations', demoNote: 'Simulated systems — not official partnerships.', visual: 'Illustrative insurance workflow' }
}
const brands = [{name:'Emlax',image:'emlax-logo.png'},{name:'Bitrix24 CRM',image:'bitrix24-logo.png'},{name:'1C Finance',image:'1c-logo.svg'}]
function BrandSet({duplicate=false}:{duplicate?:boolean}) { return <div className="if-motion-brand-set" aria-hidden={duplicate||undefined}>{brands.map(b=><div className="if-motion-brand" key={b.name}><img src={'/insurance-images/'+b.image} alt="" loading="lazy" onError={e=>{e.currentTarget.hidden=true}}/><span>{b.name}</span></div>)}</div> }
export function MotionShowcase() {
  const { t } = useLocale(); const w = useCopy(); const reduced=useMotionPreference(); const visible=usePageVisible(); const [paused,setPaused]=useState(false)
  const accessibilityPaused=useAccessibilityMotion()
  const running=!reduced&&!paused&&visible&&!accessibilityPaused
  return <section className="if-motion-showcase" data-running={running}>
    <div className="if-motion-feature"><div><span className="if-eyebrow">INSUREFLOW</span><h2>{t('Digital convenience')}</h2><p>{t('Quotes, applications, policies and claims in a single workspace.')}</p><Link to="/applications" className="if-motion-feature-link">{t('New application')} <ArrowRight size={18}/></Link></div>
      <div className="if-motion-scene" role="img" aria-label={w.visual}><div className="if-motion-orbit"/><div className="if-motion-phone"><div className="if-motion-phone-head"><ShieldCheck size={32}/><strong>InsureFlow</strong></div><div className="if-motion-phone-line"/><div className="if-motion-phone-line short"/><div className="if-motion-phone-chart"><i/><i/><i/><i/><i/></div><div className="if-motion-phone-status"><CheckCircle2 size={20}/><span>{t('Active')}</span></div></div><div className="if-motion-float first"><Home size={22}/>{t('Property')}</div><div className="if-motion-float second"><FileCheck size={22}/>{t('Applications')}</div><div className="if-motion-float third"><Wallet size={22}/>{t('Payments')}</div></div>
    </div>
    <div className="if-motion-marquee-head"><div><h3>{w.demo}</h3><p>{w.demoNote}</p></div>{!reduced&&<button type="button" className="if-motion-pause" aria-label={paused?w.play:w.pause} onClick={()=>setPaused(p=>!p)}>{paused?<Play size={17}/>:<Pause size={17}/>}</button>}</div>
    <div className="if-motion-marquee"><div className="if-motion-track"><BrandSet/><BrandSet duplicate/><BrandSet duplicate/><BrandSet duplicate/></div></div>
  </section>
}
