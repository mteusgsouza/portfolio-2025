import type { MouseEvent } from 'react'

/** Feeds the cursor position to a `.spotlight` element as --mx / --my. */
export function trackSpotlight(event: MouseEvent<HTMLElement>) {
  const target = event.currentTarget
  const rect = target.getBoundingClientRect()
  target.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  target.style.setProperty('--my', `${event.clientY - rect.top}px`)
}
