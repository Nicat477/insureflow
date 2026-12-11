import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { useLocale } from '@/i18n/locale'
import type { Product } from './types'

export const productArt: Record<Product, string> = {
  Motor: '/v11-art/motor.svg', Property: '/v11-art/property.svg', Travel: '/v11-art/travel.svg', Health: '/v11-art/health.svg',
}
const items = [
  { product: 'Motor', title: 'Motor insurance', detail: ['Estimate the cost of coverage for your vehicle.', 'Avtomobiliniz üçün sığorta haqqını hesablayın.', 'Рассчитайте стоимость страхования автомобиля.'] },
  { product: 'Property', title: 'Property insurance', detail: ['Explore property insurance options.', 'Əmlakınızı qorumaq üçün imkanlarla tanış olun.', 'Изучите варианты страхования имущества.'] },
  { product: 'Travel', title: 'Travel insurance', detail: ['Explore illustrative insurance pricing for your next trip.', 'Növbəti səfəriniz üçün nümunəvi qiyməti hesablayın.', 'Рассчитайте стоимость страхования путешествия.'] },
  { product: 'Health', title: 'Health insurance', detail: ['Estimate the cost of health insurance coverage.', 'Sağlamlıq sığortası üzrə təxmini qiyməti hesablayın.', 'Рассчитайте стоимость медицинского страхования.'] },
] as const
export function RedesignTilesV11() {
  const { t, language } = useLocale()
  const index = language === 'az' ? 1 : language === 'ru' ? 2 : 0
  return <section className="if-v11-products" aria-label={t('Our insurance categories')}>
    {items.map(({product, title, detail})=><Link key={product} to="/calculator" hash={'product-'+product} className="if-v11-product-tile">
      <div><h3>{t(title)}</h3><p>{detail[index]}</p><span className="if-v11-card-arrow"><ArrowUpRight size={20} aria-hidden="true"/></span></div>
      <img src={productArt[product]} alt="" width={240} height={170} decoding="async"/>
    </Link>)}
  </section>
}
