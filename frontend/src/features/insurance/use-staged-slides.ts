import { useEffect, useState } from 'react'

// Keep visited images mounted for cross-fade. Prepare secondary slides only after
// the primary request settles; a bounded fallback avoids waiting forever.
export function useStagedSlides(count: number, active: number, primaryReady: boolean) {
  const [prepared, setPrepared] = useState<Set<number>>(() => new Set([0]))
  useEffect(() => {
    setPrepared(old => old.has(active) ? old : new Set([...old, active]))
  }, [active])
  useEffect(() => {
    const delay = primaryReady ? 350 : 3000
    const timers = Array.from({ length: Math.max(0, count - 1) }, (_, i) => window.setTimeout(() => {
      const n = i + 1
      setPrepared(old => old.has(n) ? old : new Set([...old, n]))
    }, delay + i * 250))
    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [count, primaryReady])
  return (i: number) => i === active || prepared.has(i)
}
