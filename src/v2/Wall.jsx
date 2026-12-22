import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { get, set, useUI, wallApi } from './store'
import { Mark } from './Marks'
import Motion from './Motion'

/* The wall: an endless collage of her work that you drag around.
   Pieces sit on one tile that wraps in every direction (a torus), so only a
   few dozen elements exist however far you go. Input moves a *target*; what
   you see eases after it, so drags, flicks, the wheel and the arrow keys all
   glide. Each piece has its own depth (parallax), leans into the motion, and
   the whole plane sinks back under perspective while it moves fast. */

const CELL = 300 // grid cell the layout is made on
const PAD = 320 // a piece wraps once it is this far past the left/top edge
const PERSPECTIVE = 700
const MIN_WORKS = 36 // repeat the work until the wall feels full
const WIDTHS = [190, 250, 210, 160, 220, 270, 175, 235, 200]
const MARKS = ['asterisk', 'burst', 'scribble', 'arrow', 'ring', 'register']

function rng(seed) {
  let a = seed * 2654435761
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const range = (r, a, b) => a + (b - a) * r()
const mod = (a, n) => ((a % n) + n) % n

// the things to hang: works (repeated to fill), brand logos and hand-drawn marks in between
function makeEntries(pieces, logos) {
  const works = []
  if (pieces.length) {
    const times = Math.max(1, Math.ceil(MIN_WORKS / pieces.length))
    for (let t = 0; t < times; t++) pieces.forEach((p, i) => works.push({ type: 'art', key: `${p.key}~${t}`, index: i }))
  }
  const out = []
  let m = 0
  let l = 0
  works.forEach((w, i) => {
    out.push(w)
    if (i % 6 === 5) {
      out.push({ type: 'mark', key: `mark-${m}`, mark: MARKS[m % MARKS.length], n: m })
      m++
    }
    if (logos.length && i % 8 === 3 && l < logos.length * 2) {
      out.push({ type: 'logo', key: `logo-${l}`, logo: l % logos.length })
      l++
    }
  })
  return out
}

function layout(entries, pieces, k) {
  const C = CELL * k
  const r = rng(29)
  const n = entries.length
  const cols = Math.max(4, Math.ceil(Math.sqrt(n)))
  const rows = Math.max(4, Math.ceil(n / cols))
  const cells = Array.from({ length: cols * rows }, (_, k) => k)
  for (let k = cells.length - 1; k > 0; k--) {
    const j = Math.floor(r() * (k + 1))
    ;[cells[k], cells[j]] = [cells[j], cells[k]]
  }
  const placed = entries.map((e, i) => {
    const c = cells[i]
    const col = c % cols
    const row = Math.floor(c / cols)
    let w
    let h
    if (e.type === 'art') {
      const p = pieces[e.index]
      w = WIDTHS[i % WIDTHS.length] * (p.tall ? 0.72 : 1) * k
      h = w / p.aspect
      if (h > 330 * k) {
        h = 330 * k
        w = h * p.aspect
      }
    } else if (e.type === 'logo') {
      w = range(r, 80, 120) * k
      h = w * 0.7
    } else {
      w = range(r, 56, 150) * k
      h = w * 0.8
    }
    // brick-offset rows so the grid never reads as a grid
    const x = (col + (row % 2) * 0.5) * C + range(r, -0.15, 1) * Math.max(10, C - w * 0.8)
    const y = row * C + range(r, -0.1, 1) * Math.max(10, C - h * 0.75)
    const z = e.type === 'art' ? range(r, 0.84, 1.14) : 1.22
    return { i, x, y, w, h, z, tilt: range(r, 0.6, 1.4), rotate: e.type === 'art' ? 0 : range(r, -18, 18) }
  })
  return { placed, baseW: cols * C, baseH: rows * C }
}

const tileW = (base) => Math.max(base, innerWidth + PAD + 40)
const tileH = (base) => Math.max(base, innerHeight + PAD + 40)

function onScreen(p, baseW, baseH) {
  const sx = tileW(baseW) / baseW
  const sy = tileH(baseH) / baseH
  const x = mod(p.x * sx, baseW * sx) - PAD
  const y = mod(p.y * sy, baseH * sy) - PAD
  return x < innerWidth && x + p.w > 0 && y < innerHeight && y + p.h > 0
}

let wallEl = null
let preloaded = false

export default function Wall({ pieces, logos, accent }) {
  const ready = useUI((s) => s.ready)
  const about = useUI((s) => s.about)
  const blocked = useUI((s) => s.work || s.story || s.viewer !== null)

  const entries = useMemo(() => makeEntries(pieces, logos), [pieces, logos])
  const sig = entries.map((e) => e.key).join('|')
  // smaller pieces on small screens
  const k = innerWidth < 700 ? 0.62 : innerWidth < 1100 ? 0.82 : 1
  // positions only change when the list of things changes, not when a title is edited
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const { placed, baseW, baseH } = useMemo(() => layout(entries, pieces, k), [sig, k])

  const plane = useRef(null)
  const wall = useRef(null)
  const items = useRef([])
  const drag = useRef({ moved: false, active: false })
  const live = useRef({ placed, baseW, baseH, entries, pieces, blocked: blocked || about, ready })
  // the moving pieces nearest the middle play by themselves (a few at a time)
  const [playing, setPlaying] = useState([])
  useEffect(() => {
    live.current = { placed, baseW, baseH, entries, pieces, blocked: blocked || about, ready }
  })

  // the opening view first, then the rest; lift the loader once the first view is in
  useEffect(() => {
    if (preloaded) return
    preloaded = true
    const first = placed.filter((p) => entries[p.i].type === 'art' && onScreen(p, baseW, baseH))
    const urls = [...new Set(first.map((p) => pieces[entries[p.i].index].image).filter(Boolean))]
    if (!urls.length) {
      setTimeout(() => set({ progress: 1, ready: true }), 300)
      return
    }
    let done = 0
    const tick = () => {
      done++
      set({ progress: done / urls.length })
      if (done === urls.length) setTimeout(() => set({ ready: true }), 250)
    }
    urls.forEach((u) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = img.onerror = tick
      img.src = u
    })
    // never keep people waiting on one slow picture
    const cap = setTimeout(() => set({ progress: 1, ready: true }), 6000)
    return () => clearTimeout(cap)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    wallEl = wall.current
    const el = wall.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const st = {
      tx: 0, ty: 0, // where input says we should be
      x: 0, y: 0, // where we are drawn
      vx: 0, vy: 0, // fling speed, px per 60 Hz frame
      mvx: 0, mvy: 0, // speed of the drawn position, px per second
      picked: 0, playing: '',
      sx: 0, sy: 0, // smoothed on-screen speed, for tilt and depth
      depth: 240, // the opening starts pushed in towards the viewer
      dragging: false, px: 0, py: 0, ox: 0, oy: 0, lt: 0, idle: 0,
    }
    let vw = innerWidth
    let vh = innerHeight
    const resize = () => {
      vw = innerWidth
      vh = innerHeight
    }

    const down = (e) => {
      if (live.current.blocked || e.button !== 0) return
      st.dragging = wallApi.dragging = true
      st.px = st.ox = e.clientX
      st.py = st.oy = e.clientY
      st.lt = performance.now()
      st.vx = st.vy = 0
      drag.current.moved = false
      drag.current.active = true
      el.setPointerCapture(e.pointerId)
    }
    const move = (e) => {
      if (!st.dragging) return
      const now = performance.now()
      const dt = Math.max(1, now - st.lt) / 16.67
      const dx = e.clientX - st.px
      const dy = e.clientY - st.py
      st.px = e.clientX
      st.py = e.clientY
      st.lt = now
      st.tx += dx
      st.ty += dy
      st.vx = st.vx * 0.3 + (dx / dt) * 0.7
      st.vy = st.vy * 0.3 + (dy / dt) * 0.7
      st.idle = 0
      if (Math.hypot(e.clientX - st.ox, e.clientY - st.oy) > 6) drag.current.moved = true
    }
    const up = (e) => {
      if (!st.dragging) return
      st.dragging = wallApi.dragging = false
      drag.current.active = false
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
      // a pointer that stopped before letting go should not fling
      if (performance.now() - st.lt > 80) st.vx = st.vy = 0
      if (drag.current.moved) return
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-piece]')
      if (hit) set({ viewer: Number(hit.dataset.piece) })
    }
    const wheel = (e) => {
      if (live.current.blocked) return
      e.preventDefault()
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1
      // a fast mouse wheel can send huge jumps: cap each one so the glide stays even
      const cap = (v) => Math.max(-140, Math.min(140, v * k))
      st.tx -= cap(e.shiftKey ? e.deltaY : e.deltaX) * 0.9
      st.ty -= cap(e.shiftKey ? 0 : e.deltaY) * 0.9
      st.idle = 0
    }
    const key = (e) => {
      if (live.current.blocked || e.target.closest?.('input, textarea, select')) return
      const step = 280
      if (e.key === 'ArrowLeft') st.tx += step
      else if (e.key === 'ArrowRight') st.tx -= step
      else if (e.key === 'ArrowUp') st.ty += step
      else if (e.key === 'ArrowDown') st.ty -= step
      else return
      st.idle = 0
    }

    // glide so that one piece (by its index in the pieces list) lands in the middle
    wallApi.flyTo = (pieceIndex) => {
      const { placed: pl, baseW: bw, baseH: bh, entries: en } = live.current
      const W = tileW(bw)
      const H = tileH(bh)
      const sx = W / bw
      const sy = H / bh
      const all = pl.filter((p) => en[p.i]?.type === 'art' && en[p.i].index === pieceIndex)
      if (!all.length) return false
      // the copy that is closest to the middle right now
      const dist = (p) => {
        const x = mod(p.x * sx + st.tx * p.z, W) - PAD + p.w / 2
        const y = mod(p.y * sy + st.ty * p.z, H) - PAD + p.h / 2
        return { p, dx: vw / 2 - x, dy: vh / 2 - y }
      }
      const best = all.map(dist).sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy))[0]
      st.vx = st.vy = 0
      st.tx += best.dx / best.p.z
      st.ty += best.dy / best.p.z
      st.idle = 0
      return true
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    addEventListener('keydown', key)
    addEventListener('resize', resize)

    let raf = 0
    let last = performance.now()
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const f = dt * 60
      const L = live.current

      if (!st.dragging) {
        st.tx += st.vx * f
        st.ty += st.vy * f
        const decay = Math.pow(0.94, f)
        st.vx *= decay
        st.vy *= decay
        st.idle += dt
        // left alone, the wall drifts
        if (!reduced && st.idle > 3 && L.ready && !L.blocked) {
          const ramp = Math.min(1, (st.idle - 3) / 3)
          st.tx -= 10 * dt * ramp
          st.ty -= 6 * dt * ramp
        }
      }
      // the drawn position follows the target on a critically damped spring: it eases in
      // and eases out with no overshoot, so wheel notches and flicks glide instead of jump
      const w = st.dragging ? 26 : 9 // how tight the spring is
      const x0 = st.x
      const y0 = st.y
      for (let left = dt; left > 0; left -= 1 / 240) {
        const h = Math.min(left, 1 / 240)
        st.mvx += ((st.tx - st.x) * w * w - st.mvx * 2 * w) * h
        st.mvy += ((st.ty - st.y) * w * w - st.mvy * 2 * w) * h
        st.x += st.mvx * h
        st.y += st.mvy * h
      }
      const mx = st.x - x0
      const my = st.y - y0
      const s = 1 - Math.exp(-dt * 8)
      st.sx += (mx / Math.max(f, 0.01) - st.sx) * s
      st.sy += (my / Math.max(f, 0.01) - st.sy) * s

      // faster = the plane sinks further back
      const speed = Math.hypot(st.sx, st.sy)
      const target = L.ready ? -Math.min(speed * 3.2, 160) : 240
      st.depth += (target - st.depth) * (1 - Math.exp(-dt * (L.ready && st.depth > 1 ? 1.6 : 5)))
      if (plane.current) plane.current.style.transform = `translate3d(0,0,${st.depth.toFixed(2)}px)`

      // pieces lean into the motion like cards in a breeze
      const ry = Math.max(-14, Math.min(14, st.sx * 0.35))
      const rx = Math.max(-14, Math.min(14, -st.sy * 0.35))

      const W = tileW(L.baseW)
      const H = tileH(L.baseH)
      const sx = W / L.baseW
      const sy = H / L.baseH
      // every so often, once the wall has settled, pick the moving pieces nearest the middle
      const pick = now - st.picked > 700 && speed < 1.5 && L.ready && !L.blocked
      const near = []
      if (pick) st.picked = now
      for (const p of L.placed) {
        const node = items.current[p.i]
        if (!node) continue
        const x = mod(p.x * sx + st.x * p.z, W) - PAD
        const y = mod(p.y * sy + st.y * p.z, H) - PAD
        const vis = x < vw + 40 && x + p.w > -40 && y < vh + 40 && y + p.h > -40
        node.style.visibility = vis ? 'visible' : 'hidden'
        if (pick && vis) {
          const e = L.entries[p.i]
          const pc = e?.type === 'art' ? L.pieces[e.index] : null
          if (pc && (pc.youtube || pc.video)) {
            const inside = x > -p.w * 0.2 && x + p.w < vw + p.w * 0.2 && y > 40 && y + p.h < vh + p.h * 0.2
            if (inside) near.push([Math.hypot(x + p.w / 2 - vw / 2, y + p.h / 2 - vh / 2), p.i])
          }
        }
        if (vis) {
          node.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotateX(${(rx * p.tilt).toFixed(2)}deg) rotateY(${(ry * p.tilt).toFixed(2)}deg)`
        }
      }
      if (pick) {
        const most = vw < 700 ? 1 : 2
        const next = near.sort((a, b) => a[0] - b[0]).slice(0, most).map((n) => n[1]).sort((a, b) => a - b)
        if (next.join() !== st.playing) {
          st.playing = next.join()
          setPlaying(next)
        }
      } else if (L.blocked && st.playing) {
        st.playing = ''
        setPlaying([])
      }
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
      removeEventListener('keydown', key)
      removeEventListener('resize', resize)
      wallApi.flyTo = null
      wallEl = null
    }
    // the loop reads everything through refs, so it starts once
  }, [])

  // opening order: pieces nearest the middle of the first view land first
  const sx = tileW(baseW) / baseW
  const sy = tileH(baseH) / baseH
  const cx = innerWidth / 2
  const cy = innerHeight / 2
  const show = ready && !about

  return (
    <div
      ref={wall}
      data-wall
      className="v2-wall"
      style={{ perspective: `${PERSPECTIVE}px` }}
      aria-label="Collage of her work. Drag, scroll or use the arrow keys to move around."
    >
      <div ref={plane} className="v2-plane">
        {placed.map((p) => {
          const e = entries[p.i]
          if (!e) return null
          const x0 = mod(p.x * sx, baseW * sx) - PAD + p.w / 2
          const y0 = mod(p.y * sy, baseH * sy) - PAD + p.h / 2
          const delay = Math.min(1100, Math.hypot(x0 - cx, y0 - cy) * 0.75)
          const first = onScreen(p, baseW, baseH)
          return (
            <div
              key={e.key}
              ref={(n) => {
                items.current[p.i] = n
              }}
              className="v2-slot"
              style={{ width: p.w, zIndex: Math.round(p.z * 10) }}
            >
              <div className="v2-reveal" data-show={show ? '1' : '0'} style={{ transitionDelay: show ? `${delay}ms` : '0ms' }}>
                {e.type === 'art' ? (
                  <Work piece={pieces[e.index]} index={e.index} h={p.h} drag={drag} eager={first || ready} auto={playing.includes(p.i)} />
                ) : e.type === 'logo' ? (
                  <div className="v2-focus v2-logo" style={{ transform: `rotate(${p.rotate}deg)` }}>
                    <img src={logos[e.logo].image} alt={logos[e.logo].name} draggable={false} decoding="async" loading="lazy" />
                  </div>
                ) : (
                  <div className="v2-focus v2-mark" style={{ transform: `rotate(${p.rotate}deg)` }}>
                    <Mark kind={e.mark} color={e.n % 3 === 1 ? accent : 'currentColor'} />
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// a picture that shows a soft shimmer until it has loaded
export function Pic({ src, alt = '', eager = true, className = '', fit = 'cover', natural = false }) {
  const [state, setState] = useState('wait')
  return (
    <div className={`v2-pic ${state} ${natural ? 'natural' : ''} ${className}`}>
      {src && eager && state !== 'bad' && (
        <img
          src={src}
          alt={alt}
          draggable={false}
          decoding="async"
          style={{ objectFit: fit }}
          onLoad={() => setState('ok')}
          onError={() => setState('bad')}
        />
      )}
    </div>
  )
}

const Work = memo(function Work({ piece, index, h, drag, eager, auto }) {
  const [hover, setHover] = useState(false)
  const self = useRef(null)

  useEffect(() => {
    wallEl?.classList.toggle('has-hover', hover)
    self.current?.classList.toggle('is-hover', hover)
  }, [hover])

  return (
    <div
      ref={self}
      data-piece={index}
      data-kind={piece.youtube || piece.video || piece.drive ? 'play' : 'view'}
      className="v2-focus v2-work"
      onPointerEnter={() => !drag.current.active && !get().viewer && setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div className="v2-lift" style={{ height: h }}>
        {piece.image ? (
          <Pic src={piece.image} alt={piece.title || ''} eager={eager} />
        ) : (
          eager && <video className="v2-hover-video" src={`${piece.video}#t=0.5`} muted playsInline preload="metadata" />
        )}
        <Motion piece={piece} on={eager && (hover || auto)} />
        {(piece.youtube || piece.video || piece.drive) && <span className="v2-badge">▶</span>}
      </div>
      <div className={`v2-caption ${hover ? 'on' : ''}`}>
        {piece.title ? String(piece.title).slice(0, 60) : ''}
        {piece.sub && <span> — {String(piece.sub).slice(0, 40)}</span>}
      </div>
    </div>
  )
})
