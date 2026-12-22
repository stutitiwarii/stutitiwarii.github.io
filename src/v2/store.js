import { useSyncExternalStore } from 'react'

// One small store for the new look: which layer is open, loading progress, the work filter.
let state = {
  ready: false, // first view of the wall is in: the loader can lift
  progress: 0,
  about: false,
  work: false, // the left drawer with every piece of work
  story: false, // the full sheet with every classic section
  storyTarget: '', // section to scroll to when the sheet opens
  viewer: null, // index into the pieces list
  filter: 'all',
}
const subs = new Set()

export function set(patch) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  subs.forEach((f) => f())
}
export const get = () => state

export function useUI(sel) {
  return useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => sel(state),
  )
}

// Escape closes one layer at a time, top first
export function closeTop() {
  const s = state
  if (s.viewer !== null) return set({ viewer: null })
  if (s.story) return set({ story: false })
  if (s.work) return set({ work: false })
  if (s.about) return set({ about: false })
}

// the wall registers a mover here so other parts (Surprise me) can glide it to a piece
export const wallApi = { flyTo: null, dragging: false }
