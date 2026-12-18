// Flamme de série en origami (v0.43, « La flamme » validée en pixel le 2026-12-16, redessinée en origami le 2026-12-18) :
// trois couches de feuilles pliées (rouge, orange, jaune) sur deux bûches. Chaque couche est un groupe `.lay.a|b|c`
// que la page anime (déplié, balancement). Même repère pour toutes les tailles : viewBox 0 0 100 112.
import { blob, ell, oLeaf, oStrip, tri } from './prims.js'

const L = oLeaf

/** Les trois couches de la flamme, séparées pour être animées à des rythmes différents. */
export function flammeCouches(): { a: string; b: string; c: string; buches: string } {
  return {
    a: L('#d9503a', [50, 98], [50, 10], 17) + L('#d9503a', [40, 98], [22, 40], 10) + L('#d9503a', [60, 98], [79, 44], 10) + L('#c8433d', [33, 99], [18, 66], 6) + L('#c8433d', [67, 99], [83, 70], 6),
    b: L('#f08a3c', [50, 98], [48, 30], 11.5) + L('#f08a3c', [43, 98], [33, 56], 7) + L('#f08a3c', [57, 98], [68, 54], 7),
    c: L('#f6c94e', [50, 98], [50, 54], 7) + L('#fff0b8', [50, 98], [50, 74], 3.2),
    buches: oStrip('#7a4a32', [[22, 104], [78, 96]], 4.2) + oStrip('#8f5a3c', [[24, 96], [78, 104]], 4.2),
  }
}

/** Flamme complète. `classe` s'ajoute à l'élément svg ; les couches portent `.lay.a|b|c` (animables par CSS). */
export function flammeSvg(classe = ''): string {
  const c = flammeCouches()
  return `<svg class="flamme-o ${classe}" viewBox="0 0 100 112" overflow="visible" aria-hidden="true" focusable="false"><g class="fla"><g class="lay a">${c.a}</g><g class="lay b">${c.b}</g><g class="lay c">${c.c}</g></g>${c.buches}</svg>`
}

/** Petite flamme sans bûches (pastilles du fil des jours), viewBox 0 0 30 34. */
export function miniFlamme(): string {
  return `<svg class="mini-flamme" viewBox="0 0 30 34" aria-hidden="true" focusable="false">${L('#d9503a', [15, 32], [15, 3], 6.5)}${L('#d9503a', [11, 32], [5, 14], 3.6)}${L('#d9503a', [19, 32], [25, 15], 3.6)}${L('#f08a3c', [15, 32], [14, 11], 4.4)}${L('#f6c94e', [15, 32], [15, 19], 2.6)}</svg>`
}

/** Losange de papier (braise, étincelle) : deux facettes, viewBox -5 -5 10 10. */
export function losange(c: string): string {
  return `<svg viewBox="-5 -5 10 10" aria-hidden="true" focusable="false">${tri(c, [0, -5, 1], [4, 0, 0], [0, 5, 0])}${tri(c, [0, -5, 1], [0, 5, 0], [-4, 0, 0], 0.8)}</svg>`
}

/** Pastilles des jours de la semaine : jour validé (disque orange, coche en bande de papier) et jour gelé (disque bleu, flocon). viewBox 0 0 36 36. */
export function pastille(kind: 'fait' | 'gel'): string {
  if (kind === 'gel') {
    const branches = [0, 1, 2].map((i) => { const k = (i * Math.PI) / 3, c = Math.cos(k), s = Math.sin(k); return oStrip('#ffffff', [[18 - c * 8, 18 - s * 8], [18 + c * 8, 18 + s * 8]], 0.9) }).join('')
    return `<svg viewBox="0 0 36 36" aria-hidden="true" focusable="false">${blob('#8fcbea', ell(18, 18, 16, 16, 0, 8, 0.39), [16.5, 16.5], 5, 4, 0.5)}${branches}</svg>`
  }
  return `<svg viewBox="0 0 36 36" aria-hidden="true" focusable="false">${blob('#ff8c1a', ell(18, 18, 16, 16, 0, 8, 0.39), [16.5, 16.5], 5, 3, 0.5)}${oStrip('#5a2a0a', [[10.5, 18.5], [15.5, 23.5], [25.5, 12.5]], 1.7)}</svg>`
}
