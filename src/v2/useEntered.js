import { useEffect, useState } from 'react'

// true one frame after `on` (or `key`) changes, so CSS entrances can play
export function useEntered(on, key) {
  const [inn, setIn] = useState(false)
  useEffect(() => {
    if (!on) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIn(false)
      return
    }
    let b = 0
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => setIn(true))
    })
    return () => {
      cancelAnimationFrame(a)
      cancelAnimationFrame(b)
      setIn(false)
    }
  }, [on, key])
  return inn
}
