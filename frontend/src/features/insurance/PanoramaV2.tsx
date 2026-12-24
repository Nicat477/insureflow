import { OptimizedPhoto } from './OptimizedPhoto'
import { useStagedSlides } from './use-staged-slides'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { useAccessibilityMotion } from '@/features/accessibility/use-accessibility-motion'
import './panorama-v2.css'

// V11.1: each visual has its own destination and localized action.
const slides = [
  {file:'premium/baku-skyline.jpg', fallback:'baku-dashboard.jpg', label:['Insurance workspace','Sığorta platforması','Страховая платформа'], title:['A secure future starts here.','Gələcəyinizi etibarla qoruyun.','Защищённое будущее начинается здесь.'], detail:['Manage policies, customers and insurance operations in one workspace.','Müqavilələr, müştərilər və sığorta əməliyyatları vahid məkanda.','Полисы, клиенты и страховые операции в одном пространстве.'], to:'/policies', hash:undefined, cta:['Explore insurance','Sığortalara bax','Посмотреть полисы']},
  {file:'premium/living-room.jpg', fallback:'banners/dashboard-property.jpg', label:['Property insurance','Əmlak sığortası','Страхование имущества'], title:['Protect the place you call home.','Rahatlığınız sığorta altında.','Защитите свой дом.'], detail:['Explore property reservations in the Emlax demo.','Emlax demo sistemində əmlak rezervasiyaları ilə tanış olun.','Посмотрите бронирования недвижимости в демосистеме Emlax.'],to:'/properties',hash:undefined,cta:['Explore properties','Əmlaklara bax','Посмотреть объекты']},
  {file:'banners/dashboard-motor.jpg',fallback:'motor.jpg',label:['Motor insurance','Avtomobil sığortası','Автострахование'],title:['Every journey, more confidence.','Hər yolda daha güvənli.','Уверенность в каждой поездке.'],detail:['Estimate an indicative premium for your vehicle.','Avtomobiliniz üçün nümunəvi sığorta haqqını hesablayın.','Рассчитайте ориентировочную стоимость страхования автомобиля.'],to:'/calculator',hash:'product-Motor',cta:['Calculate motor premium','Avtomobil sığortasını hesabla','Рассчитать автострахование']},
  {file:'travel.jpg',fallback:'baku-dashboard.jpg',label:['Travel insurance','Səfər sığortası','Страхование путешествий'],title:['Travel with peace of mind.','Səyahətə rahatlıqla çıxın.','Путешествуйте спокойно.'],detail:['Explore travel insurance options before your next trip.','Növbəti səfər üçün sığorta imkanları ilə tanış olun.','Изучите варианты страхования перед поездкой.'],to:'/about',hash:'insurance-travel',cta:['Explore travel insurance','Səfər sığortası ilə tanış ol','Подробнее о страховании поездок']},
] as const
const propertySlides = [
  {...slides[1], detail:['Calculate an indicative premium for your home.','Eviniz üçün nümunəvi sığorta haqqını hesablayın.','Рассчитайте ориентировочную стоимость страхования жилья.'],to:'/calculator',hash:'product-Property',cta:['Calculate property premium','Əmlak sığortasını hesabla','Рассчитать страхование жилья']},
  {...slides[1],file:'premium/lounge.jpg',fallback:'property.jpg',title:['Make room for peace of mind.','Eviniz üçün daha çox rahatlıq.','Больше спокойствия для вашего дома.'],detail:['Create a demo application from an eligible Emlax reservation.','Uyğun Emlax rezervasiyası üzrə demo müraciət yaradın.','Создайте демозаявку на основе подходящего бронирования Emlax.'],to:'/applications',hash:undefined,cta:['Go to applications','Müraciətlərə keç','Перейти к заявкам']},
  {...slides[1],file:'banners/dashboard-property.jpg',fallback:'property.jpg',title:['Explore property insurance.','Əmlak sığortasını kəşf edin.','Изучите страхование имущества.'],detail:['Learn how property insurance works in InsureFlow.','InsureFlow-da əmlak sığortasının iş prinsipi ilə tanış olun.','Узнайте, как работает страхование имущества в InsureFlow.'],to:'/about',hash:'insurance-property',cta:['About property insurance','Əmlak sığortası haqqında','О страховании имущества']},
] as const
export function PanoramaV2({property=false,afterHero,guest=false}:{property?:boolean;afterHero?:ReactNode;guest?:boolean}) {
 const {language}=useLocale();const l=language==='az'?1:language==='ru'?2:0
 const w=(en:string,az:string,ru:string)=>[en,az,ru][l]
 const list=property?propertySlides:slides
 const [index,setIndex]=useState(0)
 const [primaryReady,setPrimaryReady]=useState(false)
 const shouldLoad=useStagedSlides(list.length,index%list.length,primaryReady)
 const [keyboardFocused,setKeyboardFocused]=useState(false)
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
 const running=!keyboardFocused&&!motionBlocked&&!hidden
 const current=list[index%list.length]
 useEffect(()=>{
  if(!running)return
  const timer=window.setTimeout(()=>{
   setIndex(i=>(i+1)%list.length)
  },5000)
  return ()=>window.clearTimeout(timer)
 },[running,index,list.length])
 return <section className="if-panorama-v2 if-cinema-v3" aria-label={w('Insurance highlights','Sığorta təqdimatı','Страховые продукты')}>
  <div className="if-cinema-hero" aria-roledescription="carousel" data-running={running} onPointerDownCapture={()=>setKeyboardFocused(false)} onFocusCapture={e=>setKeyboardFocused(e.target.matches(':focus-visible'))} onKeyDownCapture={e=>{if(e.target instanceof HTMLElement && e.target.matches(':focus-visible'))setKeyboardFocused(true)}} onBlurCapture={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))setKeyboardFocused(false)}}>
   {list.map((slide,i)=><div className="if-cinema-photo if-v116-slide-photo" key={slide.file} data-active={i===index%list.length} aria-hidden="true">{shouldLoad(i)&&<OptimizedPhoto file={slide.file} fallback={slide.fallback} eager priority={i===index%list.length?'high':'low'} onReady={i===0?()=>setPrimaryReady(true):undefined} />}</div>)}
   <div className="if-cinema-shade" aria-hidden="true"/>
   <div className="if-cinema-copy" aria-live={running?'off':'polite'}><span>{current.label[l]}</span><h2>{current.title[l]}</h2><p>{guest&&index%list.length===1?w('Estimate an indicative premium for your home.','Eviniz üçün nümunəvi sığorta haqqını hesablayın.','Рассчитайте ориентировочную стоимость страхования жилья.'):current.detail[l]}</p><Link to={guest?(index%list.length===0?'/calculator':index%list.length===1?'/calculator':current.to):current.to} hash={guest&&index%list.length===1?'product-Property':current.hash} className="if-cinema-cta">{guest&&index%list.length===1?w('Calculate property premium','Əmlak sığortasını hesabla','Рассчитать страхование жилья'):current.cta[l]}<ArrowUpRight size={19}/></Link></div>
   <div className="if-cinema-nav"><button type="button" className="if-v11-slide-control" onClick={()=>setIndex(i=>(i-1+list.length)%list.length)} aria-label={w('Previous slide','Əvvəlki slayd','Предыдущий слайд')}><ChevronLeft size={20}/></button><div className="if-cinema-dots" role="group" aria-label={w('Choose slide','Slayd seç','Выбрать слайд')}>{list.map((s,i)=><button type="button" key={s.file} onClick={()=>setIndex(i)} aria-label={`${i+1}: ${s.title[l]}`} aria-current={i===index?'true':undefined}><span/></button>)}</div><button type="button" className="if-v11-slide-control" onClick={()=>setIndex(i=>(i+1)%list.length)} aria-label={w('Next slide','Növbəti slayd','Следующий слайд')}><ChevronRight size={20}/></button></div>
  </div>
  {afterHero}
  <div className="if-cinema-strip"><div className="if-cinema-photo"><OptimizedPhoto file="premium/lounge.jpg" fallback="property.jpg"/></div><div className="if-cinema-strip-shade"/><div className="if-cinema-strip-copy"><h2>{property?w('Explore property reservations.','Əmlak rezervasiyaları ilə tanış olun.','Посмотрите бронирования недвижимости.'):w('A little more peace of mind.','Rahatlığınız üçün bir addım.','Больше спокойствия.')}</h2><Link className="if-cinema-cta" to={property?'/properties':'/applications'} hash={property?'property-reservations':undefined}>{property?w('View reservations','Rezervasiyalara bax','Посмотреть бронирования'):w('Go to applications','Müraciətlərə keç','Перейти к заявкам')}<ArrowUpRight size={18}/></Link></div></div>

 </section>
}
