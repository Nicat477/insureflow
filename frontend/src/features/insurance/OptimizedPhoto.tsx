import { useState } from 'react'

// Only public, non-user photographs are optimized. Original URLs remain as fallbacks.
const optimized: Record<string, readonly [number, number]> = {
  'premium/baku-skyline.jpg': [960, 1920],
  'premium/living-room.jpg': [960, 1920],
  'banners/dashboard-motor.jpg': [960, 1600],
  'premium/lounge.jpg': [640, 1280],
  'travel.jpg': [640, 960],
  'about-banner.jpg': [640, 1280],
  'about-mission.jpg': [640, 1280],
  'about-vision.jpg': [640, 1280],
  'park-view.jpg': [640, 1280],
  'city-garden.jpg': [640, 1280],
}

const v129 = new Set(['premium/baku-skyline.jpg', 'premium/living-room.jpg', 'banners/dashboard-motor.jpg', 'premium/lounge.jpg', 'travel.jpg'])

function optimizedUrl(file: string, width: number) {
  return (v129.has(file) ? '/v129b-art/' : '/v119-art/') + file.replace(/\//g, '-').replace(/\.jpg$/, '') + '-' + width + '.webp'
}

export function OptimizedPhoto({ file, fallback, alt = '', eager = false, priority = 'auto', sizes = '100vw', onUnavailable, onReady }: {
  file: string; fallback?: string; alt?: string; eager?: boolean;
  priority?: 'high' | 'low' | 'auto'; sizes?: string; onUnavailable?: () => void; onReady?: () => void
}) {
  const [attempt, setAttempt] = useState(0)
  const widths = optimized[file]
  const candidates = [ ...(widths ? ['optimized'] : []), file, ...(fallback && fallback !== file ? [fallback] : []) ]
  const current = candidates[attempt]
  if (!current) return null
  const useOptimized = current === 'optimized' && widths
  return <img key={current} src={useOptimized ? optimizedUrl(file, widths[1]) : '/insurance-images/' + current}
    srcSet={useOptimized ? widths.map(width => optimizedUrl(file, width) + ' ' + width + 'w').join(', ') : undefined}
    sizes={useOptimized ? sizes : undefined} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={priority}
    onLoad={() => onReady?.()}
    onError={() => { if (attempt + 1 === candidates.length) { onUnavailable?.(); onReady?.() }; setAttempt(n => n + 1) }} />
}
