// if-premium-experience-v1
import { productArt } from './RedesignTilesV11'
import { PremiumProducts } from './PremiumGallery'
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Car, House, Plane, HeartPulse, FileText, MapPin, ShieldCheck, ChevronDown, Search } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import { Button } from '@/components/ui/button'
import { Status } from './ui'
import { PropertyPhoto } from './Visuals'
import { type Product, type Policy, type ClaimStatus } from './types'
import type { Property, Application } from './integrationApi'

const icons = { Motor: Car, Property: House, Travel: Plane, Health: HeartPulse }
const words = {
  products: ['Insurance products', 'Sığorta məhsulları', 'Страховые продукты'],
  explore: ['Calculate premium', 'Sığorta haqqını hesabla', 'Рассчитать стоимость'],
  documents: ['Demo certificates', 'Demo şəhadətnamələr', 'Демо-сертификаты'],
  document: ['Download sample PDF', 'Nümunə PDF yüklə', 'Скачать образец PDF'],
  disclaimer: ['Sample certificate · Not valid for coverage', 'Nümunə şəhadətnamə · Sığorta təminatı vermir', 'Образец полиса · Не предоставляет страхового покрытия'],
  pdfFooter: ['InsureFlow | Independent portfolio project', 'InsureFlow | Müstəqil portfel layihəsi', 'InsureFlow | Независимый портфолио-проект'],
  duration: ['Elapsed policy period', 'Müqavilənin keçən müddəti', 'Прошедший срок полиса'],
  details: ['Policy details', 'Müqavilə məlumatları', 'Данные полиса'],
  map: ['Demo map', 'Demo xəritə', 'Демо-карта'],
  schematic: ['Illustrative layout only. Pins do not represent actual addresses or coordinates.', 'Yalnız nümunəvi sxemdir. Nöqtələr real ünvanları və koordinatları göstərmir.', 'Условная схема. Метки не соответствуют реальным адресам или координатам.'],
  search: ['Search properties…', 'Əmlak axtar…', 'Поиск объектов…'],
  selected: ['Selected property', 'Seçilmiş əmlak', 'Выбранный объект'],
  noResults: ['No records found.', 'Nəticə tapılmadı.', 'Записи не найдены.'],
  claimState: ['Current claim stage', 'Hadisənin cari mərhələsi', 'Текущий этап обращения'],
  review: ['Review reservation', 'Rezervasiyanı yoxla', 'Проверить бронирование'],
  start: ['Start date', 'Başlama tarixi', 'Дата начала'],
  end: ['End date', 'Bitmə tarixi', 'Дата окончания'],
  pdfError: ['Could not generate PDF. Try again.', 'PDF hazırlana bilmədi. Yenidən yoxlayın.', 'Не удалось создать PDF. Повторите попытку.'],
} as const
function useWords() { const { language } = useLocale(); return (key: keyof typeof words) => words[key][language === 'az' ? 1 : language === 'ru' ? 2 : 0] }

export function ProductTiles({ value, onSelect }: { value?: Product; onSelect?: (product: Product) => void }) {
  return <PremiumProducts value={value} onSelect={onSelect}/>
}
export function policyProgress(start: string, end: string, now = Date.now()) {
  const from = Date.parse(start), to = Date.parse(end)
  return Number.isFinite(from) && Number.isFinite(to) && to > from ? Math.max(0, Math.min(100, Math.round((now - from) / (to - from) * 100))) : null
}

// Single-page client-side PDF. Canvas retains AZ/RU glyphs without loading external fonts.
function downloadCertificate(policy: Policy, fields: [string, string][], disclaimer: string, heading: string, footer: string) {
  const canvas = document.createElement('canvas'); canvas.width = 1240; canvas.height = 1754
  const ctx = canvas.getContext('2d'); if (!ctx) throw Error('Canvas unavailable')
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#4A62A2'; ctx.fillRect(0, 0, 1240, 260)
  ctx.fillStyle = '#fff'; ctx.font = 'bold 54px sans-serif'; ctx.fillText('InsureFlow', 76, 105)
  ctx.font = '34px sans-serif'; ctx.fillText(heading, 76, 184, 1088)
  ctx.fillStyle = '#202d49'; ctx.font = 'bold 42px sans-serif'; ctx.fillText(policy.id, 76, 340, 1088)
  let y = 430
  for (const [label, value] of fields) { ctx.fillStyle = '#53647c'; ctx.font = '28px sans-serif'; ctx.fillText(label, 76, y, 1088); ctx.fillStyle = '#202d49'; ctx.font = 'bold 35px sans-serif'; ctx.fillText(value, 76, y + 50, 1088); ctx.strokeStyle = '#dbe3ef'; ctx.beginPath(); ctx.moveTo(76, y + 75); ctx.lineTo(1164, y + 75); ctx.stroke(); y += 132 }
  ctx.fillStyle = '#e8efff'; ctx.fillRect(76, 1455, 1088, 170); ctx.fillStyle = '#304b81'; ctx.font = 'bold 29px sans-serif'; ctx.fillText(disclaimer, 100, 1520, 1040); ctx.font = '26px sans-serif'; ctx.fillText(footer, 100, 1576, 1040)
  const image = Uint8Array.from(atob(canvas.toDataURL('image/jpeg', .92).split(',')[1]), c => c.charCodeAt(0))
  const encode = (s: string) => new TextEncoder().encode(s)
  const parts: Uint8Array<ArrayBuffer>[] = []; let length = 0; const offsets = [0]
  const add = (s: string | Uint8Array<ArrayBuffer>) => { const bytes = typeof s === 'string' ? encode(s) : s; parts.push(bytes); length += bytes.length }
  const obj = (number: number, body: string) => { offsets[number] = length; add(`${number} 0 obj\n${body}\nendobj\n`) }
  add('%PDF-1.4\n'); obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>'); obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>')
  offsets[4] = length; add(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>\nstream\n`); add(image); add('\nendstream\nendobj\n')
  const stream = 'q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n'; obj(5, `<< /Length ${encode(stream).length} >>\nstream\n${stream}endstream`)
  const xref = length; add('xref\n0 6\n0000000000 65535 f \n'); for (let n = 1; n <= 5; n++) add(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`); add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`)
  const url = URL.createObjectURL(new Blob(parts, { type: 'application/pdf' })); const a = document.createElement('a'); a.href = url; a.download = `InsureFlow-DEMO-${policy.id.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`; document.body.append(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export function PolicyCards({ items }: { items: Policy[] }) {
  const { t, date, money } = useLocale(); const w = useWords(); const [error, setError] = useState(false)
  const fields = (p: Policy): [string, string][] => [[t('Customer'), p.customer], [t('Product'), t(p.type)], [t('Premium'), money(p.premium)], [w('start'), date(p.start)], [w('end'), date(p.end)], [t('Status'), t(p.status)]]
  return <div className="if-v2-policy-list">{!items.length && <p className="if-empty">{w('noResults')}</p>}{items.map(p => { const Icon = icons[p.type]; const progress = policyProgress(p.start, p.end); return <article className="if-v2-policy" key={p.id}>
    <div className="if-v2-policy-head"><span className="if-v2-policy-icon"><Icon size={25}/></span><div><strong>{t(p.type)}</strong><small>{p.id} · {p.customer}</small></div><Status value={p.status}/></div>
    <div className="if-v11-policy-art" aria-hidden="true"><img src={productArt[p.type]} alt="" width={240} height={170} loading="lazy" decoding="async"/></div>
    <div className="if-v2-policy-summary"><strong>{money(p.premium)}</strong><span>{t('Premium')}</span></div>
    {progress !== null && <div className="if-v2-period"><div><span>{w('duration')}</span><strong>{progress}%</strong></div><progress max={100} value={progress} aria-label={w('duration')}/><div><span>{date(p.start)}</span><span>{date(p.end)}</span></div></div>}
    <details><summary>{w('details')} <ChevronDown size={16}/></summary><dl>{fields(p).map(([label, val]) => <div key={label}><dt>{label}</dt><dd>{val}</dd></div>)}</dl></details>
    {p.status !== 'Pending' && <Button variant="outline" onClick={() => { try { downloadCertificate(p, fields(p), w('disclaimer'), w('documents'), w('pdfFooter')); setError(false) } catch { setError(true) } }}><FileText size={16}/>{w('document')}</Button>}
  </article> })}{error && <p role="alert" className="if-error">{w('pdfError')}</p>}</div>
}
export function ClaimStage({ status }: { status: ClaimStatus }) {
  const { t } = useLocale(); const w = useWords()
  // A state indicator, not invented historical transitions. Terminal outcomes branch.
  const stages = ['Pending', 'In review', status === 'Rejected' ? 'Rejected' : 'Approved']
  return <div className="if-v2-claim-stage" data-claim-status={status} aria-label={w('claimState')}>
    <Status value={status}/><div className="if-v2-claim-track">{stages.map(s => <span key={s} data-current={s === status} aria-current={s === status ? 'step' : undefined}>{t(s)}</span>)}</div>
  </div>
}
export function ReservationPreview({ property }: { property: Property }) { const { t, money } = useLocale(); const w = useWords(); return <section className="if-v2-reservation"><strong>{w('review')}</strong><div><span>{property.unit}</span><Status value={property.status}/></div><span>{t('Customer')}: {property.customer}</span><strong>{money(property.value)}</strong></section> }
export function PropertyExplorer({ items, applications }: { items: Property[]; applications: Application[] }) {
  const { t, money } = useLocale(); const w = useWords(); const [search, setSearch] = useState(''); const [selected, setSelected] = useState('')
  const filtered = items.filter(p => [p.id, p.unit, p.customer].join(' ').toLocaleLowerCase().includes(search.toLocaleLowerCase()))
  const current = filtered.find(p => p.id === selected) ?? filtered[0]
  const occupied = current && applications.some(a => a.propertyId === current.id)
  return <div className="if-v2-map-layout"><div className="if-v2-map-list"><label className="if-v2-search"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder={w('search')} aria-label={w('search')}/></label>{filtered.map(p => <button key={p.id} type="button" aria-pressed={current?.id === p.id} onClick={() => setSelected(p.id)}><MapPin size={19}/><span><strong>{p.unit}</strong><small>{p.id} · {money(p.value)}</small></span></button>)}{!filtered.length && <p>{w('noResults')}</p>}</div><div className="if-v2-map-content"><p className="if-muted">{w('schematic')}</p><div className="if-v2-map" aria-label={w('map')}><svg viewBox="0 0 600 350" preserveAspectRatio="none" aria-hidden="true"><rect width="600" height="350" fill="var(--muted)"/><path d="M0 240Q160 205 310 280T600 225V350H0Z" fill="var(--accent)"/><g fill="none" stroke="var(--card)" strokeWidth="15"><path d="M0 75L600 175M0 185L600 45M110 0L250 350M430 0L360 350M0 290L600 255"/></g><g fill="none" stroke="var(--border)" strokeWidth="2"><path d="M0 75L600 175M0 185L600 45M110 0L250 350M430 0L360 350M0 290L600 255"/></g></svg>{filtered.map((p, i) => <button type="button" className="if-v2-pin" key={p.id} style={{left: `${15 + (i % 5) * 17}%`, top: `${23 + (Math.floor(i / 5) % 3) * 23 + (i % 2) * 10}%`}} aria-label={p.unit} aria-pressed={p.id === current?.id} onClick={() => setSelected(p.id)}><MapPin size={19}/><span>{i+1}</span></button>)}</div>{current && <article className="if-v2-map-detail"><PropertyPhoto id={current.id}/><div><small>{w('selected')}</small><h3>{current.unit}</h3><Status value={current.status}/><p>{money(current.value)}</p>{current.status === 'Reserved' && !occupied && <Button asChild><Link to="/applications" hash={'property-' + current.id}>{t('Create application')}</Link></Button>}{occupied && <p className="if-muted">{t('Application already created')}</p>}</div></article>}</div></div>
}
export function PolicyLibrary({ items }: { items: Policy[] }) {
  const { t } = useLocale(); const w = useWords(); const [documents, setDocuments] = useState(() => window.location.hash === '#documents'); const [search,setSearch]=useState('')
  return <section className="if-v2-documents"><div className="if-v6-view-switch" role="group" aria-label={t('Policies')}><Button variant={documents ? 'outline' : 'default'} aria-pressed={!documents} onClick={() => setDocuments(false)}>{t('Policies')}</Button><Button variant={documents ? 'default' : 'outline'} aria-pressed={documents} onClick={() => setDocuments(true)}><ShieldCheck size={16}/>{w('documents')}</Button></div>{documents && <p className="if-muted mb-3">{w('disclaimer')}</p>}<label className="if-ex-records"><span>{t('Search policies')}</span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('Search policy, customer or product…')}/></label><PolicyCards items={items.filter(p=>(!documents||p.status!=='Pending')&&[p.id,p.customer,t(p.type)].join(' ').toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))}/></section>
}
