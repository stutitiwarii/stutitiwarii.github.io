import Marquee from './components/Marquee'
import About from './components/About'
import SkillOrbit from './components/SkillOrbit'
import Resume from './components/Resume'
import Portfolio from './components/Portfolio'
import Campaigns from './components/Campaigns'
import Gallery from './components/Gallery'
import Awards from './components/Awards'
import SocialPosts from './components/SocialPosts'
import ReelPhone from './components/ReelPhone'
import BlogSlider from './components/BlogSlider'
import WritingSlider from './components/WritingSlider'
import Services from './components/Services'
import BrandGlobe from './components/BrandGlobe'
import Testimonials from './components/Testimonials'
import Contact from './components/Contact'

// every section that the "section_order" row in Supabase can move or hide
export const SECTIONS = {
  marquee: (s) => <Marquee s={s} />,
  about: (s) => <About s={s} />,
  orbit: (s) => <SkillOrbit s={s} />,
  resume: (s) => <Resume s={s} />,
  portfolio: (s) => <Portfolio s={s} />,
  campaigns: (s) => <Campaigns s={s} />,
  gallery: (s) => <Gallery s={s} />,
  awards: (s) => <Awards s={s} />,
  social: (s) => <SocialPosts s={s} />,
  reels: (s) => <ReelPhone s={s} />,
  blogs: (s) => <BlogSlider s={s} />,
  writing: (s) => <WritingSlider s={s} />,
  services: (s) => <Services s={s} />,
  brands: (s) => <BrandGlobe s={s} />,
  testimonials: (s) => <Testimonials s={s} />,
  contact: (s) => <Contact s={s} />,
}
export const DEFAULT_ORDER = Object.keys(SECTIONS)

// "about,resume,-awards,portfolio": listed order, a "-" in front hides a section,
// and any section not mentioned shows up at the end
export function parseOrder(value) {
  const seen = new Set()
  const out = []
  String(value || '')
    .split(',')
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean)
    .forEach((raw) => {
      const hidden = raw.startsWith('-') || raw.startsWith('!')
      const key = raw.replace(/^[-!]/, '')
      if (!SECTIONS[key] || seen.has(key)) return
      seen.add(key)
      if (!hidden) out.push(key)
    })
  DEFAULT_ORDER.forEach((k) => {
    if (!seen.has(k)) out.push(k)
  })
  return out
}
