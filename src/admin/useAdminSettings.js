import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

// All of site_settings as { key: value }, plus a save that writes only what changed
export function useAdminSettings(toast) {
  const [values, setValues] = useState({})
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('site_settings').select('key,value')
    if (error) toast(error.message, true)
    else setValues(Object.fromEntries((data || []).map((r) => [r.key, r.value ?? ''])))
    setLoading(false)
  }, [toast])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  const save = useCallback(
    async (changes) => {
      const rows = Object.entries(changes).map(([key, value]) => ({ key, value: value == null ? '' : String(value) }))
      if (!rows.length) return true
      const { error } = await supabase.from('site_settings').upsert(rows, { onConflict: 'key' })
      if (error) {
        toast(error.message, true)
        return false
      }
      setValues((v) => ({ ...v, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) }))
      toast('Saved. The website updates by itself.')
      return true
    },
    [toast],
  )

  return { values, loading, save, reload: load }
}
