// Pieces for the letter-by-letter entrance. Latin text splits into letters; Hindi and other
// scripts split into whole words, because cutting a word apart breaks how its letters join
// (matras and half letters end up on dotted circles).
const LATIN = /^[\s!-\u024F\u2000-\u206F]*$/

export function splitText(text) {
  const t = String(text || '')
  if (LATIN.test(t)) return [...t]
  return t.split(/(\s+)/).filter(Boolean)
}

export const isLatin = (text) => LATIN.test(String(text || ''))
