import { CookieSettingsButton } from '@/features/privacy/CookieConsent'
// if-premium-experience-v1
import { FeedbackLink } from './WorkspaceExperience'
import { useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUp, ArrowRight, Headphones, Bot, X } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import './workspace-footer.css'

const copy = {
  az: {
    description: 'Rəqəmsal sığorta idarəetmə platforması.', services: 'Xidmətlərimiz', support: 'Dəstək', about: 'Haqqımızda', assistant: 'AI köməkçi', accessibility: 'Müyəssərlik', faq: 'Tez-tez verilən suallar', privacy: 'Məxfilik siyasəti', terms: 'İstifadəçi razılaşması', top: 'Yuxarı qayıt', close: 'Bağla', footer: 'Alt menyu', rights: 'Bütün hüquqlar qorunur.', unavailable: 'Bu funksiya hazırda əlçatan deyil.',
    products: ['Avtomobil sığortası', 'Əmlak sığortası', 'Səfər sığortası', 'Sağlamlıq sığortası'],
    faqItems: [ ['InsureFlow nədir?', 'Sığorta əməliyyatlarını idarə etmək üçün müstəqil portfolio layihəsidir.'], ['Sığorta haqqını necə hesablaya bilərəm?', 'Kalkulyatorda məhsulu, təminat məbləğini və müddəti seçin. Nəticə nümunəvi hesablamadır.'], ['Müqavilələrimi və hadisələrimi harada görə bilərəm?', 'Sığorta və Hadisələr bölmələrindən istifadə edin.'], ['AI köməkçi necə işləyir?', 'Sığorta anlayışlarını izah edir və mövcud tətbiq əməliyyatlarına yönləndirir. Cavablar yoxlanılmalıdır.'] ],
    privacyText: ['Bu məlumat müstəqil InsureFlow layihəsinin istifadə sahəsinə aiddir; rəsmi sığorta şirkətinin məxfilik siyasəti deyil.', 'Hesaba giriş məlumatları və tətbiqdə yaradılan qeydlər funksiyaların işləməsi üçün istifadə olunur. Dil, görünüş və bəzi söhbət seçimləri brauzerdə saxlanıla bilər.', 'Həqiqi şəxsi, tibbi və maliyyə məlumatlarını, real müqavilələri və məxfi sənədləri daxil etməyin. Layihəni yalnız uydurma nümunələrlə istifadə edin.'],
    termsText: ['InsureFlow sığorta əməliyyatları, müştəri idarəetməsi və inteqrasiya axınlarını nümayiş etdirmək üçün hazırlanmış müstəqil demo platformadır. Qiymətlər, müqavilələr, ödənişlər və inteqrasiyalar təqdimat və sınaq məqsədilə simulyasiya olunur. Məxfiliyinizi qorumaq üçün yalnız nümunəvi məlumatlardan istifadə edin.', 'Hesablamalar real sığorta təklifi və ya hüquqi öhdəlik yaratmır.', 'Tətbiqdən tədris və nümayiş məqsədi ilə istifadə edin. AI cavabları peşəkar sığorta məsləhətini əvəz etmir.'],
  },
  en: {
    description: 'Digital insurance management platform.', services: 'Our services', support: 'Support', about: 'About us', assistant: 'AI assistant', accessibility: 'Accessibility', faq: 'Frequently asked questions', privacy: 'Privacy policy', terms: 'User agreement', top: 'Back to top', close: 'Close', footer: 'Footer navigation', rights: 'All rights reserved.', unavailable: 'This feature is currently unavailable.',
    products: ['Motor insurance', 'Property insurance', 'Travel insurance', 'Health insurance'],
    faqItems: [['What is InsureFlow?', 'An independent portfolio project for managing insurance workflows.'], ['How do I calculate a premium?', 'Choose a product, coverage amount and period in the calculator. The result is illustrative.'], ['Where can I view policies and claims?', 'Open the Insurance and Claims sections.'], ['How does the AI assistant work?', 'It explains insurance concepts and helps navigate available workflows. Check its answers.']],
    privacyText: ['This notice describes the independent InsureFlow project, not the privacy policy of an official insurance company.', 'Sign-in information and workspace records are used to provide app functionality. Language, appearance and some conversation preferences may be stored in the browser.', 'Do not enter real personal, medical or financial information, actual policies or confidential documents. Use fictional examples only.'],
    termsText: ['InsureFlow is an independent demo platform designed to showcase insurance operations, customer management and integration workflows. Prices, policies, payments and integrations are simulated for presentation and testing. For your privacy, use fictional records only.', 'Calculations do not create a real insurance offer or legal obligation.', 'Use the application for educational and demonstration purposes. AI answers do not replace professional insurance advice.'],
  },
  ru: {
    description: 'Цифровая платформа управления страхованием.', services: 'Наши услуги', support: 'Поддержка', about: 'О нас', assistant: 'ИИ-помощник', accessibility: 'Доступность', faq: 'Частые вопросы', privacy: 'Политика конфиденциальности', terms: 'Пользовательское соглашение', top: 'Наверх', close: 'Закрыть', footer: 'Нижнее меню', rights: 'Все права защищены.', unavailable: 'Функция сейчас недоступна.',
    products: ['Автострахование', 'Страхование имущества', 'Страхование путешествий', 'Медицинское страхование'],
    faqItems: [['Что такое InsureFlow?', 'Независимый портфолио-проект для управления страховыми процессами.'], ['Как рассчитать страховую премию?', 'Выберите продукт, сумму покрытия и срок в калькуляторе. Результат носит демонстрационный характер.'], ['Где посмотреть договоры и страховые случаи?', 'Откройте разделы страхования и страховых случаев.'], ['Как работает ИИ-помощник?', 'Он объясняет страховые понятия и помогает найти доступные операции. Проверяйте его ответы.']],
    privacyText: ['Это уведомление относится к независимому проекту InsureFlow, а не к политике конфиденциальности официальной страховой компании.', 'Данные входа и записи в приложении используются для работы функций. Язык, оформление и некоторые настройки бесед могут храниться в браузере.', 'Не вводите реальные персональные, медицинские или финансовые данные, настоящие договоры и конфиденциальные документы. Используйте вымышленные примеры.'],
    termsText: ['InsureFlow — независимая демонстрационная платформа для знакомства со страховыми операциями, управлением клиентами и интеграциями. Цены, договоры, платежи и интеграции моделируются для демонстрации и тестирования. Для защиты конфиденциальности используйте только вымышленные данные.', 'Расчёты не создают реального страхового предложения или юридического обязательства.', 'Приложение предназначено для обучения и демонстрации. Ответы ИИ не заменяют профессиональные страховые консультации.'],
  },
} as const
const corporateCopy = {
  az: { platform: 'Platforma', dashboard: 'İdarəetmə paneli', customers: 'Müştərilər', claims: 'Sığorta hadisələri', payments: 'Ödənişlər', help: 'Dəstək lazımdır?', helpText: 'AI köməkçi ilə suallarınıza cavab tapın.', helpAction: 'Kömək al', cookies: 'Cookie siyasəti', cookieText: ['Tətbiq görünüş, sol panel və digər interfeys seçimlərini yadda saxlamaq üçün cookie və brauzer yaddaşından istifadə edə bilər.', 'Məsələn, mövzu seçimi bir il, panel seçimləri isə adətən yeddi gün saxlanılır. Autentifikasiya və təhlükəsizlik xidmətlərinin ayrıca məxfilik qaydaları ola bilər.', 'Brauzer parametrlərindən cookie və sayt məlumatlarını silə bilərsiniz. Bu zaman bəzi seçimlər sıfırlana və yenidən giriş tələb oluna bilər.'] },
  en: { platform: 'Platform', dashboard: 'Dashboard', customers: 'Customers', claims: 'Claims', payments: 'Payments', help: 'Need support?', helpText: 'Find answers with the AI assistant.', helpAction: 'Get help', cookies: 'Cookie policy', cookieText: ['The app may use cookies and browser storage to remember appearance, sidebar and other interface preferences.', 'For example, the theme preference is stored for one year and layout preferences typically for seven days. Authentication and security providers may have separate privacy policies.', 'You can clear cookies and site data in your browser settings. Some preferences may reset and you may need to sign in again.'] },
  ru: { platform: 'Платформа', dashboard: 'Панель управления', customers: 'Клиенты', claims: 'Страховые случаи', payments: 'Платежи', help: 'Нужна помощь?', helpText: 'Найдите ответы с ИИ-помощником.', helpAction: 'Получить помощь', cookies: 'Политика cookie', cookieText: ['Приложение может использовать cookie и хранилище браузера для запоминания оформления, боковой панели и других настроек интерфейса.', 'Например, тема сохраняется на один год, а настройки панели обычно на семь дней. У служб аутентификации и безопасности могут быть отдельные политики конфиденциальности.', 'Cookie и данные сайта можно удалить в настройках браузера. Некоторые настройки могут сброситься, и может потребоваться повторный вход.'] },
} as const
const anchors = ['insurance-motor', 'insurance-property', 'insurance-travel', 'insurance-health'] as const
type Info = 'faq' | 'privacy' | 'terms' | 'cookies'

export function WorkspaceFooter({guestAuth}:{guestAuth?:(mode:'login'|'register')=>void}={}) {
  const { language } = useLocale()
  const w = { ...copy[language], ...corporateCopy[language] }
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const [info, setInfo] = useState<Info>('faq')
  const [status, setStatus] = useState('')
  function showInfo(kind: Info, button: HTMLButtonElement) {
    trigger.current = button
    setInfo(kind)
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
  }
  function openWidget(selector: string) {
    const button = Array.from(document.querySelectorAll<HTMLButtonElement>(selector)).find(el => el.getClientRects().length > 0 && !el.disabled)
    if (!button) { setStatus(w.unavailable); return }
    setStatus('')
    if (button.getAttribute('aria-expanded') === 'true') {
      const controlled = button.getAttribute('aria-controls')
      const panel = controlled ? document.getElementById(controlled) : null
      panel?.querySelector<HTMLElement>('button:not(:disabled)')?.focus()
    } else button.click()
  }
  function goTop() {
    const main = document.getElementById('content')
    window.scrollTo({ top: 0, behavior: 'auto' })
    const target = main?.getAttribute('data-v11-page') === 'dashboard' ? main : main?.querySelector<HTMLElement>('h1')
    if (target) {
      if (!target.hasAttribute('tabindex')) { target.tabIndex = -1; target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true }) }
      target.focus({ preventScroll: true })
    }
  }
  return <footer className="if-workspace-footer if-corporate-footer-v4" aria-label={w.footer}>
    <div className="if-footer-inner">
      <div className="if-footer-grid">
        <div className="if-footer-brand">
          <Link to="/" className="if-footer-logo"><img src="/pwa/icon-192.png?v=shield-flow-20261207" width={36} height={36} alt=""/><span>Insure<span>Flow</span></span></Link>
          <p>{w.description}</p>
          <div className="if-footer-social-share-v11" role="group" aria-label={language === 'az' ? 'Layihəni paylaş' : language === 'ru' ? 'Поделиться проектом' : 'Share the project'}>
            {[
              { name: 'X', url: 'https://twitter.com/intent/tweet?url=', icon: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.4L5.5 22H2.3l7.3-8.4L1.9 2h6.5l4.5 6.9L18.9 2Zm-1.1 18h1.7L7.4 4H5.6l12.2 16Z" fill="currentColor"/></svg> },
              { name: 'Facebook', url: 'https://www.facebook.com/sharer/sharer.php?u=', icon: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877f2"/><path d="M13.8 24V14h3.4l.5-3.9h-3.9V7.6c0-1.1.3-1.8 2-1.8h2V2.3a25 25 0 0 0-3-.3C11.7 2 9.6 4 9.6 7.5v2.6H6.2V14h3.4v10" fill="#fff"/></svg> },
              { name: 'LinkedIn', url: 'https://www.linkedin.com/sharing/share-offsite/?url=', icon: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="3" fill="#0a66c2"/><circle cx="6.4" cy="7" r="1.6" fill="#fff"/><path d="M5 10H8V19H5ZM10 10H13V11Q14 9 17 10Q20 10 20 14V19H17V14Q17 12 15 12Q13 12 13 14V19H10Z" fill="#fff"/></svg> },
            ].map(({ name, url, icon }) => { const label = language === 'az' ? name + ' vasitəsilə paylaş' : language === 'ru' ? 'Поделиться через ' + name : 'Share via ' + name; return <a key={name} href={url + encodeURIComponent('https://insureflow-demo.onrender.com/')} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>{icon}</a> })}
          </div>
          
        </div>
        <nav aria-label={w.services} className="if-footer-group"><h2>{w.services}</h2><ul>{anchors.map((hash, i) => <li key={hash}><Link to="/about" hash={hash}>{w.products[i]}</Link></li>)}</ul></nav>
        <nav aria-label={w.platform} className="if-footer-group"><h2>{w.platform}</h2><ul>
          <li><Link to="/">{w.dashboard}</Link></li>
          <li><Link to="/customers">{w.customers}</Link></li>
          <li><Link to="/claims">{w.claims}</Link></li>
          <li><Link to="/payments">{w.payments}</Link></li>
        </ul></nav>
        <nav aria-label={w.support} className="if-footer-group"><h2>{w.support}</h2><ul>
          <li><Link to="/about">{w.about}</Link></li>
          <li><button type="button" onClick={() => openWidget('.if-floating-launch')}><Bot size={15} aria-hidden="true"/>{w.assistant}</button></li>
          <li><button type="button" onClick={() => openWidget('.if-a11y-launch')}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="4" r="2" fill="currentColor" stroke="none"/><path d="M4 8l8 2 8-2M12 10v6m0-2-5 7m5-7 5 7"/></svg>{w.accessibility}</button></li>
          <li><button type="button" onClick={e => showInfo('faq', e.currentTarget)}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 1.5-1.5 2.5M12 17h.01"/></svg>{w.faq}</button></li>
          <li>{guestAuth ? <button type="button" onClick={()=>guestAuth('login')}>{language==='az'?'Rəy bildir':language==='ru'?'Оставить отзыв':'Give feedback'}</button> : <FeedbackLink />}</li>
        </ul></nav>
        <aside className="if-footer-help" aria-label={w.help}>
          <div className="if-footer-help-heading"><Headphones size={28} aria-hidden="true"/><div><h2>{w.help}</h2><p>{w.helpText}</p></div></div>
          <button type="button" className="if-footer-help-action" onClick={() => openWidget('.if-floating-launch')}>{w.helpAction}<ArrowRight size={17} aria-hidden="true"/></button>
        </aside>
      </div>
      {status && <p className="if-footer-status" role="status">{status}</p>}
      <div className="if-footer-bottom"><small>© {new Date().getFullYear()} InsureFlow. {w.rights}</small><div className="if-footer-legal"><button type="button" onClick={e => showInfo('privacy', e.currentTarget)}>{w.privacy}</button><button type="button" onClick={e => showInfo('terms', e.currentTarget)}>{w.terms}</button><a href={'/cookies.html#'+language} target="_blank" rel="noopener noreferrer">{w.cookies}</a><CookieSettingsButton/><button type="button" className="if-footer-top" onClick={goTop} aria-label={w.top} title={w.top}><ArrowUp size={17} aria-hidden="true"/></button></div></div>
    </div>
    <dialog ref={dialog} className="if-footer-dialog" aria-labelledby="if-footer-dialog-title" onClose={() => trigger.current?.focus()} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
      <div className="if-footer-dialog-head"><h2 id="if-footer-dialog-title">{w[info]}</h2><button type="button" onClick={() => dialog.current?.close()} aria-label={w.close} autoFocus><X size={21}/></button></div>
      <div className="if-footer-dialog-body">{info === 'faq' ? w.faqItems.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>) : (info === 'privacy' ? w.privacyText : info === 'cookies' ? w.cookieText : w.termsText).map(p => <p key={p}>{p}</p>)}</div>
    </dialog>
  </footer>
}
