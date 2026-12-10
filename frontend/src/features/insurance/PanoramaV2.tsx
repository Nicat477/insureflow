import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { useAccessibilityMotion } from '@/features/accessibility/use-accessibility-motion'
import './panorama-v2.css'

const slides = [
  {file:'premium/baku-skyline.jpg', fallback:'baku-dashboard.jpg', label:['Insurance workspace','Sığorta platforması','Страховая платформа'], title:['A secure future starts here.','Gələcəyinizi etibarla qoruyun.','Защищённое будущее начинается здесь.'], detail:['Manage policies, customers and insurance operations in one workspace.','Müqavilələr, müştərilər və sığorta əməliyyatları vahid məkanda.','Полисы, клиенты и страховые операции в одном пространстве.'], to:'/policies', hash:undefined},
  {file:'premium/living-room.jpg', fallback:'banners/dashboard-property.jpg', label:['Property insurance','Əmlak sığortası','Страхование имущества'], title:['Protect the place you call home.','Rahatlığınız sığorta altında.','Защитите свой дом.'], detail:['Explore property coverage and calculate an indicative premium.','Əmlak sığortası imkanlarını öyrən və sığorta haqqını hesabla.','Изучите страхование имущества и рассчитайте стоимость.'],to:'/calculator',hash:'product-Property'},
  {file:'banners/dashboard-motor.jpg',fallback:'motor.jpg',label:['Motor insurance','Avtomobil sığortası','Автострахование'],title:['Every journey, more confidence.','Hər yolda daha güvənli.','Уверенность в каждой поездке.'],detail:['Estimate the premium for your vehicle.','Avtomobiliniz üçün sığorta haqqını hesabla.','Рассчитайте стоимость страхования автомобиля.'],to:'/calculator',hash:'product-Motor'},
  {file:'travel.jpg',fallback:'baku-dashboard.jpg',label:['Travel insurance','Səfər sığortası','Страхование путешествий'],title:['Travel with peace of mind.','Səyahətə rahatlıqla çıxın.','Путешествуйте спокойно.'],detail:['Explore travel insurance options before your next trip.','Növbəti səfər üçün sığorta imkanları ilə tanış ol.','Изучите варианты страхования перед поездкой.'],to:'/calculator',hash:'product-Travel'},
] as const
const propertySlides = [slides[1], { ...slides[1], file:'premium/lounge.jpg', fallback:'property.jpg', title:['Make room for peace of mind.','Eviniz üçün daha çox rahatlıq.','Больше спокойствия для вашего дома.'] }, {...slides[1],file:'banners/dashboard-property.jpg',fallback:'property.jpg',title:['Explore property insurance.','Əmlak sığortasını kəşf edin.','Изучите страхование имущества.']} ] as const
function Photo({file,fallback,eager=false}:{file:string;fallback:string;eager?:boolean}) {
 const [failed,setFailed]=useState(false)
 return <img src={'/insurance-images/'+(failed?fallback:file)} onError={()=>{if(!failed)setFailed(true)}} alt="" loading={eager?'eager':'lazy'} decoding="async" />
}
export function PanoramaV2({property=false}:{property?:boolean}) {
 const {language}=useLocale();const l=language==='az'?1:language==='ru'?2:0
 const w=(en:string,az:string,ru:string)=>[en,az,ru][l]
 const list=property?propertySlides:slides
 const [index,setIndex]=useState(0)
 const [paused,setPaused]=useState(false)
 const accessibilityPaused=useAccessibilityMotion()
 const [reducedMotion,setReducedMotion]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)')
  const update=()=>setReducedMotion(media.matches)
  media.addEventListener('change',update)
  update()
  return ()=>media.removeEventListener('change',update)
 },[])
 const [hidden,setHidden]=useState(()=>document.hidden)
 useEffect(()=>{
  const update=()=>setHidden(document.hidden)
  document.addEventListener('visibilitychange',update)
  update()
  return ()=>document.removeEventListener('visibilitychange',update)
 },[])
 const motionBlocked=accessibilityPaused||reducedMotion
 const running=!paused&&!motionBlocked&&!hidden
 const current=list[index%list.length]
 useEffect(()=>{
  if(!running)return
  const timer=window.setTimeout(()=>{
   setIndex(i=>(i+1)%list.length)
  },5000)
  return ()=>window.clearTimeout(timer)
 },[running,index,list.length])
 return <section className="if-panorama-v2 if-cinema-v3" aria-label={w('Insurance highlights','Sığorta təqdimatı','Страховые продукты')}>
  <div className="if-cinema-hero" aria-roledescription="carousel" onFocusCapture={e=>{if(e.target instanceof HTMLElement&&e.target.matches(':focus-visible'))setPaused(true)}} onBlurCapture={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))setPaused(false)}}>
   <div className="if-cinema-photo if-cinema-auto-photo" key={current.file}><Photo key={current.file} file={current.file} fallback={current.fallback} eager/></div>
   <div className="if-cinema-shade" aria-hidden="true"/>
   <div className="if-cinema-copy" aria-live={running?'off':'polite'}><span>{current.label[l]}</span><h2>{current.title[l]}</h2><p>{current.detail[l]}</p><Link to={current.to} hash={current.hash} className="if-cinema-cta">{current.to==='/calculator'?w('Calculate premium','Sığorta haqqını hesabla','Рассчитать стоимость'):w('Explore insurance','Sığortalara bax','Посмотреть полисы')}<ArrowUpRight size={19}/></Link></div>
   <div className="if-cinema-nav"><div className="if-cinema-dots" role="group" aria-label={w('Choose slide','Slayd seç','Выбрать слайд')}>{list.map((s,i)=><button type="button" key={s.file} onClick={()=>setIndex(i)} aria-label={`${i+1}: ${s.title[l]}`} aria-current={i===index?'true':undefined}><span/></button>)}</div></div>
  </div>
  <div className="if-cinema-strip"><div className="if-cinema-photo"><Photo file="premium/lounge.jpg" fallback="property.jpg"/></div><div className="if-cinema-strip-shade"/><div className="if-cinema-strip-copy"><h2>{w('A little more peace of mind.','Rahatlığınız üçün bir addım.','Больше спокойствия.')}</h2><Link className="if-cinema-cta" to={property?'/calculator':'/properties'} hash={property?'product-Property':undefined}>{property?w('Calculate premium','Sığorta haqqını hesabla','Рассчитать стоимость'):w('Explore properties','Əmlaklara bax','Посмотреть объекты')}<ArrowUpRight size={18}/></Link></div></div>
  <p className="if-cinema-note">{w('Illustrative photography, not actual reservation listings.','Şəkillər illüstrativdir, real rezervasiya elanları deyil.','Иллюстративные фотографии, не реальные объявления.')}</p>

 </section>
}
