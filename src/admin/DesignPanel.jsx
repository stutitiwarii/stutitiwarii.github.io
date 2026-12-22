import { useMemo, useState } from 'react'
import { Field } from './fields'
import { useAdminSettings } from './useAdminSettings'
import { SECTION_KEYS, SECTION_NAMES, V2_DEFAULTS } from './schema'
import { PRESETS } from '../presets'


const site = () => {
  const u = new URL(window.location.href)
  u.hash = ''
  u.search = ''
  return u.toString()
}

function parseOrder(value) {
  const seen = new Set()
  const out = []
  String(value || '')
    .split(',')
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean)
    .forEach((raw) => {
      const hidden = raw.startsWith('-') || raw.startsWith('!')
      const key = raw.replace(/^[-!]/, '')
      if (!SECTION_KEYS.includes(key) || seen.has(key)) return
      seen.add(key)
      out.push({ key, hidden })
    })
  SECTION_KEYS.forEach((k) => !seen.has(k) && out.push({ key: k, hidden: false }))
  return out
}

export default function DesignPanel({ toast }) {
  const { values, loading, save } = useAdminSettings(toast)
  const [draft, setDraft] = useState({})
  const v = { ...values, ...draft }
  const set = (k) => (val) => setDraft((d) => ({ ...d, [k]: val }))
  const dirty = Object.keys(draft).filter((k) => String(draft[k] ?? '') !== String(values[k] ?? ''))
  const current = values.site_design === 'new' ? 'new' : 'classic'
  const chosen = v.site_design === 'new' ? 'new' : 'classic'

  const order = useMemo(() => parseOrder(v.section_order), [v.section_order])
  const writeOrder = (list) => set('section_order')(list.map((x) => (x.hidden ? '-' : '') + x.key).join(','))
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= order.length) return
    const next = [...order]
    ;[next[i], next[j]] = [next[j], next[i]]
    writeOrder(next)
  }
  const flip = (i) => writeOrder(order.map((x, k) => (k === i ? { ...x, hidden: !x.hidden } : x)))

  const saveAll = async () => {
    if (await save(Object.fromEntries(dirty.map((k) => [k, draft[k]])))) setDraft({})
  }

  const applyLook = async (look) => {
    if (await save({ site_design: look })) setDraft((d) => ({ ...d, site_design: look }))
  }

  if (loading) return <div className="ad-page"><div className="ad-item skeleton" /></div>

  const color = (key, label, fallback) => (
    <Field field={{ key, label, type: 'color', hint: fallback ? `Empty = ${fallback}` : undefined }} value={v[key]} onChange={set(key)} />
  )

  return (
    <div className="ad-page">
      <header className="ad-page-head">
        <div>
          <h1>Design & theme</h1>
          <p className="ad-muted">Choose which look visitors get, and its colours.</p>
        </div>
      </header>

      <section className="ad-card">
        <h2>Website look</h2>
        <p className="ad-muted">
          Live now: <strong>{current === 'new' ? 'New — 3D collage' : 'Classic'}</strong>. Preview either one first; nothing changes for visitors until
          you press “Use this look”.
        </p>
        <div className="ad-looks">
          {[
            { id: 'classic', name: 'Classic', text: 'The scrolling page you have today: hero, sections one after another, all features.' },
            { id: 'new', name: 'New — 3D collage', text: 'An endless wall of her work you can drag in every direction, with depth, tilt and smooth glide. Every section still opens from the menu.' },
          ].map((look) => (
            <div key={look.id} className={`ad-look ${look.id} ${chosen === look.id ? 'on' : ''}`}>
              <div className="ad-look-art" aria-hidden="true">
                {look.id === 'new' ? (
                  <>
                    <i /><i /><i /><i /><i /><i />
                  </>
                ) : (
                  <>
                    <b /><b /><b />
                  </>
                )}
              </div>
              <h3>
                {look.name} {current === look.id && <span className="ad-chip on">Live</span>}
              </h3>
              <p className="ad-muted">{look.text}</p>
              <div className="ad-row">
                <a className="ad-btn ghost" href={`${site()}?design=${look.id}`} target="_blank" rel="noreferrer">
                  Preview ↗
                </a>
                <button className="ad-btn" disabled={current === look.id} onClick={() => applyLook(look.id)}>
                  {current === look.id ? 'In use' : 'Use this look'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="ad-card">
        <h2>New look — colours & words</h2>
        <div className="ad-grid">
          {color('v2_paper', 'Paper (light mode)', V2_DEFAULTS.v2_paper)}
          {color('v2_ink', 'Ink (light mode)', V2_DEFAULTS.v2_ink)}
          {color('v2_accent', 'Accent', 'the classic accent colour')}
          {color('v2_dark_paper', 'Paper (dark mode)', V2_DEFAULTS.v2_dark_paper)}
          {color('v2_dark_ink', 'Ink (dark mode)', V2_DEFAULTS.v2_dark_ink)}
        </div>
        <div className="ad-grid">
          <Field field={{ key: 'v2_title', label: 'Big title lines', type: 'text', hint: 'Lines split with | e.g. STUTI TIWARI|STORYTELLER|BHOPAL, IN. Empty = made from her name, subtitle and location.' }} value={v.v2_title} onChange={set('v2_title')} />
          <Field field={{ key: 'v2_tagline', label: 'Grey tagline (two parts with |)', type: 'text', hint: 'Empty = the hero subtitle' }} value={v.v2_tagline} onChange={set('v2_tagline')} />
          <Field field={{ key: 'v2_place', label: 'Place under the clock', type: 'text', hint: 'Empty = about location' }} value={v.v2_place} onChange={set('v2_place')} />
          <Field field={{ key: 'v2_timezone', label: 'Clock time zone', type: 'text', hint: 'Empty = Asia/Kolkata' }} value={v.v2_timezone} onChange={set('v2_timezone')} />
        </div>
      </section>

      <section className="ad-card">
        <h2>Classic look — colours & style</h2>
        <div className="ad-grid">
          <Field
            field={{ key: 'style_preset', label: 'Style preset', type: 'select', options: ['classic', ...Object.keys(PRESETS)] }}
            value={v.style_preset || 'classic'}
            onChange={set('style_preset')}
          />
          <Field field={{ key: 'default_theme', label: 'Default mode', type: 'select', options: ['dark', 'light'] }} value={v.default_theme || 'dark'} onChange={set('default_theme')} />
          <Field field={{ key: 'theme_auto', label: "Follow the visitor's phone/computer light or dark setting", type: 'bool', asText: true }} value={v.theme_auto ?? 'true'} onChange={set('theme_auto')} />
          <Field field={{ key: 'show_theme_toggle', label: 'Show the light/dark button', type: 'bool', asText: true }} value={v.show_theme_toggle ?? 'true'} onChange={set('show_theme_toggle')} />
          <Field field={{ key: 'show_lang_toggle', label: 'Show the English/Hindi button', type: 'bool', asText: true }} value={v.show_lang_toggle ?? 'true'} onChange={set('show_lang_toggle')} />
          <Field field={{ key: 'festivals_on', label: 'Festival themes', type: 'bool', asText: true }} value={v.festivals_on ?? 'false'} onChange={set('festivals_on')} />
        </div>
        <p className="ad-muted">Colours below are used when the preset is “classic”.</p>
        <div className="ad-grid">
          {color('bg_color', 'Background (dark)')}
          {color('text_color', 'Text (dark)')}
          {color('accent_color', 'Accent (dark)')}
          {color('light_bg_color', 'Background (light)')}
          {color('light_text_color', 'Text (light)')}
          {color('light_accent_color', 'Accent (light)')}
        </div>
      </section>

      <section className="ad-card">
        <h2>Sections — order and show / hide</h2>
        <p className="ad-muted">Used by both looks. In the new look this is the order of the menu.</p>
        <ul className="ad-list">
          {order.map((x, i) => (
            <li key={x.key} className={`ad-item ${x.hidden ? 'hidden-row' : ''}`}>
              <div className="ad-item-main static">
                <strong>{SECTION_NAMES[x.key]}</strong>
                <span className="ad-muted">{x.key}</span>
              </div>
              <div className="ad-item-tools">
                <button className={`ad-chip ${x.hidden ? '' : 'on'}`} onClick={() => flip(i)}>
                  {x.hidden ? 'Hidden' : 'Shown'}
                </button>
                <button className="ad-icon" disabled={i === 0} onClick={() => move(i, -1)}>
                  ↑
                </button>
                <button className="ad-icon" disabled={i === order.length - 1} onClick={() => move(i, 1)}>
                  ↓
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className={`ad-savebar ${dirty.length ? 'show' : ''}`}>
        <span>
          {dirty.length} unsaved change{dirty.length === 1 ? '' : 's'}
        </span>
        <div className="ad-row">
          <button className="ad-btn ghost" onClick={() => setDraft({})}>
            Undo
          </button>
          <button className="ad-btn" onClick={saveAll}>
            Save changes
          </button>
        </div>
      </div>
    </div>
  )
}
