// Several popups (and the opening screen) can lock page scrolling at once.
// Each lock is counted, so closing one popup never unlocks the page while another is still open.
let locks = 0

export function lockScroll() {
  locks++
  document.body.style.overflow = 'hidden'
  let released = false
  return () => {
    if (released) return
    released = true
    locks = Math.max(0, locks - 1)
    if (locks === 0) document.body.style.overflow = ''
  }
}
