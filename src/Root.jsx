import { Suspense, lazy, useEffect, useState } from 'react'
import { useDataStatus, useSettings } from './hooks/useSupabase'

const Classic = lazy(() => import('./App.jsx'))
const NewLook = lazy(() => import('./v2/AppV2.jsx'))
const Admin = lazy(() => import('./admin/Admin.jsx'))

// "#/admin" opens the admin panel; a password-reset link from Supabase lands there too
const adminRoute = () => /^#\/admin|type=recovery|access_token=/.test(window.location.hash)

// "?design=new" or "?design=classic" previews a look without changing it for visitors
const previewDesign = () => {
  const d = new URLSearchParams(window.location.search).get('design')
  return d === 'new' || d === 'classic' ? d : null
}

function Splash() {
  return <div className="root-splash" aria-hidden="true" />
}

export default function Root() {
  const [admin, setAdmin] = useState(adminRoute)
  useEffect(() => {
    const on = () => setAdmin(adminRoute())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  return <Suspense fallback={<Splash />}>{admin ? <Admin /> : <Site />}</Suspense>
}

function Site() {
  const s = useSettings()
  const status = useDataStatus()
  const preview = previewDesign()
  // on a first visit wait for the settings, so the wrong look never flashes
  if (!preview && !status.ready) return <Splash />
  const design = preview || (s.site_design === 'new' ? 'new' : 'classic')
  return design === 'new' ? <NewLook /> : <Classic />
}
