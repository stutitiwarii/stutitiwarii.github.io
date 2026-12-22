import { getYouTubeId } from '../lib/youtube'

const clean = (u) => String(u || '').trim()
const ytThumb = (url) => {
  const id = getYouTubeId(url)
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : ''
}
const shown = (r) => r.is_visible !== false
// a Google Drive video link: its id (Drive videos only play in Drive's own player)
const driveId = (url) => String(url || '').match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?[^\s]*?id=)([\w-]+)/)?.[1] || ''

// The kinds of work on the wall, their default shape (width / height) and their name
export const KINDS = [
  { id: 'portfolio', table: 'portfolio_items', title: 'portfolio_title', en: 'Interviews & Podcasts', hi: 'साक्षात्कार और पॉडकास्ट', aspect: 1.33 },
  { id: 'campaigns', table: 'campaigns', title: 'campaigns_title', en: 'Campaigns', hi: 'अभियान', aspect: 0.8 },
  { id: 'reels', table: 'reels', title: 'phone_title', en: 'Reels', hi: 'रील्स', aspect: 0.5625 },
  { id: 'writing', table: 'writings', title: 'writing_title', en: 'Writing work', hi: 'लेखन', aspect: 1.2 },
  { id: 'blogs', table: 'blogs', title: 'blogs_title', en: 'Blogs', hi: 'ब्लॉग', aspect: 0.8 },
  { id: 'social', table: 'social_posts', title: 'social_title', en: 'Social posts', hi: 'सोशल पोस्ट', aspect: 0.85 },
  { id: 'gallery', table: 'gallery', title: 'gallery_title', en: 'Gallery', hi: 'गैलरी', aspect: 1 },
  { id: 'awards', table: 'awards', title: 'awards_title', en: 'Awards', hi: 'पुरस्कार', aspect: 1.33 },
]

export const kindName = (k, s, lang) => {
  const kind = KINDS.find((x) => x.id === k)
  if (!kind) return k
  return (lang === 'hi' ? kind.hi : null) || s[kind.title] || kind.en
}

const GALLERY_SHAPES = [0.75, 1.3, 1, 0.8, 1.2]

// Turns the Supabase rows into one list of things to hang on the wall
export function buildPieces(data) {
  const out = []
  const add = (kind, row, p) => {
    const drive = driveId(p.video)
    const own = clean(p.image)
    const image = own || ytThumb(p.youtube) || (drive ? `https://drive.google.com/thumbnail?id=${drive}&sz=w1000` : '')
    if (!image && !clean(p.video)) return
    // a YouTube picture is 16:9 (its black bars are cropped away); a tall reel stays tall
    const aspect = !own && image && !drive && !p.tall ? 16 / 9 : p.aspect
    out.push({ key: `${kind}-${row.id}`, kind, row, ...p, aspect, image, drive, video: drive ? '' : clean(p.video), youtube: clean(p.youtube) })
  }

  data.portfolio.filter(shown).forEach((r) =>
    add('portfolio', r, {
      title: r.title,
      sub: r.category,
      text: r.description,
      image: r.image_url,
      video: r.video_url,
      youtube: r.youtube_url,
      start: Number(r.preview_start) || 0,
      aspect: 16 / 9,
    }),
  )
  data.campaigns.filter(shown).forEach((r) =>
    add('campaigns', r, {
      title: r.title,
      sub: [r.client, r.tagline].filter(Boolean).join(' — '),
      text: r.description,
      extra: r.role,
      image: r.cover_image_url || r.grid_image_url,
      link: r.post_url,
      aspect: 0.8,
    }),
  )
  data.reels.filter(shown).forEach((r) =>
    add('reels', r, {
      title: r.caption,
      sub: r.likes ? `♥ ${r.likes}` : '',
      image: r.image_url,
      video: r.video_url,
      youtube: r.youtube_url,
      start: Number(r.start_at) || 0,
      link: r.link_url,
      aspect: 0.5625,
      tall: true,
    }),
  )
  data.writings.filter(shown).forEach((r) =>
    add('writing', r, {
      title: r.title,
      sub: [r.platform, r.caption].filter(Boolean).join(' — '),
      image: r.image_url,
      youtube: r.youtube_url,
      start: Number(r.preview_start) || 0,
      link: r.post_url,
      aspect: 1.2,
    }),
  )
  data.blogs.filter(shown).forEach((r) =>
    add('blogs', r, {
      title: r.title,
      sub: [r.source, r.published_on].filter(Boolean).join(' — '),
      text: r.excerpt,
      image: r.image_url,
      link: r.blog_url,
      aspect: 0.8,
    }),
  )
  data.social.filter(shown).forEach((r) =>
    add('social', r, {
      title: r.title,
      sub: r.platform,
      text: r.caption,
      image: r.image_url,
      link: r.post_url,
      aspect: 0.85,
    }),
  )
  data.gallery.filter(shown).forEach((r, i) =>
    add('gallery', r, {
      title: r.title,
      sub: r.caption,
      image: r.image_url,
      aspect: GALLERY_SHAPES[i % GALLERY_SHAPES.length],
    }),
  )
  data.awards.filter(shown).forEach((r) =>
    add('awards', r, {
      title: r.title,
      sub: [r.issuer, r.year].filter(Boolean).join(' — '),
      image: r.image_url,
      aspect: 1.33,
    }),
  )
  return out
}

// brand logos float over the wall like stickers
export function buildLogos(brands) {
  return brands
    .filter((b) => shown(b) && clean(b.logo_url))
    .map((b) => ({ key: `brand-${b.id}`, name: String(b.name || '').replace(/\s+/g, ' '), image: clean(b.logo_url) }))
}
