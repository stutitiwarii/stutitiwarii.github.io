import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Field, MediaPreview } from './fields'
import { nice } from './schema'

const SKIP = new Set(['id', 'created_at', 'updated_at', 'sort_order'])

const blankFrom = (cfg) => Object.fromEntries(cfg.fields.filter((f) => f.default !== undefined).map((f) => [f.key, f.default]))

const short = (v) => {
  const s = String(v ?? '').replace(/\s+/g, ' ').trim()
  return s.length > 80 ? s.slice(0, 80) + '…' : s
}

export default function TableEditor({ cfg, toast }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // the row being edited (a copy), or {} for a new one
  const [query, setQuery] = useState('')
  const [lookups, setLookups] = useState({})
  const order = cfg.order || 'sort_order'
  const sortable = order === 'sort_order'

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error: e } = await supabase.from(cfg.table).select('*').order(order, { ascending: true }).order('id', { ascending: true })
    if (e) setError(e.message)
    else {
      setError('')
      setRows(data || [])
    }
    setLoading(false)
  }, [cfg.table, order])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
    setEditing(null)
    setQuery('')
  }, [load])

  // "select" fields that point at another table (campaign posts -> campaigns)
  useEffect(() => {
    const from = cfg.fields.filter((f) => f.from)
    from.forEach(async (f) => {
      const { data } = await supabase.from(f.from).select('id,title').order('id')
      setLookups((l) => ({ ...l, [f.key]: (data || []).map((r) => ({ value: String(r.id), label: r.title || `#${r.id}` })) }))
    })
  }, [cfg])

  // columns in the data that the panel has no field for: still editable as text
  const extra = useMemo(() => {
    const known = new Set([...cfg.fields.map((f) => f.key), ...cfg.hindi, ...SKIP])
    const keys = new Set()
    rows.forEach((r) => Object.keys(r).forEach((k) => !known.has(k) && keys.add(k)))
    return [...keys]
  }, [rows, cfg])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) => Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(q)))
  }, [rows, query])

  const save = async (draft) => {
    const payload = { ...draft }
    delete payload.id
    delete payload.created_at
    // the select field gives text; ids are numbers
    cfg.fields.filter((f) => f.from).forEach((f) => {
      if (payload[f.key] !== undefined && payload[f.key] !== '' && payload[f.key] !== null) payload[f.key] = Number(payload[f.key])
    })
    let res
    if (draft.id) {
      res = await supabase.from(cfg.table).update(payload).eq('id', draft.id)
    } else {
      if (sortable && payload.sort_order === undefined) {
        payload.sort_order = rows.reduce((m, r) => Math.max(m, Number(r.sort_order) || 0), 0) + 1
      }
      res = await supabase.from(cfg.table).insert(payload)
    }
    if (res.error) {
      toast(res.error.message, true)
      return false
    }
    toast('Saved. The website updates by itself.')
    setEditing(null)
    load()
    return true
  }

  const remove = async (row) => {
    const name = short(row[cfg.title]) || `item #${row.id}`
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    const { error: e } = await supabase.from(cfg.table).delete().eq('id', row.id)
    if (e) return toast(e.message, true)
    toast('Deleted')
    setEditing(null)
    load()
  }

  const toggleVisible = async (row) => {
    const next = row.is_visible === false
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, is_visible: next } : r)))
    const { error: e } = await supabase.from(cfg.table).update({ is_visible: next }).eq('id', row.id)
    if (e) {
      toast(e.message, true)
      load()
    }
  }

  const move = async (index, dir) => {
    const to = index + dir
    if (to < 0 || to >= rows.length) return
    const next = [...rows]
    ;[next[index], next[to]] = [next[to], next[index]]
    setRows(next)
    const changes = next
      .map((r, i) => ({ id: r.id, sort_order: i + 1, before: r.sort_order }))
      .filter((c) => c.before !== c.sort_order)
    const results = await Promise.all(changes.map((c) => supabase.from(cfg.table).update({ sort_order: c.sort_order }).eq('id', c.id)))
    const bad = results.find((r) => r.error)
    if (bad) toast(bad.error.message, true)
    load()
  }

  const hasVisible = cfg.fields.some((f) => f.key === 'is_visible')

  return (
    <div className="ad-page">
      <header className="ad-page-head">
        <div>
          <h1>{cfg.label}</h1>
          <p className="ad-muted">
            {rows.length} item{rows.length === 1 ? '' : 's'} · changes show on the website straight away
          </p>
        </div>
        <div className="ad-row">
          <input className="ad-input search" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button className="ad-btn" onClick={() => setEditing(blankFrom(cfg))}>
            + Add new
          </button>
        </div>
      </header>

      {error && <p className="ad-err box">{error}</p>}
      {loading && !rows.length ? (
        <div className="ad-list">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="ad-item skeleton" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <p className="ad-empty">Nothing here yet. Press “Add new” to create the first one.</p>
      ) : (
        <ul className="ad-list">
          {shown.map((r) => {
            const i = rows.indexOf(r)
            const img = (cfg.image && r[cfg.image]) || (cfg.image2 && r[cfg.image2])
            return (
              <li key={r.id} className={`ad-item ${r.is_visible === false ? 'hidden-row' : ''}`}>
                {(cfg.image || cfg.image2) && <MediaPreview url={img} small />}
                <button className="ad-item-main" onClick={() => setEditing({ ...r })}>
                  <strong>{short(r[cfg.title]) || <em className="ad-muted">Untitled #{r.id}</em>}</strong>
                  <span className="ad-muted">{short(r.category || r.platform || r.role || r.issuer || r.company || r.institution || r.caption || r.description || r.message || '')}</span>
                </button>
                <div className="ad-item-tools">
                  {hasVisible && (
                    <button
                      className={`ad-chip ${r.is_visible === false ? '' : 'on'}`}
                      title="Show or hide on the website"
                      onClick={() => toggleVisible(r)}
                    >
                      {r.is_visible === false ? 'Hidden' : 'Shown'}
                    </button>
                  )}
                  {sortable && !query && (
                    <>
                      <button className="ad-icon" title="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                        ↑
                      </button>
                      <button className="ad-icon" title="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>
                        ↓
                      </button>
                    </>
                  )}
                  <button className="ad-icon" title="Edit" onClick={() => setEditing({ ...r })}>
                    ✎
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {editing && (
        <Editor
          key={editing.id || 'new'}
          cfg={cfg}
          row={editing}
          extra={extra}
          lookups={lookups}
          onClose={() => setEditing(null)}
          onSave={save}
          onDelete={editing.id ? () => remove(editing) : null}
        />
      )}
    </div>
  )
}

function Editor({ cfg, row, extra, lookups, onClose, onSave, onDelete }) {
  const [draft, setDraft] = useState(row)
  const [saving, setSaving] = useState(false)
  const [showHi, setShowHi] = useState(() => cfg.hindi.some((k) => row[k]))
  const set = (k) => (v) => setDraft((d) => ({ ...d, [k]: v }))

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    await onSave(draft)
    setSaving(false)
  }

  const typeOf = (k) => cfg.fields.find((f) => f.key === k.replace(/_hi$/, ''))?.type || 'text'

  return (
    <div className="ad-drawer-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="ad-drawer" onSubmit={submit}>
        <header className="ad-drawer-head">
          <h2>{row.id ? 'Edit' : 'Add'} — {cfg.label}</h2>
          <button type="button" className="ad-icon" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>
        <div className="ad-drawer-body">
          {cfg.fields.map((f) => (
            <Field
              key={f.key}
              field={f}
              value={f.from && draft[f.key] != null ? String(draft[f.key]) : draft[f.key]}
              onChange={set(f.key)}
              options={lookups[f.key]}
            />
          ))}

          {cfg.hindi.length > 0 && (
            <div className="ad-fold">
              <button type="button" className="ad-fold-btn" onClick={() => setShowHi((v) => !v)}>
                {showHi ? '▾' : '▸'} Hindi version (हिंदी)
              </button>
              {showHi &&
                cfg.hindi.map((k) => {
                  const t = typeOf(k)
                  return (
                    <Field
                      key={k}
                      field={{ key: k, label: `${nice(k)} (Hindi)`, type: t === 'textarea' ? 'textarea' : 'text' }}
                      value={draft[k]}
                      onChange={set(k)}
                    />
                  )
                })}
              {showHi && <small className="ad-hint">Leave empty to use the English text on the Hindi site.</small>}
            </div>
          )}

          {extra.length > 0 && (
            <div className="ad-fold">
              <p className="ad-label">More fields</p>
              {extra.map((k) => (
                <Field key={k} field={{ key: k, label: nice(k), type: typeof draft[k] === 'boolean' ? 'bool' : 'text' }} value={draft[k]} onChange={set(k)} />
              ))}
            </div>
          )}
        </div>
        <footer className="ad-drawer-foot">
          {onDelete ? (
            <button type="button" className="ad-btn danger" onClick={onDelete}>
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="ad-row">
            <button type="button" className="ad-btn ghost" onClick={onClose}>
              Cancel
            </button>
            <button className="ad-btn" disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </footer>
      </form>
    </div>
  )
}
