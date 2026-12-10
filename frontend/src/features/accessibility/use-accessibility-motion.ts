import { useEffect, useState } from 'react'
export function useAccessibilityMotion() {
  const [paused, setPaused] = useState(() => document.documentElement.hasAttribute('data-if-a11y-motion'))
  useEffect(() => {
    const root = document.documentElement
    const update = () => setPaused(root.hasAttribute('data-if-a11y-motion'))
    const observer = new MutationObserver(update)
    observer.observe(root, { attributes: true, attributeFilter: ['data-if-a11y-motion'] })
    update()
    return () => observer.disconnect()
  }, [])
  return paused
}
