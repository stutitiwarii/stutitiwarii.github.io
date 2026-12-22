import { useRef, useState } from 'react'

import { uploadFile } from './upload'

const isVideo = (url) => /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(String(url || ''))

export function MediaPreview({ url, small }) {
  const u = String(url || '').trim()
  if (!u) return <div className={`ad-thumb empty ${small ? 'sm' : ''}`}>—</div>
  if (isVideo(u)) return <video className={`ad-thumb ${small ? 'sm' : ''}`} src={u} muted playsInline preload="metadata" />
  if (/\.pdf(\?|$)/i.test(u)) return <div className={`ad-thumb empty ${small ? 'sm' : ''}`}>PDF</div>
  return <img className={`ad-thumb ${small ? 'sm' : ''}`} src={u} alt="" loading="lazy" />
}

function MediaInput({ value, onChange, accept }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [drag, setDrag] = useState(false)

  const send = async (file) => {
    if (!file) return
    setErr('')
    if (file.size > 50 * 1024 * 1024) {
      setErr('This file is bigger than 50 MB, which the free Supabase plan does not allow. Use a YouTube link instead, or compress it.')
      return
    }
    setBusy(true)
    try {
      onChange(await uploadFile(file))
    } catch (e) {
      setErr(e.message || 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className={`ad-media ${drag ? 'drag' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setDrag(true)
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDrag(false)
        send(e.dataTransfer.files?.[0])
      }}
    >
      <MediaPreview url={value} />
      <div className="ad-media-side">
        <div className="ad-row">
          <button type="button" className="ad-btn" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? 'Uploading…' : value ? 'Replace' : 'Upload'}
          </button>
          {value && (
            <button type="button" className="ad-btn ghost" onClick={() => onChange('')}>
              Remove
            </button>
          )}
        </div>
        <input
          className="ad-input"
          placeholder="…or paste a link"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
        <small className="ad-hint">Drop a file here or press Upload.</small>
        {err && <small className="ad-err">{err}</small>}
      </div>
      <input ref={input} type="file" accept={accept} hidden onChange={(e) => send(e.target.files?.[0])} />
    </div>
  )
}

// One input, picked by the field type
export function Field({ field, value, onChange, options }) {
  const { type, label, hint } = field
  let control

  if (type === 'bool') {
    const on = value === true || value === 'true'
    return (
      <label className="ad-switch-row">
        <span>
          {label}
          {hint && <small className="ad-hint">{hint}</small>}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          className={`ad-switch ${on ? 'on' : ''}`}
          onClick={() => onChange(field.asText ? String(!on) : !on)}
        />
      </label>
    )
  }

  if (type === 'textarea') {
    control = <textarea className="ad-input" rows={4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  } else if (type === 'number') {
    control = (
      <input
        className="ad-input"
        type="number"
        value={value ?? ''}
        onChange={(e) => {
          const v = e.target.value
          onChange(field.asText ? v : v === '' ? null : Number(v))
        }}
      />
    )
  } else if (type === 'color') {
    const ok = /^#[0-9a-f]{6}$/i.test(value || '')
    control = (
      <div className="ad-row">
        <input type="color" className="ad-color" value={ok ? value : '#000000'} onChange={(e) => onChange(e.target.value)} />
        <input className="ad-input" value={value ?? ''} placeholder="#rrggbb" onChange={(e) => onChange(e.target.value)} />
      </div>
    )
  } else if (type === 'image') {
    control = <MediaInput value={value} onChange={onChange} accept="image/*" />
  } else if (type === 'video') {
    control = <MediaInput value={value} onChange={onChange} accept="video/*" />
  } else if (type === 'file') {
    control = <MediaInput value={value} onChange={onChange} accept="*/*" />
  } else if (type === 'date') {
    control = <input className="ad-input" type="date" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} />
  } else if (type === 'select') {
    control = (
      <select className="ad-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">—</option>
        {(options || field.options || []).map((o) => {
          const v = typeof o === 'object' ? o.value : o
          const l = typeof o === 'object' ? o.label : o
          return (
            <option key={v} value={v}>
              {l}
            </option>
          )
        })}
      </select>
    )
  } else {
    control = (
      <input
        className="ad-input"
        type={type === 'url' ? 'url' : 'text'}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    )
  }

  return (
    <div className="ad-field">
      <span className="ad-label">{label}</span>
      {control}
      {hint && <small className="ad-hint">{hint}</small>}
    </div>
  )
}
