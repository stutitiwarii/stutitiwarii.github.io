// Pulls the 11-character video id out of any YouTube link (watch, youtu.be, shorts, embed, live)
export function getYouTubeId(url) {
  if (!url || typeof url !== 'string') return null
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/)
  return m ? m[1] : null
}
