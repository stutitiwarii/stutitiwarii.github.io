import { useEffect, useRef, useState } from 'react'
import { useEntered } from './useEntered'
import { splitText } from './text'
import useSmooth from './useSmooth'
import Motion from './Motion'
import { useLang } from '../i18n/context'
import { getYouTubeId } from '../lib/youtube'
import { set, useUI } from './store'
import { KINDS, kindName } from './pieces'
import { Arrow } from './Chrome'
import { Pic } from './Wall'

const pad2 = (n) => String(n).padStart(2, '0')

/* ---------- left drawer: every piece of work, filterable. Closed, a tab peeks in ---------- */
export function WorkDrawer({ pieces, s }) {
  const { lang } = useLang()
  const hi = lang === 'hi'
  const open = useUI((x) => x.work)
  const ready = useUI((x) => x.ready)
  const filter = useUI((x) => x.filter)
  const scroller = useRef(null)
  const grid = useRef(null)
  useSmooth(scroller, grid, open)
  const kinds = KINDS.filter((k) => pieces.some((p) => p.kind === k.id))
  const list = filter === 'all' ? pieces : pieces.filter((p) => p.kind === filter)
  const count = (k) => pad2(k === 'all' ? pieces.length : pieces.filter((p) => p.kind === k).length)
  const entered = useEntered(open)
  const gridIn = useEntered(open, filter)
  const teaser = pieces.filter((p) => p.image).slice(0, 6)
  const title = hi ? 'काम' : 'Work'
  const portrait = s.hero_cutout || s.hero_image || s.about_image

  // which cards are on screen: the first few videos among them play by themselves
  const [seen, setSeen] = useState(() => new Set())
  useEffect(() => {
    const root = scroller.current
    if (!open || !root) return
    const io = new IntersectionObserver(
      (es) =>
        setSeen((prev) => {
          const next = new Set(prev)
          es.forEach((e) => (e.intersectionRatio >= 0.6 ? next.add(e.target.dataset.key) : next.delete(e.target.dataset.key)))
          return next
        }),
      { root, threshold: [0, 0.6] },
    )
    root.querySelectorAll('[data-key]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [open, filter, list.length])
  const most = typeof window !== 'undefined' && innerWidth < 760 ? 1 : 3
  const autoKeys = new Set(list.filter((p) => (p.youtube || p.video) && seen.has(p.key)).slice(0, most).map((p) => p.key))

  return (
    <>
      <div className={`v2-scrim blur ${open ? 'on' : ''}`} onClick={() => set({ work: false })} />
      {portrait && (
        <div className={`v2-drawer-hero ${open ? 'on' : ''}`} onClick={() => set({ work: false })} aria-hidden="true">
          <Pic src={portrait} eager={ready} fit="contain" />
        </div>
      )}
      <section aria-label={title} className={`v2-drawer ${open ? 'open' : ready ? 'peek' : ''}`}>
        <button className={`v2-side-close left ${open ? 'on' : ''}`} onClick={() => set({ work: false })}>
          {hi ? 'बंद करें' : 'Close'}
        </button>
        <div className="v2-drawer-in">
          <button className={`v2-teaser ${open ? 'off' : ''}`} onClick={() => set({ work: true, about: false })} aria-label="Open work">
            <span className="v2-teaser-tab">
              <span className="v2-mono accent">{pad2(pieces.length)}</span>
              <span className="v2-teaser-word">{title}</span>
              <span className="v2-roundarrow">
                <Arrow />
                <Arrow />
              </span>
            </span>
            <span className="v2-teaser-body">
              <span className="v2-teaser-head">
                <span className="v2-t-title">{hi ? 'दीवार पर सब कुछ' : 'All of the wall'}</span>
                <span className="v2-mono dim">
                  {pieces.length} {hi ? 'काम' : 'pieces'} · {kinds.length} {hi ? 'तरह के' : 'kinds'}
                </span>
              </span>
              <span className="v2-teaser-grid">
                {teaser.map((p, i) => (
                  <span key={p.key} style={{ transitionDelay: `${0.12 + i * 0.05}s` }}>
                    <Pic src={p.image} eager={ready} />
                  </span>
                ))}
              </span>
              <span className="v2-teaser-foot">
                {hi ? 'सारा काम देखें' : 'Open all work'} <Arrow />
              </span>
            </span>
          </button>

          <div ref={scroller} className={`v2-drawer-scroll ${open ? 'on' : ''}`}>
            <div ref={grid} className="v2-drawer-grid">
              <h2 className={`v2-display ${entered ? 'is-in' : ''}`}>
                {splitText(title).map((ch, k) => (
                  <span key={k} className="v2-char" style={{ transitionDelay: `${0.2 + k * 0.025}s` }}>
                    {ch}
                  </span>
                ))}
              </h2>
              <div className="v2-filters-col">
                <ul className={`v2-filters v2-stagger ${entered ? 'is-in' : ''}`} style={{ '--base': '0.35s' }}>
                  {[{ id: 'all' }, ...kinds].map((k, i) => (
                    <li key={k.id} style={{ '--i': i }}>
                      <button
                        className={filter === k.id ? 'on' : ''}
                        onClick={() => {
                          set({ filter: k.id })
                          scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                      >
                        <i />
                        <span>{k.id === 'all' ? (hi ? 'सब' : 'All') : kindName(k.id, s, lang)}</span>
                        <sup>({count(k.id)})</sup>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="v2-blurb">{s.about_availability || s.hero_subtitle}</p>
              </div>
              <div className="v2-cards-col">
                <ul key={filter} className={`v2-cards v2-stagger ${gridIn ? 'is-in' : ''}`} style={{ '--base': '0.3s' }}>
                  {list.map((p, i) => (
                    <li key={p.key} style={{ '--i': Math.min(i, 9) }}>
                      <button className="v2-card" data-key={p.key} onClick={() => set({ viewer: pieces.indexOf(p) })}>
                        <span className="v2-card-pic">
                          <Pic src={p.image} eager={open} natural />
                          <Motion piece={p} on={open && autoKeys.has(p.key)} />
                          <span className="v2-card-view v2-mono">{p.youtube || p.video || p.drive ? '▶ Play' : hi ? 'देखें →' : 'View →'}</span>
                        </span>
                        <span className="v2-card-text">
                          <span className="v2-card-title">{p.title || kindName(p.kind, s, lang)}</span>
                          <span className="dim">{p.sub || kindName(p.kind, s, lang)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="v2-drawer-foot">
                  <button onClick={() => scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })}>
                    {hi ? 'ऊपर जाएँ' : 'Back to top'} <Arrow dir="up" />
                  </button>
                  <span>
                    {s.brand_name}
                    <sup>®</sup>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

/* ---------- right sheet with her story; the wall clears and one picture flips in the middle ---------- */
export function AboutSheet({ s, slides, stats, experience }) {
  const { lang } = useLang()
  const hi = lang === 'hi'
  const open = useUI((x) => x.about)
  const inn = useEntered(open)
  const sheet = useRef(null)
  const sheetIn = useRef(null)
  useSmooth(sheet, sheetIn, open)
  const paras = String(s.about_text || '')
    .split(/\n\s*\n|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean)
  const links = [
    s.email && { href: `mailto:${s.email}`, label: s.email },
    s.instagram && { href: s.instagram, label: 'Instagram' },
    s.linkedin && { href: s.linkedin, label: 'LinkedIn' },
    s.facebook && { href: s.facebook, label: 'Facebook' },
  ].filter(Boolean)
  const now = experience[0]

  return (
    <>
      <Slideshow open={open} slides={slides} />
      <div className={`v2-scrim m-only ${open ? 'on' : ''}`} onClick={() => set({ about: false })} />
      <aside ref={sheet} className={`v2-about ${open ? 'open' : ''}`} aria-hidden={!open} aria-label="About">
        <div ref={sheetIn} className="v2-about-in">
          <div className={`v2-stagger v2-about-text ${inn ? 'is-in' : ''}`} style={{ '--base': '0.35s' }}>
            {s.about_title && (
              <p className="v2-about-title" style={{ '--i': 0 }}>
                {s.about_title}
              </p>
            )}
            {paras.map((p, i) => (
              <p key={i} className="v2-indent" style={{ '--i': (i + 1) * 1.5 }}>
                {p}
              </p>
            ))}
          </div>
          <div className={`v2-stagger v2-about-bottom ${inn ? 'is-in' : ''}`} style={{ '--base': '0.75s' }}>
            {stats.length > 0 && (
              <div className="v2-stats">
                {stats.map((x) => (
                  <div key={x.id}>
                    <b>
                      {x.value}
                      {x.suffix}
                    </b>
                    <span className="dim">{x.label}</span>
                  </div>
                ))}
              </div>
            )}
            {now && (
              <div>
                <span className="v2-mono accent">{hi ? 'अभी' : 'Now'}</span>
                <p>{now.role}</p>
                <p className="dim">
                  {now.company} · {now.period}
                </p>
              </div>
            )}
            <div>
              <span className="v2-mono accent">{s.about_availability || (hi ? 'संपर्क' : 'Get in touch')}</span>
              {s.about_location && <p>{s.about_location}</p>}
              <div className="v2-about-links">
                {links.map((l) => (
                  <a key={l.href} href={l.href} target={l.href.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer" className="v2-underline">
                    {l.label}
                  </a>
                ))}
                {s.resume_url && /\.(pdf|docx?)(\?|$)/i.test(s.resume_url) && (
                  <a href={s.resume_url} target="_blank" rel="noopener noreferrer" className="v2-underline">
                    {hi ? 'रिज़्यूमे' : 'Resume'} ↗
                  </a>
                )}
              </div>
            </div>
            <button className="v2-pill" onClick={() => set({ about: false, story: true, storyTarget: 'about' })}>
              {hi ? 'पूरी कहानी पढ़ें' : 'Read the full story'} <Arrow />
            </button>
          </div>
        </div>
        <button className={`v2-side-close right ${open ? 'on' : ''}`} onClick={() => set({ about: false })}>
          {hi ? 'बंद करें' : 'Close'}
        </button>
      </aside>
    </>
  )
}

function Slideshow({ open, slides }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!open || slides.length < 2) return
    const t = setInterval(() => setI((k) => (k + 1) % slides.length), 1300)
    return () => clearInterval(t)
  }, [open, slides.length])
  if (!slides.length) return null
  return (
    <div className={`v2-slideshow ${open ? 'on' : ''}`} onClick={() => set({ about: false })} aria-hidden="true">
      <div className="v2-slide-frame">
        {slides.map((src, k) => (
          <div key={src + k} className={k === 0 ? 'first' : 'rest'} style={{ visibility: k === i % slides.length ? 'visible' : 'hidden' }}>
            <Pic src={src} eager={open} fit="contain" />
          </div>
        ))}
        {slides.length > 1 && (
          <span className="v2-mono dim v2-slide-count">
            {pad2((i % slides.length) + 1)} / {pad2(slides.length)}
          </span>
        )}
      </div>
    </div>
  )
}

/* ---------- one piece, large: picture, video or YouTube, with its words ---------- */
export function Viewer({ pieces, s }) {
  const { lang } = useLang()
  const hi = lang === 'hi'
  const i = useUI((x) => x.viewer)
  const [shown, setShown] = useState(i)
  if (i !== null && i !== shown) setShown(i)
  const p = shown !== null ? pieces[shown] : null
  const open = i !== null && !!p
  const inn = useEntered(open, shown)

  useEffect(() => {
    if (!open) return
    const key = (e) => {
      if (e.key === 'ArrowRight') set({ viewer: (i + 1) % pieces.length })
      if (e.key === 'ArrowLeft') set({ viewer: (i - 1 + pieces.length) % pieces.length })
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [open, i, pieces.length])

  if (!p) return null
  const yt = getYouTubeId(p.youtube)
  const tall = p.tall || p.kind === 'reels'
  const linkLabel = {
    blogs: hi ? 'ब्लॉग पढ़ें' : 'Read the blog',
    social: hi ? 'पोस्ट देखें' : 'View the post',
    writing: hi ? 'खोलें' : 'Open the work',
    campaigns: hi ? 'अभियान देखें' : 'See the campaign',
    reels: hi ? 'रील देखें' : 'Watch the reel',
  }[p.kind] || (hi ? 'खोलें' : 'Open')
  const section = { portfolio: 'portfolio', campaigns: 'campaigns', reels: 'reels', writing: 'writing', blogs: 'blogs', social: 'social', gallery: 'gallery', awards: 'awards' }[p.kind]

  return (
    <div className={`v2-viewer ${open ? 'on' : ''}`} onClick={() => set({ viewer: null })} role="dialog" aria-modal="true" aria-label={p.title || 'Work'}>
      <div className={`v2-viewer-in ${tall ? 'tall' : ''} ${inn ? 'is-in' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="v2-viewer-media">
          {open && p.drive ? (
            <iframe src={`https://drive.google.com/file/d/${p.drive}/preview`} title={p.title || 'Video'} allow="autoplay; fullscreen" allowFullScreen />
          ) : open && p.video ? (
            <video src={p.video} controls autoPlay playsInline poster={p.image || undefined} />
          ) : open && yt ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1&start=${p.start || 0}`}
              title={p.title || 'Video'}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <Pic src={p.image} eager fit="contain" />
          )}
        </div>
        <div className="v2-viewer-text v2-stagger is-in" style={{ '--base': '0.2s' }}>
          <span className="v2-mono accent" style={{ '--i': 0 }}>
            {kindName(p.kind, s, lang)} · {pad2(shown + 1)}/{pad2(pieces.length)}
          </span>
          {p.title && <h3 style={{ '--i': 1 }}>{p.title}</h3>}
          {p.sub && (
            <p className="dim" style={{ '--i': 2 }}>
              {p.sub}
            </p>
          )}
          {p.text && (
            <p className="v2-viewer-body" style={{ '--i': 3 }}>
              {p.text}
            </p>
          )}
          {p.extra && (
            <p className="v2-viewer-body dim" style={{ '--i': 4 }}>
              {p.extra}
            </p>
          )}
          <div className="v2-viewer-actions" style={{ '--i': 5 }}>
            {p.link && (
              <a className="v2-pill solid" href={p.link} target="_blank" rel="noopener noreferrer">
                {linkLabel} ↗
              </a>
            )}
            {section && (
              <button className="v2-pill" onClick={() => set({ viewer: null, story: true, storyTarget: section })}>
                {hi ? 'पूरा सेक्शन' : 'See the whole section'} <Arrow />
              </button>
            )}
            <button className="v2-pill" onClick={() => set({ viewer: null, story: true, storyTarget: 'contact' })}>
              {hi ? 'ऐसा कुछ चाहिए?' : 'Want something like this?'}
            </button>
          </div>
        </div>
        <div className="v2-viewer-nav">
          <button onClick={() => set({ viewer: (shown - 1 + pieces.length) % pieces.length })} aria-label="Previous">
            <Arrow dir="left" />
          </button>
          <button onClick={() => set({ viewer: null })}>{hi ? 'बंद करें' : 'Close'}</button>
          <button onClick={() => set({ viewer: (shown + 1) % pieces.length })} aria-label="Next">
            <Arrow />
          </button>
        </div>
      </div>
    </div>
  )
}
