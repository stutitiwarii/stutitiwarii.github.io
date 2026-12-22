import { useEffect } from 'react'
import Lenis from 'lenis'

// Smooth, eased wheel scrolling inside one scroll box (the classic look does this for the page)
export default function useSmooth(wrapper, content, on) {
  useEffect(() => {
    if (!on || !wrapper.current || !content.current) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({
      wrapper: wrapper.current,
      content: content.current,
      duration: 1.1,
      smoothWheel: true,
      anchors: true,
    })
    let raf = requestAnimationFrame(function loop(t) {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    })
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [wrapper, content, on])
}
