// The site's starting light/dark mode, from the "site_theme" setting: light (default), dark or auto.
// A visitor who presses the ☾/☀ button keeps their own choice.
export function themeChoice(s) {
  const v = String(s.site_theme || 'light').trim().toLowerCase()
  if (v === 'auto') return ['light', true]
  return [v === 'dark' ? 'dark' : 'light', false]
}
