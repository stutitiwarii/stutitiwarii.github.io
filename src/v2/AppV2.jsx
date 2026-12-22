import { useEffect, useMemo } from 'react'
import { useDataStatus, useSettings, useTable } from '../hooks/useSupabase'
import { useLang } from '../i18n/context'
import { greetingFor } from '../i18n/greeting'
import { loadFonts } from '../presets'
import { okHex } from '../festivals'
import { themeChoice } from '../lib/themeChoice'
import useTheme from '../hooks/useTheme'
import useFestival from '../hooks/useFestival'
import WhatsAppButton from '../components/WhatsAppButton'
import ShareButton from '../components/ShareButton'
import WhatsNew from '../components/WhatsNew'
import CtaBar from '../components/CtaBar'
import Festive from '../components/Festive'
import DataNotice from '../components/DataNotice'
import { V2_DEFAULTS } from '../admin/schema'
import { parseOrder } from '../sections'
import { buildLogos, buildPieces } from './pieces'
import { closeTop, get, set, useUI, wallApi } from './store'
import Wall from './Wall'
import { Backdrop, Clock, Cursor, Header, Loader, Title } from './Chrome'
import { AboutSheet, Viewer, WorkDrawer } from './Layers'
import Story from './Story'
import './v2.css'

const hex = (v, fallback) => (okHex(v) ? v : fallback)
const CURSOR = { drag: 'Drag', view: 'View', play: 'Play' }
const CURSOR_HI = { drag: 'खींचें', view: 'देखें', play: 'चलाएँ' }

export default function AppV2() {
  const s = useSettings()
  const { lang } = useLang()
  const hi = lang === 'hi'
  const status = useDataStatus()
  const [theme, toggleTheme] = useTheme(...themeChoice(s))
  const festival = useFestival(s)
  const ready = useUI((x) => x.ready)
  const story = useUI((x) => x.story)

  const portfolio = useTable('portfolio_items')
  const campaigns = useTable('campaigns')
  const reels = useTable('reels')
  const writings = useTable('writings')
  const blogs = useTable('blogs')
  const social = useTable('social_posts')
  const gallery = useTable('gallery')
  const awards = useTable('awards')
  const brands = useTable('brands')
  const stats = useTable('stats')
  const experience = useTable('experience')

  const pieces = useMemo(
    () => buildPieces({ portfolio, campaigns, reels, writings, blogs, social, gallery, awards }),
    [portfolio, campaigns, reels, writings, blogs, social, gallery, awards],
  )
  const logos = useMemo(() => buildLogos(brands), [brands])
  // the wall waits for the first data, so it is laid out once and not reshuffled
  const wallReady = !status.booting || pieces.length > 0

  const light = theme === 'light'
  const paper = light ? hex(s.v2_paper, V2_DEFAULTS.v2_paper) : hex(s.v2_dark_paper, V2_DEFAULTS.v2_dark_paper)
  const ink = light ? hex(s.v2_ink, V2_DEFAULTS.v2_ink) : hex(s.v2_dark_ink, V2_DEFAULTS.v2_dark_ink)
  let accent = hex(s.v2_accent, V2_DEFAULTS.v2_accent)
  if (festival) accent = hex(light ? festival.light_accent || festival.accent : festival.accent, accent)

  // colours, fonts and the page title
  useEffect(() => {
    const root = document.documentElement
    const rs = root.style
    root.classList.add('v2')
    loadFonts('family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Tiro+Devanagari+Hindi&family=Noto+Sans+Devanagari:wght@400;500;600')
    rs.setProperty('--v2-paper', paper)
    rs.setProperty('--v2-ink', ink)
    rs.setProperty('--v2-accent', accent)
    // the classic sections in the "Everything" sheet take the same colours
    rs.setProperty('--bg', paper)
    rs.setProperty('--text', ink)
    rs.setProperty('--accent', accent)
    rs.setProperty('--hero-bg', paper)
    rs.setProperty('--font-head', "'Instrument Serif', 'Tiro Devanagari Hindi', Georgia, serif")
    rs.setProperty('--font-body', "'Inter Tight', 'Inter', 'Noto Sans Devanagari', system-ui, sans-serif")
    root.dataset.preset = 'v2'
    root.dataset.festival = festival?.slug || ''
    const title = s.seo_title || s.brand_name
    if (title) document.title = title
    if (s.seo_description) document.querySelector('meta[name="description"]')?.setAttribute('content', s.seo_description)
  }, [paper, ink, accent, festival, s.seo_title, s.brand_name, s.seo_description])

  useEffect(
    () => () => {
      document.documentElement.classList.remove('v2')
    },
    [],
  )

  // Escape closes the top layer
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') closeTop()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])

  const name = String(s.brand_name || 'Stuti Tiwari').replace(/[|®]/g, '').trim()
  const titleLines = String(s.v2_title || name)
    .split('|')
    .map((l) => l.trim())
    .filter(Boolean)
  const tagline = String(s.v2_tagline || s.hero_subtitle || 'Stories | that move people')
    .split('|')
    .map((l) => l.trim())
  if (tagline.length < 2) {
    const words = tagline[0].split(' ')
    const half = Math.ceil(words.length / 2)
    tagline.splice(0, 1, words.slice(0, half).join(' '), words.slice(half).join(' '))
  }
  const manifesto = [s.about_title, s.about_text].filter(Boolean).join(' — ').replace(/\s+/g, ' ')
  const greeting = useMemo(() => {
    if (festival) return `${festival.emoji || ''} ${festival.greeting || festival.name}`.trim()
    return greetingFor(s, lang)
  }, [s, lang, festival])

  // the classic hero inside "Everything" gets the same greeting rules as the classic look
  const heroS = useMemo(() => {
    let out = s
    const g = greetingFor(s, lang)
    if (g) out = { ...out, hero_title: g }
    if (festival) out = { ...out, hero_tagline: `${festival.emoji || ''} ${festival.greeting || festival.name}`.trim() }
    return out
  }, [s, lang, festival])
  const order = useMemo(() => parseOrder(s.section_order), [s.section_order])

  // the about slideshow: her photo first, then pictures of her work
  const slides = useMemo(() => {
    const list = [s.about_image, s.hero_image, ...pieces.map((p) => p.image)].filter(Boolean)
    return [...new Set(list)].slice(0, 10)
  }, [s.about_image, s.hero_image, pieces])

  const surprise = () => {
    if (!pieces.length) return
    set({ work: false, about: false, story: false })
    const i = Math.floor(Math.random() * pieces.length)
    if (wallApi.flyTo?.(i)) setTimeout(() => !get().story && set({ viewer: i }), 1100)
    else set({ viewer: i })
  }

  return (
    <div className={`v2-app ${story ? 'story-open' : ''} ${hi ? 'lang-hi' : ''}`} lang={hi ? 'hi' : 'en'}>
      <Backdrop manifesto={manifesto} tagline={tagline} wordmark={name} />
      {wallReady && <Wall pieces={pieces} logos={logos} accent={accent} />}
      <Title lines={titleLines.length ? titleLines : [name]} greeting={greeting} moreLabel={hi ? 'और जानें' : 'More about me'} />
      <Clock place={s.v2_place || s.about_location || 'Bhopal, India'} timeZone={s.v2_timezone || 'Asia/Kolkata'} />
      <Header s={s} count={pieces.length} theme={theme} onToggleTheme={toggleTheme} onSurprise={surprise} />
      <WorkDrawer pieces={pieces} s={s} />
      <AboutSheet s={s} slides={slides} stats={stats} experience={experience} />
      <Story s={s} heroS={heroS} order={order} booting={status.booting} />
      <Viewer pieces={pieces} s={s} />
      <Loader label={hi ? 'दीवार सज रही है' : 'Hanging the work'} />
      <Cursor labels={hi ? CURSOR_HI : CURSOR} />

      <Festive festival={festival} theme={theme} />
      <WhatsAppButton s={s} />
      <ShareButton s={s} />
      <WhatsNew s={s} show={ready} />
      <CtaBar s={s} show={ready && story} />
      <DataNotice empty={Object.keys(s).length === 0} />
    </div>
  )
}
