import { supabase } from '../supabaseClient'

const BUCKET = 'media'

const cleanName = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(-60)

// Puts a file in the public "media" storage bucket and hands back its web address
export async function uploadFile(file) {
  const path = `uploads/${Date.now()}-${cleanName(file.name)}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type || undefined,
    upsert: false,
  })
  if (error) throw error
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
