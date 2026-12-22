import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n/context'
import { set, useUI, wallApi } from './store'
import { isLatin, splitText } from './text'

/* ---------- under the collage: her words at a whisper, guide lines, a name lattice ---------- */
export function Backdrop({ manifesto, tagline, wordmark }) {
  return (
    <div className="v2-backdrop" aria-hidden="true">
      <div className="v2-guides">
        <i className="dash" />
        <i />
        <i className="dash" />
      </div>
      <div className="v2-manifesto">
        {manifesto &&
          Array.from({ length: 9 }, (_, i) => (
            <p key={i}>{manifesto}</p>
          ))}
      </div>
      <div className="v2-right">
        <div className="v2-tagline">
          <h2>{tagline[0]}</h2>
          <h2>{tagline[1]}</h2>
        </div>
        <div className="v2-lattice">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i}>
              <p className="in1">
                <span>{wordmark}®</span>
                <span>Stories &amp; Strategy</span>
              </p>
              <p>
                <span>{wordmark}®</span>
                <span>{wordmark}®</span>
              </p>
              <p className="in2">
                <span>Words &amp; Work</span>
                <span>{wordmark}®</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------- the big title, inverted against whatever passes under it ---------- */
export function Title({ lines, greeting, moreLabel }) {
  const ready = useUI((s) => s.ready)
  const about = useUI((s) => s.about)
  return (
    <div className="v2-title">
      {greeting && <p className={`v2-greeting ${ready && !about ? 'on' : ''}`}>{greeting}</p>}
      <button className={`v2-more ${ready && !about ? 'on' : ''}`} onClick={() => set({ about: true })}>
        <span className="v2-arrow-swap" aria-hidden="true">
          <Arrow />
          <Arrow />
        </span>
        <span>{moreLabel}</span>
      </button>
      <h1 className={ready ? 'is-in' : ''}>
        {lines.map((l, i) => (
          <span key={i} className="v2-line">
            <span className="v2-line-in">
              {splitText(l).map((ch, k) => (
                <span key={k} className="v2-char" style={{ transitionDelay: `${0.25 + i * 0.12 + k * (isLatin(l) ? 0.022 : 0.09)}s` }}>
                  {/^\s+$/.test(ch) ? '\u00A0' : ch}
                </span>
              ))}
              {i === 0 && (
                <sup className="v2-char" style={{ transitionDelay: `${0.25 + l.length * 0.022}s` }}>
                  ®
                </sup>
              )}
            </span>
          </span>
        ))}
      </h1>
    </div>
  )
}

export function Arrow({ dir = 'right', className = '' }) {
  const rot = { left: 0, right: 180, up: 90, down: -90 }[dir]
  return (
    <svg viewBox="0 0 12 12" className={`v2-arrow ${className}`} style={{ rotate: `${rot}deg` }} fill="none" stroke="currentColor" strokeWidth={1.2}>
      <path d="M11 6H1.5M5.5 2 1.5 6l4 4" />
    </svg>
  )
}

/* ---------- top bar ---------- */
export function Header({ s, count, theme, onToggleTheme, onSurprise }) {
  const { lang, toggle } = useLang()
  const hi = lang === 'hi'
  const work = useUI((x) => x.work)
  const about = useUI((x) => x.about)
  const story = useUI((x) => x.story)
  const home = !work && !about && !story
  return (
    <header className="v2-header">
      <nav className="v2-nav-left">
        <button className={`v2-link ${home ? '' : 'dim'}`} onClick={() => set({ work: false, about: false, story: false, viewer: null })}>
          {hi ? 'इंडेक्स' : 'Index'},
        </button>
        <button className={`v2-link ${work ? '' : 'dim-m'}`} onClick={() => set((x) => ({ work: !x.work, about: false, story: false }))}>
          {hi ? 'काम' : 'Work'} <sup>({String(count).padStart(2, '0')})</sup>,
        </button>
        <button className={`v2-link ${about ? '' : 'dim-m'}`} onClick={() => set((x) => ({ about: !x.about, work: false, story: false }))}>
          {hi ? 'परिचय' : 'About'},
        </button>
        <button className={`v2-link ${story ? '' : 'dim-m'}`} onClick={() => set((x) => ({ story: !x.story, storyTarget: '', work: false, about: false }))}>
          {hi ? 'सब कुछ' : 'Everything'}
        </button>
      </nav>
      <nav className="v2-nav-right">
        {s.show_surprise !== 'false' && (
          <button className="v2-link" onClick={onSurprise} title={hi ? 'कुछ भी दिखाओ' : 'Surprise me'}>
            ✦ <span className="v2-hide-s">{hi ? 'सरप्राइज़' : 'Surprise me'}</span>
          </button>
        )}
        {s.show_lang_toggle !== 'false' && (
          <button className="v2-link" onClick={toggle} aria-label="Change language">
            {hi ? 'EN' : 'हिं'}
          </button>
        )}
        {s.show_theme_toggle !== 'false' && (
          <button className="v2-link" onClick={onToggleTheme} aria-label="Light or dark">
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        )}
        <button className="v2-link v2-talk" onClick={() => set({ story: true, storyTarget: 'contact', work: false, about: false })}>
          {hi ? 'बात करें' : "Let's talk"}
        </button>
      </nav>
    </header>
  )
}

/* ---------- local time and place, ticking in the corner ---------- */
export function Clock({ place, timeZone }) {
  const ready = useUI((s) => s.ready)
  const { lang } = useLang()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  let time
  try {
    time = now.toLocaleTimeString('en-GB', { timeZone, hour12: false })
  } catch {
    time = now.toLocaleTimeString('en-GB', { hour12: false })
  }
  return (
    <div className={`v2-clock ${ready ? 'on' : ''}`}>
      <span>
        {place} <b>{time}</b>
      </span>
      <span>{lang === 'hi' ? 'खींचें · स्क्रॉल · घूमें' : 'Drag · Scroll · Wander'}</span>
    </div>
  )
}

/* ---------- paper cover while the first pictures come in ---------- */
export function Loader({ label }) {
  const ready = useUI((s) => s.ready)
  const progress = useUI((s) => s.progress)
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setGone(true), 1200)
    return () => clearTimeout(t)
  }, [ready])
  if (gone) return null
  return (
    <div className={`v2-loader ${ready ? 'out' : ''}`}>
      <span className="v2-mono dim">{label}</span>
      <span className="v2-mono">{String(Math.round(progress * 100)).padStart(3, '0')}%</span>
      <span className="v2-loader-bar" style={{ width: `${progress * 100}%` }} />
    </div>
  )
}

/* ---------- a dot that becomes a label over the wall: Drag, View or Play ---------- */
export function Cursor({ labels }) {
  const dot = useRef(null)
  const text = useRef(null)
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return
    const el = dot.current
    const txt = text.current
    const p = { x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2, s: 0 }
    let mode = 'off'
    let seen = false
    const setMode = (m) => {
      if (m === mode) return
      mode = m
      el.dataset.mode = m
      txt.textContent = labels[m] || ''
    }
    const move = (e) => {
      p.tx = e.clientX
      p.ty = e.clientY
      if (!seen) {
        p.x = p.tx
        p.y = p.ty
        seen = true
      }
      const t = e.target
      const piece = t?.closest?.('[data-piece]')
      if (piece) setMode(piece.dataset.kind === 'play' ? 'play' : 'view')
      else if (t?.closest?.('[data-wall]') || wallApi.dragging) setMode('drag')
      else setMode('off')
    }
    const leave = () => setMode('off')
    addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', leave)
    let raf = 0
    let last = performance.now()
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const k = 1 - Math.exp(-dt * 18)
      p.x += (p.tx - p.x) * k
      p.y += (p.ty - p.y) * k
      const ts = mode === 'off' ? 0 : wallApi.dragging ? 0.72 : mode === 'drag' ? 1 : 1.18
      p.s += (ts - p.s) * (1 - Math.exp(-dt * 12))
      el.style.transform = `translate3d(${p.x}px,${p.y}px,0) translate(-50%,-50%) scale(${p.s.toFixed(3)})`
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [labels])
  return (
    <div ref={dot} className="v2-cursor" data-mode="off" aria-hidden="true">
      <span ref={text} className="v2-mono" />
    </div>
  )
}
