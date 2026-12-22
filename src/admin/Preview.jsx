import { useEffect, useRef, useState } from 'react'

// the website's own address, without the admin part
const siteUrl = () => {
  const u = new URL(window.location.href)
  u.hash = ''
  u.search = ''
  return u.toString()
}

const DEVICES = {
  phone: { w: 390, h: 844, label: 'Phone' },
  desktop: { w: 1440, h: 900, label: 'Desktop' },
}
const LOOKS = [
  ['live', 'What visitors see'],
  ['classic', 'Classic'],
  ['new', 'New look'],
]

const remember = (key, fallback) => {
  try {
    return localStorage.getItem(`ad-preview-${key}`) || fallback
  } catch {
    return fallback
  }
}
const keep = (key, value) => {
  try {
    localStorage.setItem(`ad-preview-${key}`, value)
  } catch {
    /* fine, just not remembered */
  }
}

/* The website itself, live, in a phone or desktop frame beside the editor.
   It shows what is saved: the site reads Supabase, and updates on its own after each save;
   `bump` (a number that grows on every save) also reloads it to be sure. */
export default function Preview({ bump, onClose }) {
  const [device, setDevice] = useState(() => remember('device', 'phone'))
  const [look, setLook] = useState(() => remember('look', 'live'))
  const [reloads, setReloads] = useState(0)
  const [loading, setLoading] = useState(true)
  const stage = useRef(null)
  const [scale, setScale] = useState(1)
  const d = DEVICES[device] || DEVICES.phone

  // fit the device into the panel
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const fit = () => {
      const pad = 24
      const sw = (el.clientWidth - pad) / d.w
      const sh = (el.clientHeight - pad) / d.h
      setScale(Math.min(1, sw, sh))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [d.w, d.h])

  // reload a moment after each save
  const [seen, setSeen] = useState(bump)
  if (bump !== seen) {
    setSeen(bump)
    setReloads((r) => r + 1)
    setLoading(true)
  }

  const src = `${siteUrl()}${look === 'live' ? '' : `?design=${look}`}`
  const key = `${device}-${look}-${reloads}`

  return (
    <aside className="ad-preview" aria-label="Website preview">
      <div className="ad-pv-bar">
        <div className="ad-seg" role="group" aria-label="Device">
          {Object.entries(DEVICES).map(([id, x]) => (
            <button
              key={id}
              className={device === id ? 'on' : ''}
              onClick={() => {
                setDevice(id)
                keep('device', id)
                setLoading(true)
              }}
            >
              {id === 'phone' ? '📱' : '🖥'} {x.label}
            </button>
          ))}
        </div>
        <select
          className="ad-input ad-pv-look"
          value={look}
          onChange={(e) => {
            setLook(e.target.value)
            keep('look', e.target.value)
            setLoading(true)
          }}
          aria-label="Which look"
        >
          {LOOKS.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <div className="ad-pv-actions">
          <button
            className="ad-icon-btn"
            title="Reload"
            onClick={() => {
              setReloads((r) => r + 1)
              setLoading(true)
            }}
          >
            ↻
          </button>
          <a className="ad-icon-btn" title="Open in a new tab" href={src} target="_blank" rel="noreferrer">
            ↗
          </a>
          <button className="ad-icon-btn" title="Hide preview" onClick={onClose}>
            ✕
          </button>
        </div>
      </div>
      <div ref={stage} className="ad-pv-stage">
        <div
          className={`ad-pv-device ${device}`}
          style={{ width: d.w * scale, height: d.h * scale }}
        >
          <iframe
            key={key}
            title="Website preview"
            src={src}
            onLoad={() => setLoading(false)}
            style={{ width: d.w, height: d.h, transform: `scale(${scale})` }}
          />
          {loading && <div className="ad-pv-loading">Loading the website…</div>}
        </div>
      </div>
      <p className="ad-pv-note">Shows what is saved. Press Save and the preview updates.</p>
    </aside>
  )
}
