import { useMemo, useState } from 'react'
import { Field } from './fields'
import { useAdminSettings } from './useAdminSettings'
import { DESIGN_KEYS, SETTING_GROUPS, groupOf, nice, settingType } from './schema'

export default function SettingsEditor({ toast }) {
  const { values, loading, save } = useAdminSettings(toast)
  const [draft, setDraft] = useState({})
  const [group, setGroup] = useState(SETTING_GROUPS[0][0])
  const [newKey, setNewKey] = useState('')
  const [query, setQuery] = useState('')

  const merged = { ...values, ...draft }
  const dirty = Object.keys(draft).filter((k) => String(draft[k] ?? '') !== String(values[k] ?? ''))

  // English keys in each group (their Hindi twin sits next to them)
  const groups = useMemo(() => {
    const out = {}
    Object.keys({ ...values, ...draft })
      .filter((k) => !k.endsWith('_hi') && !DESIGN_KEYS.has(k))
      .sort()
      .forEach((k) => {
        const g = groupOf(k)
        ;(out[g] ||= []).push(k)
      })
    return out
  }, [values, draft])

  const names = [...SETTING_GROUPS.map((g) => g[0]), 'Other'].filter((g) => groups[g]?.length)
  const q = query.trim().toLowerCase()
  const keys = q
    ? Object.values(groups)
        .flat()
        .filter((k) => k.includes(q) || String(merged[k] ?? '').toLowerCase().includes(q))
    : groups[group] || []

  const setVal = (k) => (v) => setDraft((d) => ({ ...d, [k]: v }))

  const saveAll = async () => {
    const changes = Object.fromEntries(dirty.map((k) => [k, draft[k]]))
    if (await save(changes)) setDraft({})
  }

  const addKey = () => {
    const k = newKey.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_')
    if (!k) return
    setDraft((d) => ({ ...d, [k]: d[k] ?? '' }))
    setGroup(groupOf(k))
    setNewKey('')
  }

  if (loading) return <div className="ad-page"><div className="ad-item skeleton" /></div>

  return (
    <div className="ad-page">
      <header className="ad-page-head">
        <div>
          <h1>Website text & settings</h1>
          <p className="ad-muted">Every heading, line and switch on the site. Hindi text sits next to the English.</p>
        </div>
        <div className="ad-row">
          <input className="ad-input search" placeholder="Search all settings…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </header>

      {!q && (
        <nav className="ad-tabs">
          {names.map((g) => (
            <button key={g} className={`ad-tab ${g === group ? 'on' : ''}`} onClick={() => setGroup(g)}>
              {g}
            </button>
          ))}
        </nav>
      )}

      <div className="ad-settings">
        {keys.map((k) => {
          const type = settingType(k, merged[k])
          const hiKey = `${k}_hi`
          const hasHi = hiKey in merged || ['text', 'textarea'].includes(type)
          return (
            <div key={k} className={`ad-setting ${dirty.includes(k) || dirty.includes(hiKey) ? 'changed' : ''}`}>
              <Field field={{ key: k, label: nice(k), type, asText: true, hint: k }} value={merged[k]} onChange={setVal(k)} />
              {hasHi && type !== 'bool' && type !== 'color' && type !== 'number' && type !== 'url' && type !== 'image' && type !== 'file' && (
                <Field
                  field={{ key: hiKey, label: 'Hindi (हिंदी)', type: type === 'textarea' ? 'textarea' : 'text' }}
                  value={merged[hiKey]}
                  onChange={setVal(hiKey)}
                />
              )}
            </div>
          )
        })}
        {keys.length === 0 && <p className="ad-empty">No settings match.</p>}
      </div>

      <div className="ad-row ad-add">
        <input className="ad-input" placeholder="new_setting_name" value={newKey} onChange={(e) => setNewKey(e.target.value)} />
        <button className="ad-btn ghost" onClick={addKey}>
          Add a setting
        </button>
      </div>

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
