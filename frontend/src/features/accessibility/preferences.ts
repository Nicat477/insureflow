export const defaults = {
  contrast: false, text: 0, spacing: false, line: false, alignment: 0,
  links: false, headings: false, motion: false, images: false, readable: false,
  cursor: false, guide: false, mask: false, warm: false, saturation: 0,
  hints: false, focus: false,
} as const satisfies Record<string, boolean | number>
export type Key = keyof typeof defaults
export type Preferences = { [K in Key]: (typeof defaults)[K] extends boolean ? boolean : number }
export const storageKey = 'insureflow.accessibility.v1'
export const keys = Object.keys(defaults) as Key[]
export function normalize(value: unknown): Preferences {
  const out: Preferences = { ...defaults }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out
  const source = value as Record<string, unknown>
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(source, key)) continue
    const v = source[key]
    if (typeof defaults[key] === 'boolean') {
      if (typeof v === 'boolean') (out as Record<Key, boolean | number>)[key] = v
    } else if (v === 0 || v === 1 || v === 2) (out as Record<Key, boolean | number>)[key] = v
  }
  // A guide and a mask are alternatives, not competing overlays.
  if (out.mask) out.guide = false
  return out
}
export function toggle(p: Preferences, key: Key): Preferences {
  const current = p[key]
  const next = { ...p, [key]: typeof current === 'boolean' ? !current : (current + 1) % 3 }
  if (key === 'guide' && next.guide) next.mask = false
  if (key === 'mask' && next.mask) next.guide = false
  return normalize(next)
}
export function load(storage: Pick<Storage, 'getItem'>): Preferences {
  try { return normalize(JSON.parse(storage.getItem(storageKey) ?? 'null')) } catch { return { ...defaults } }
}
export function save(storage: Pick<Storage, 'setItem'>, value: Preferences) {
  try { storage.setItem(storageKey, JSON.stringify(normalize(value))) } catch { /* storage disabled */ }
}
export function applyPreferences(root: HTMLElement, value: Preferences) {
  for (const key of keys) {
    const attr = `data-if-a11y-${key}`
    if (value[key]) root.setAttribute(attr, String(value[key]))
    else root.removeAttribute(attr)
  }
}
