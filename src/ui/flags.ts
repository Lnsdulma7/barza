// Drapeaux de la grille de langues. Un drapeau n'est pas une langue (l'anglais, l'espagnol, l'allemand se parlent
// dans plusieurs pays) : ils servent de repère visuel, le nom de la langue reste toujours écrit à côté.
import type { LangCode } from '../engine/langs'

const bars = (cols: string[], vertical: boolean, weights: number[] = cols.map(() => 1)) => {
  const total = weights.reduce((a, b) => a + b, 0)
  let pos = 0
  const parts = cols.map((c, i) => {
    const size = (weights[i] / total) * 100
    const r = vertical ? `<rect x="${pos}" width="${size}" height="100" fill="${c}"/>` : `<rect y="${pos}" width="100" height="${size}" fill="${c}"/>`
    pos += size
    return r
  })
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${parts.join('')}</svg>`
}

const UNION =
  '<svg viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden="true"><rect width="60" height="30" fill="#012169"/><path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0L60 30M60 0L0 30" stroke="#C8102E" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>'

const TANZANIE =
  '<svg viewBox="0 0 60 40" preserveAspectRatio="none" aria-hidden="true"><rect width="60" height="40" fill="#00A3DD"/><path d="M0 0H60L0 40Z" fill="#1EB53A"/><path d="M0 40L60 0" stroke="#FCD116" stroke-width="12"/><path d="M0 40L60 0" stroke="#000" stroke-width="8"/></svg>'

const JAPON =
  '<svg viewBox="0 0 60 40" preserveAspectRatio="none" aria-hidden="true"><rect width="60" height="40" fill="#FFFFFF"/><circle cx="30" cy="20" r="11" fill="#BC002D"/></svg>'

const CHINE =
  '<svg viewBox="0 0 60 40" preserveAspectRatio="none" aria-hidden="true"><rect width="60" height="40" fill="#DE2910"/><path fill="#FFDE00" d="M10 5l1.8 5.6h5.9l-4.8 3.5 1.8 5.6-4.7-3.4-4.8 3.4 1.8-5.6-4.7-3.5h5.8z"/></svg>'
const COREE =
  '<svg viewBox="0 0 60 40" preserveAspectRatio="none" aria-hidden="true"><rect width="60" height="40" fill="#FFFFFF"/><path d="M24 20a6 6 0 0 1 12 0z" fill="#CD2E3A"/><path d="M36 20a6 6 0 0 1-12 0z" fill="#0047A0"/><g stroke="#000" stroke-width="1.6"><path d="M8 8l5-3M9.5 10.5l5-3M11 13l5-3"/><path d="M44 30l5 3M45.5 27.5l5 3M47 25l5 3"/><path d="M44 10l5-3M45.5 12.5l5-3M47 15l5-3"/><path d="M8 32l5 3M9.5 29.5l5 3M11 27l5 3"/></g></svg>'

export const FLAGS: Record<LangCode, string> = {
  ro: bars(['#002B7F', '#FCD116', '#CE1126'], true),
  en: UNION,
  fr: bars(['#0055A4', '#FFFFFF', '#EF4135'], true),
  es: bars(['#AA151B', '#F1BF00', '#AA151B'], false, [1, 2, 1]),
  de: bars(['#000000', '#DD0000', '#FFCE00'], false),
  it: bars(['#009246', '#FFFFFF', '#CE2B37'], true),
  ru: bars(['#FFFFFF', '#0039A6', '#D52B1E'], false),
  pl: bars(['#FFFFFF', '#DC143C'], false),
  el: bars(['#0D5EAF', '#FFFFFF', '#0D5EAF', '#FFFFFF', '#0D5EAF', '#FFFFFF', '#0D5EAF', '#FFFFFF', '#0D5EAF'], false),
  uk: bars(['#0057B7', '#FFD700'], false),
  sw: TANZANIE,
  ja: JAPON,
  zh: CHINE,
  ko: COREE,
}
