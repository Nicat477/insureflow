// Directional hysteresis prevents flicker from tiny scroll/bounce movements.
export type ScrollState = { last: number; anchor: number; direction: -1 | 0 | 1; hidden: boolean }
export function initialScrollState(y: number): ScrollState {
  const position = Math.max(0, y)
  return { last: position, anchor: position, direction: 0, hidden: false }
}
export function nextScrollState(state: ScrollState, rawY: number): ScrollState {
  const y = Math.max(0, rawY)
  if (y <= 12) return initialScrollState(y)
  if (y === state.last) return state
  const direction = y > state.last ? 1 : -1
  const anchor = direction === state.direction ? state.anchor : state.last
  const distance = Math.abs(y - anchor)
  const hidden = distance >= 16 ? direction === 1 : state.hidden
  return { last: y, anchor, direction, hidden }
}
