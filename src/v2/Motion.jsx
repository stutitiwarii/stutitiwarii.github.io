import { useState } from 'react'
import { getYouTubeId } from '../lib/youtube'

/* A muted, looping preview over a piece: the YouTube video or her own video file.
   It fades in once it has started, so the picture underneath shows until then. */
export default function Motion({ piece, on }) {
  const [shown, setShown] = useState(false)
  if (!on && shown) setShown(false)
  if (!on) return null

  const id = getYouTubeId(piece.youtube)
  if (id) {
    const start = Math.max(0, Number(piece.start) || 0)
    const src =
      `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&playsinline=1` +
      `&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&loop=1&playlist=${id}&start=${start}`
    return (
      <iframe
        className={`v2-motion ${shown ? 'on' : ''}`}
        src={src}
        title=""
        aria-hidden="true"
        tabIndex={-1}
        allow="autoplay; encrypted-media"
        // YouTube shows its own title bar for a moment: wait before fading in
        onLoad={() => setTimeout(() => setShown(true), 900)}
      />
    )
  }
  if (piece.video) {
    return (
      <video
        className={`v2-motion ${shown ? 'on' : ''}`}
        src={piece.video}
        muted
        autoPlay
        loop
        playsInline
        onPlaying={() => setShown(true)}
      />
    )
  }
  return null
}
