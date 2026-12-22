// What the admin panel can edit. Each table lists its fields and their input type.
// Columns found in the data that are not listed here still show up (as plain text),
// so nothing in Supabase is ever out of reach.
//
// types: text, textarea, number, bool, image, video, file, url, color, date, select

export const SECTION_KEYS = [
  'marquee', 'about', 'orbit', 'resume', 'portfolio', 'campaigns', 'gallery', 'awards',
  'social', 'reels', 'blogs', 'writing', 'services', 'brands', 'testimonials', 'contact',
]

export const SECTION_NAMES = {
  marquee: 'Moving text strip',
  about: 'About',
  orbit: 'Skills orbit',
  resume: 'Resume (education, experience, skills)',
  portfolio: 'Interviews & podcasts',
  campaigns: 'Campaigns',
  gallery: 'Gallery',
  awards: 'Awards & certificates',
  social: 'Social media posts',
  reels: 'Reels phone',
  blogs: 'Blogs',
  writing: 'Writing work',
  services: 'Services',
  brands: 'Brands globe',
  testimonials: 'Testimonials',
  contact: 'Contact form',
}

const visible = { key: 'is_visible', label: 'Show on the website', type: 'bool', default: true }

export const TABLES = [
  {
    table: 'portfolio_items',
    label: 'Interviews & podcasts',
    group: 'Work',
    title: 'title',
    image: 'image_url',
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'category', label: 'Category', type: 'text', hint: 'e.g. Video, Podcast' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'image_url', label: 'Cover picture', type: 'image' },
      { key: 'video_url', label: 'Video file (optional)', type: 'video', hint: 'Upload a video, or use a YouTube link below.' },
      { key: 'youtube_url', label: 'YouTube link', type: 'url' },
      { key: 'preview_start', label: 'Preview starts at (seconds)', type: 'number', default: 0 },
      { key: 'preview_seconds', label: 'Preview length (seconds)', type: 'number', default: 6 },
      visible,
    ],
    hindi: ['title_hi', 'category_hi', 'description_hi'],
  },
  {
    table: 'campaigns',
    label: 'Campaigns',
    group: 'Work',
    title: 'title',
    image: 'cover_image_url',
    image2: 'grid_image_url',
    fields: [
      { key: 'kind', label: 'Kind', type: 'text', hint: 'e.g. Campaign' },
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'tagline', label: 'Tagline', type: 'text' },
      { key: 'client', label: 'Client', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'role', label: 'My role', type: 'textarea' },
      { key: 'cover_image_url', label: 'Cover picture', type: 'image' },
      { key: 'grid_image_url', label: 'Whole grid as one picture', type: 'image' },
      { key: 'grid_cols', label: 'Grid columns', type: 'number', default: 3 },
      { key: 'grid_rows', label: 'Grid rows', type: 'number', default: 3 },
      { key: 'tile_ratio', label: 'Tile shape', type: 'text', hint: 'e.g. 4 / 5 or 1 / 1', default: '4 / 5' },
      { key: 'grid_newest_first', label: 'Newest post first', type: 'bool', default: true },
      { key: 'show_grid', label: 'Open with the grid showing', type: 'bool' },
      { key: 'grid_button', label: 'Show grid button', type: 'bool' },
      { key: 'timeline_start', label: 'Timeline start label', type: 'text' },
      { key: 'timeline_end', label: 'Timeline end label', type: 'text' },
      { key: 'theme_color', label: 'Theme colour', type: 'color' },
      { key: 'tricolor', label: 'Tricolour effect', type: 'bool' },
      { key: 'map_url', label: 'Map link', type: 'url' },
      { key: 'post_url', label: 'Post link', type: 'url' },
      visible,
    ],
    hindi: ['kind_hi', 'title_hi', 'tagline_hi', 'client_hi', 'description_hi', 'role_hi', 'timeline_start_hi', 'timeline_end_hi'],
  },
  {
    table: 'campaign_posts',
    label: 'Campaign posts (grid tiles)',
    group: 'Work',
    title: 'label',
    image: 'image_url',
    fields: [
      { key: 'campaign_id', label: 'Campaign', type: 'select', from: 'campaigns' },
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'body', label: 'Text', type: 'textarea' },
      { key: 'image_url', label: 'Picture', type: 'image' },
      visible,
    ],
    hindi: [],
  },
  {
    table: 'reels',
    label: 'Reels',
    group: 'Work',
    title: 'caption',
    image: 'image_url',
    fields: [
      { key: 'caption', label: 'Caption', type: 'text' },
      { key: 'image_url', label: 'Cover picture', type: 'image' },
      { key: 'video_url', label: 'Video file', type: 'video' },
      { key: 'youtube_url', label: 'YouTube / Shorts link', type: 'url' },
      { key: 'start_at', label: 'Start at (seconds)', type: 'number', default: 0 },
      { key: 'seconds', label: 'Play for (seconds)', type: 'number' },
      { key: 'likes', label: 'Likes shown', type: 'text', hint: 'e.g. 2.4K' },
      { key: 'link_url', label: 'Link', type: 'url' },
      visible,
    ],
    hindi: ['caption_hi'],
  },
  {
    table: 'writings',
    label: 'Writing work',
    group: 'Work',
    title: 'title',
    image: 'image_url',
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'caption', label: 'Caption', type: 'text' },
      { key: 'platform', label: 'Platform', type: 'text' },
      { key: 'post_url', label: 'Link', type: 'url' },
      { key: 'image_url', label: 'Picture', type: 'image' },
      { key: 'youtube_url', label: 'YouTube link', type: 'url' },
      { key: 'preview_start', label: 'Preview starts at (seconds)', type: 'number', default: 0 },
      { key: 'preview_seconds', label: 'Preview length (seconds)', type: 'number', default: 6 },
      visible,
    ],
    hindi: ['title_hi', 'caption_hi'],
  },
  {
    table: 'blogs',
    label: 'Blogs',
    group: 'Work',
    title: 'title',
    image: 'image_url',
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'excerpt', label: 'Short excerpt', type: 'textarea' },
      { key: 'source', label: 'Type / source', type: 'text', hint: 'e.g. Book Review' },
      { key: 'published_on', label: 'Published', type: 'text', hint: 'e.g. August 2025' },
      { key: 'image_url', label: 'Picture', type: 'image' },
      { key: 'blog_url', label: 'Link to the blog', type: 'url' },
      { key: 'seconds', label: 'Seconds on screen', type: 'number', default: 3 },
      visible,
    ],
    hindi: ['title_hi', 'excerpt_hi'],
  },
  {
    table: 'gallery',
    label: 'Gallery',
    group: 'Media',
    title: 'title',
    image: 'image_url',
    fields: [
      { key: 'image_url', label: 'Picture', type: 'image' },
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'caption', label: 'Caption', type: 'text' },
      { key: 'seconds', label: 'Seconds on screen', type: 'number', default: 3 },
      visible,
    ],
    hindi: ['title_hi', 'caption_hi'],
  },
  {
    table: 'social_posts',
    label: 'Social media posts',
    group: 'Media',
    title: 'title',
    image: 'image_url',
    fields: [
      { key: 'platform', label: 'Platform', type: 'text', hint: 'e.g. Instagram, Linkedin' },
      { key: 'post_url', label: 'Post link', type: 'url' },
      { key: 'image_url', label: 'Picture', type: 'image' },
      { key: 'title', label: 'Title', type: 'textarea' },
      { key: 'caption', label: 'Caption', type: 'textarea' },
      visible,
    ],
    hindi: ['title_hi', 'caption_hi'],
  },
  {
    table: 'awards',
    label: 'Awards & certificates',
    group: 'Media',
    title: 'title',
    image: 'image_url',
    fields: [
      { key: 'image_url', label: 'Certificate picture', type: 'image' },
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'issuer', label: 'Given by', type: 'text' },
      { key: 'year', label: 'Year', type: 'text' },
      { key: 'seconds', label: 'Seconds on screen', type: 'number' },
      visible,
    ],
    hindi: ['title_hi', 'issuer_hi'],
  },
  {
    table: 'brands',
    label: 'Brands',
    group: 'Media',
    title: 'name',
    image: 'logo_url',
    fields: [
      { key: 'name', label: 'Brand name', type: 'text' },
      { key: 'logo_url', label: 'Logo', type: 'image' },
      { key: 'category', label: 'Category', type: 'text' },
      { key: 'description', label: 'What I did', type: 'textarea' },
      { key: 'website_url', label: 'Website', type: 'url' },
      visible,
    ],
    hindi: ['name_hi', 'category_hi', 'description_hi'],
  },
  {
    table: 'services',
    label: 'Services',
    group: 'About me',
    title: 'title',
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'icon', label: 'Icon / number', type: 'text', hint: 'Short text such as I, II, 01' },
    ],
    hindi: ['title_hi', 'description_hi'],
  },
  {
    table: 'education',
    label: 'Education',
    group: 'About me',
    title: 'degree',
    fields: [
      { key: 'degree', label: 'Degree', type: 'text' },
      { key: 'institution', label: 'Institution', type: 'text' },
      { key: 'period', label: 'Years', type: 'text', hint: 'e.g. 2025 - 2027' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
    hindi: ['degree_hi', 'institution_hi', 'description_hi'],
  },
  {
    table: 'experience',
    label: 'Experience',
    group: 'About me',
    title: 'role',
    fields: [
      { key: 'role', label: 'Role', type: 'text' },
      { key: 'company', label: 'Company', type: 'text' },
      { key: 'period', label: 'Years', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
    hindi: ['role_hi', 'company_hi', 'description_hi'],
  },
  {
    table: 'skills',
    label: 'Skills',
    group: 'About me',
    title: 'name',
    image: 'icon_url',
    fields: [
      { key: 'name', label: 'Skill', type: 'text' },
      { key: 'category', label: 'Group', type: 'text', hint: 'e.g. Primary' },
      { key: 'level', label: 'Level (0–100)', type: 'number', default: 80 },
      { key: 'icon_url', label: 'Icon', type: 'image' },
      { key: 'in_orbit', label: 'Show in the skills orbit', type: 'bool' },
      { key: 'in_resume', label: 'Show in the resume', type: 'bool', default: true },
    ],
    hindi: ['name_hi', 'category_hi'],
  },
  {
    table: 'stats',
    label: 'Numbers (stats)',
    group: 'About me',
    title: 'label',
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Number', type: 'number' },
      { key: 'suffix', label: 'After the number', type: 'text', hint: 'e.g. +' },
    ],
    hindi: ['label_hi'],
  },
  {
    table: 'testimonials',
    label: 'Testimonials',
    group: 'About me',
    title: 'name',
    image: 'avatar_url',
    fields: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'role', label: 'Role / company', type: 'text' },
      { key: 'message', label: 'What they said', type: 'textarea' },
      { key: 'avatar_url', label: 'Photo / logo', type: 'image' },
    ],
    hindi: ['name_hi', 'role_hi', 'message_hi'],
  },
  {
    table: 'cta_prompts',
    label: 'Enquiry bar prompts',
    group: 'Extras',
    title: 'message',
    fields: [
      { key: 'section', label: 'Shows on section', type: 'select', options: SECTION_KEYS },
      { key: 'message', label: 'Message', type: 'text' },
      { key: 'button', label: 'Button text', type: 'text' },
      { key: 'prefill', label: 'Pre-filled enquiry text', type: 'textarea' },
      visible,
    ],
    hindi: ['message_hi', 'button_hi', 'prefill_hi'],
  },
  {
    table: 'festivals',
    label: 'Festivals',
    group: 'Extras',
    title: 'name',
    order: 'starts_on',
    fields: [
      { key: 'name', label: 'Festival', type: 'text' },
      { key: 'slug', label: 'Short id', type: 'text', hint: 'lowercase, e.g. diwali' },
      { key: 'greeting', label: 'Greeting', type: 'text' },
      { key: 'emoji', label: 'Emoji', type: 'text' },
      { key: 'starts_on', label: 'Starts', type: 'date' },
      { key: 'ends_on', label: 'Ends', type: 'date' },
      { key: 'repeat_yearly', label: 'Repeat every year', type: 'bool', default: true },
      { key: 'effects', label: 'Effects', type: 'text', hint: 'comma list, e.g. snow,stars,diyas,confetti' },
      { key: 'garland', label: 'Garland', type: 'text', hint: 'e.g. lights, marigold' },
      { key: 'accent', label: 'Accent colour (dark mode)', type: 'color' },
      { key: 'light_accent', label: 'Accent colour (light mode)', type: 'color' },
      { key: 'bg_dark', label: 'Dark background', type: 'color' },
      { key: 'colors', label: 'Effect colours', type: 'text', hint: 'comma list of #hex colours' },
      { key: 'priority', label: 'Priority', type: 'number', default: 1 },
      visible,
    ],
    hindi: ['name_hi', 'greeting_hi'],
  },
]

export const tableByName = Object.fromEntries(TABLES.map((t) => [t.table, t]))

/* ---------------- site_settings ---------------- */

// settings are grouped by the start of their name
export const SETTING_GROUPS = [
  ['General', ['brand_name', 'seo_', 'email', 'phone', 'whatsapp', 'instagram', 'linkedin', 'facebook', 'footer_', 'share_', 'web3forms_key', 'resume_url', 'contact_']],
  ['Hero (top of the page)', ['hero_', 'greeting_', 'marquee_']],
  ['About', ['about_']],
  ['Resume', ['education_', 'experience_', 'skills_']],
  ['Skills orbit', ['orbit_']],
  ['Interviews & podcasts', ['portfolio_']],
  ['Campaigns', ['campaigns_']],
  ['Reels phone', ['phone_']],
  ['Blogs', ['blogs_']],
  ['Writing work', ['writing_']],
  ['Awards', ['awards_']],
  ['Gallery', ['gallery_']],
  ['Social posts', ['social_']],
  ['Brands', ['brands_']],
  ['Services', ['services_']],
  ['Testimonials', ['testimonials_']],
  ['Switches', ['show_', 'festivals_on', 'theme_auto']],
]

// handled on the Design page instead
export const DESIGN_KEYS = new Set([
  'site_design', 'style_preset', 'site_theme', 'default_theme', 'theme_auto', 'section_order',
  'bg_color', 'text_color', 'accent_color', 'light_bg_color', 'light_text_color', 'light_accent_color',
  'v2_paper', 'v2_ink', 'v2_accent', 'v2_dark_paper', 'v2_dark_ink', 'v2_title', 'v2_tagline', 'v2_place', 'v2_timezone',
  'festivals_on',
])

export const MEDIA_SETTINGS = new Set([
  'about_image', 'hero_image', 'hero_cutout', 'hero_cutout_back', 'hero_script', 'orbit_image',
  'phone_avatar', 'hero_spin_url',
])
export const FILE_SETTINGS = new Set(['resume_url'])

const BOOL_HINT = /^(show_|.*_autoplay$|.*_on$|theme_auto$|hero_trail$|hero_turn|hero_spin_mirror$)/

export function settingType(key, value) {
  if (key.endsWith('_color')) return 'color'
  if (MEDIA_SETTINGS.has(key.replace(/_hi$/, ''))) return 'image'
  if (FILE_SETTINGS.has(key)) return 'file'
  if (BOOL_HINT.test(key) || value === 'true' || value === 'false') return 'bool'
  if (/_(seconds|speed|limit|size|count|degrees|tilt|top|left|right|width|height|height_mobile|overlay)$/.test(key)) return 'number'
  if (/_(text|subtitle|description|message|items)$/.test(key) || String(value || '').length > 70) return 'textarea'
  if (/_url$|^(instagram|linkedin|facebook)$/.test(key)) return 'url'
  return 'text'
}

export function groupOf(key) {
  for (const [name, prefixes] of SETTING_GROUPS) {
    if (prefixes.some((p) => (p.endsWith('_') ? key.startsWith(p) : key === p || key.startsWith(p + '_')))) return name
  }
  return 'Other'
}

export const nice = (key) =>
  key
    .replace(/_hi$/, '')
    .replace(/_/g, ' ')
    .replace(/\burl\b/, 'link')
    .replace(/^./, (c) => c.toUpperCase())

// colours of the new (3D collage) look when nothing is set
export const V2_DEFAULTS = {
  v2_paper: '#f2eee6',
  v2_ink: '#15130f',
  v2_accent: '#e0582b',
  v2_dark_paper: '#121110',
  v2_dark_ink: '#efe9df',
}
