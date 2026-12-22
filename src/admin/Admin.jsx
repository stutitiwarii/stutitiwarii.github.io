import { useCallback, useEffect, useState } from 'react'
import Preview from './Preview'
import { supabase } from '../supabaseClient'
import { TABLES, tableByName } from './schema'
import TableEditor from './TableEditor'
import SettingsEditor from './SettingsEditor'
import DesignPanel from './DesignPanel'
import './admin.css'

const siteUrl = () => {
  const u = new URL(window.location.href)
  u.hash = ''
  u.search = ''
  return u.toString()
}

export default function Admin() {
  const [session, setSession] = useState(undefined) // undefined = still checking
  const [recovery, setRecovery] = useState(() => /type=recovery/.test(window.location.hash))
  const [isAdmin, setIsAdmin] = useState(null)

  useEffect(() => {
    document.title = 'Admin · Portfolio'
    document.documentElement.classList.add('ad-root')
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
    })
    return () => {
      data.subscription.unsubscribe()
      document.documentElement.classList.remove('ad-root')
    }
  }, [])

  // the account must be listed in the "admins" table (see supabase/admin-setup.sql)
  useEffect(() => {
    if (!session) return
    supabase.rpc('is_admin').then(({ data, error }) => setIsAdmin(error ? 'missing' : !!data))
  }, [session])

  if (session === undefined) return <div className="ad-center"><div className="ad-spinner" /></div>
  if (recovery && session) return <NewPassword onDone={() => setRecovery(false)} />
  if (!session) return <Login />
  if (isAdmin === null) return <div className="ad-center"><div className="ad-spinner" /></div>
  if (isAdmin !== true)
    return (
      <div className="ad-center">
        <div className="ad-login">
          <h1>No admin access</h1>
          {isAdmin === 'missing' ? (
            <p className="ad-muted">
              The admin setup has not been run in Supabase yet. Open Supabase → SQL Editor, paste the file <code>supabase/admin-setup.sql</code> and press Run.
            </p>
          ) : (
            <p className="ad-muted">
              Signed in as {session.user.email}, but this email is not in the admins list. Add it to the <code>admins</code> table in Supabase.
            </p>
          )}
          <button className="ad-btn" onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        </div>
      </div>
    )
  return <Panel email={session.user.email} />
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMsg({ type: '', text: '' })
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) setMsg({ type: 'err', text: error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message })
    setBusy(false)
  }

  const forgot = async () => {
    if (!email.trim()) return setMsg({ type: 'err', text: 'Type your email first, then press “Forgot password”.' })
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${siteUrl()}#/admin` })
    setMsg(error ? { type: 'err', text: error.message } : { type: 'ok', text: 'Check your inbox for a link to set a new password.' })
  }

  return (
    <div className="ad-center">
      <form className="ad-login" onSubmit={submit}>
        <span className="ad-logo">✦</span>
        <h1>Portfolio admin</h1>
        <p className="ad-muted">Sign in to edit the website.</p>
        <label className="ad-field">
          <span className="ad-label">Email</span>
          <input className="ad-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="ad-field">
          <span className="ad-label">Password</span>
          <input className="ad-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {msg.text && <p className={msg.type === 'err' ? 'ad-err' : 'ad-ok'}>{msg.text}</p>}
        <button className="ad-btn wide" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <div className="ad-row between">
          <button type="button" className="ad-link" onClick={forgot}>
            Forgot password
          </button>
          <a className="ad-link" href={siteUrl()}>
            ← Back to the website
          </a>
        </div>
      </form>
    </div>
  )
}

function NewPassword({ onDone }) {
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    if (password.length < 8) return setMsg('Use at least 8 characters.')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return setMsg(error.message)
    window.location.hash = '#/admin'
    onDone()
  }
  return (
    <div className="ad-center">
      <form className="ad-login" onSubmit={submit}>
        <h1>Set a new password</h1>
        <label className="ad-field">
          <span className="ad-label">New password</span>
          <input className="ad-input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {msg && <p className="ad-err">{msg}</p>}
        <button className="ad-btn wide">Save password</button>
      </form>
    </div>
  )
}

/* ---------------- the panel ---------------- */

const PAGES = [
  { id: 'home', label: 'Overview', group: '' },
  { id: 'design', label: 'Design & theme', group: '' },
  { id: 'settings', label: 'Website text & settings', group: '' },
  { id: 'messages', label: 'Messages', group: '' },
  ...TABLES.map((t) => ({ id: t.table, label: t.label, group: t.group })),
]

const pageFromHash = () => {
  const id = window.location.hash.replace(/^#\/admin\/?/, '')
  return PAGES.some((p) => p.id === id) ? id : 'home'
}

function Panel({ email }) {
  const [page, setPage] = useState(pageFromHash)
  const [menu, setMenu] = useState(false)
  const [note, setNote] = useState(null)
  const [preview, setPreview] = useState(() => {
    try {
      return localStorage.getItem('ad-preview-open') === '1'
    } catch {
      return false
    }
  })
  const [saves, setSaves] = useState(0)
  const showPreview = (on) => {
    setPreview(on)
    try {
      localStorage.setItem('ad-preview-open', on ? '1' : '0')
    } catch {
      /* not remembered */
    }
  }

  useEffect(() => {
    const on = () => setPage(pageFromHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const go = (id) => {
    window.location.hash = `#/admin/${id}`
    setMenu(false)
    window.scrollTo(0, 0)
  }

  const toast = useCallback((text, bad = false) => {
    setNote({ text, bad, at: Date.now() })
    // something was saved or deleted: the preview reloads
    if (!bad) setSaves((n) => n + 1)
  }, [])
  useEffect(() => {
    if (!note) return
    const t = setTimeout(() => setNote(null), note.bad ? 7000 : 2600)
    return () => clearTimeout(t)
  }, [note])

  let groups = []
  PAGES.forEach((p) => {
    const last = groups[groups.length - 1]
    if (last && last.name === p.group) last.items.push(p)
    else groups = [...groups, { name: p.group, items: [p] }]
  })

  let body
  if (page === 'home') body = <Overview go={go} />
  else if (page === 'design') body = <DesignPanel toast={toast} />
  else if (page === 'settings') body = <SettingsEditor toast={toast} />
  else if (page === 'messages') body = <Messages toast={toast} />
  else body = <TableEditor key={page} cfg={tableByName[page]} toast={toast} />

  return (
    <div className={`ad-shell ${preview ? 'with-preview' : ''}`}>
      <aside className={`ad-side ${menu ? 'open' : ''}`}>
        <div className="ad-brand">
          <span className="ad-logo">✦</span> Admin
        </div>
        <nav>
          {groups.map((g, gi) => (
            <div key={gi} className="ad-nav-group">
              {g.name && <p className="ad-nav-title">{g.name}</p>}
              {g.items.map((p) => (
                <button key={p.id} className={`ad-nav ${page === p.id ? 'on' : ''}`} onClick={() => go(p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="ad-side-foot">
          <a className="ad-btn ghost wide" href={siteUrl()} target="_blank" rel="noreferrer">
            View website ↗
          </a>
          <p className="ad-muted small">{email}</p>
          <button className="ad-link" onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        </div>
      </aside>
      <button className="ad-burger" onClick={() => setMenu((m) => !m)} aria-label="Menu">
        ☰
      </button>
      {menu && <div className="ad-scrim" onClick={() => setMenu(false)} />}
      <main className="ad-main">{body}</main>
      {preview && <Preview bump={saves} onClose={() => showPreview(false)} />}
      {!preview && (
        <button className="ad-pv-open" onClick={() => showPreview(true)}>
          👁 Preview
        </button>
      )}
      {note && (
        <div key={note.at} className={`ad-toast ${note.bad ? 'bad' : ''}`} role="status">
          {note.text}
        </div>
      )}
    </div>
  )
}

function Overview({ go }) {
  const [counts, setCounts] = useState({})
  useEffect(() => {
    ;['messages', ...TABLES.map((t) => t.table)].forEach(async (t) => {
      const { count } = await supabase.from(t).select('*', { count: 'exact', head: true })
      setCounts((c) => ({ ...c, [t]: count ?? 0 }))
    })
  }, [])
  return (
    <div className="ad-page">
      <header className="ad-page-head">
        <div>
          <h1>Welcome back ✦</h1>
          <p className="ad-muted">Everything on the website can be changed from here. Changes go live straight away.</p>
        </div>
      </header>
      <div className="ad-tiles">
        <button className="ad-tile accent" onClick={() => go('design')}>
          <strong>Design & theme</strong>
          <span>Classic or new look, colours, sections</span>
        </button>
        <button className="ad-tile" onClick={() => go('settings')}>
          <strong>Website text</strong>
          <span>Headings, about, contact details, switches</span>
        </button>
        <button className="ad-tile" onClick={() => go('messages')}>
          <strong>{counts.messages ?? '…'}</strong>
          <span>Messages from visitors</span>
        </button>
        {TABLES.map((t) => (
          <button key={t.table} className="ad-tile" onClick={() => go(t.table)}>
            <strong>{counts[t.table] ?? '…'}</strong>
            <span>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Messages({ toast }) {
  const [rows, setRows] = useState(null)
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('messages').select('*').order('id', { ascending: false })
    if (error) {
      toast(error.message, true)
      setRows([])
    } else setRows(data || [])
  }, [toast])
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  const remove = async (r) => {
    if (!window.confirm('Delete this message? This cannot be undone.')) return
    const { error } = await supabase.from('messages').delete().eq('id', r.id)
    if (error) return toast(error.message, true)
    toast('Deleted')
    load()
  }

  return (
    <div className="ad-page">
      <header className="ad-page-head">
        <div>
          <h1>Messages</h1>
          <p className="ad-muted">From the contact form and the enquiry bar.</p>
        </div>
        <button className="ad-btn ghost" onClick={load}>
          Refresh
        </button>
      </header>
      {rows === null ? (
        <div className="ad-item skeleton" />
      ) : rows.length === 0 ? (
        <p className="ad-empty">No messages yet.</p>
      ) : (
        <ul className="ad-msgs">
          {rows.map((r) => (
            <li key={r.id} className="ad-msg">
              <div className="ad-row between">
                <div>
                  <strong>{r.name || 'No name'}</strong>{' '}
                  {r.email && (
                    <a className="ad-link" href={`mailto:${r.email}`}>
                      {r.email}
                    </a>
                  )}
                </div>
                <span className="ad-muted small">{r.created_at ? new Date(r.created_at).toLocaleString() : `#${r.id}`}</span>
              </div>
              <p className="ad-msg-body">{r.message}</p>
              <div className="ad-row">
                {r.email && (
                  <a className="ad-btn ghost" href={`mailto:${r.email}?subject=${encodeURIComponent('Re: your message')}`}>
                    Reply
                  </a>
                )}
                <button className="ad-btn danger ghost" onClick={() => remove(r)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
