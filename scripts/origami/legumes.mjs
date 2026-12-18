// Légumes origami de « Plăcintele Bunicii » (v0.42.1) : six illustrations à facettes, sans texte, qui remplacent les émojis.
// Usage : node scripts/origami/legumes.mjs  → écrit src/ui/bonus/legumes.ts
import { writeFileSync } from 'node:fs'
import { blob, ell, oLeaf, oStrip, tri } from '../../src/ui/origami/prims.js'

const svg = (inner) => `<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3" fill="#000" opacity=".18"/>`
const GREEN = '#5E9C3F'

const L = {
  ou: svg(shadow(36, 62, 14) + blob('#EBD5B0', ell(36, 38, 15, 21, 0, 14), [33, 32], 10, 11) + blob('#F8EBD2', ell(30, 28, 4, 6, 20, 8), [30, 28], 3, 5, .4)),
  cartof: svg(shadow(36, 60, 22) + blob('#C99A62', ell(36, 40, 23, 16, -14, 14), [32, 36], 11, 21)
    + `<circle cx="27" cy="38" r="1.3" fill="#7d5a33"/><circle cx="40" cy="44" r="1.3" fill="#7d5a33"/><circle cx="46" cy="36" r="1.1" fill="#7d5a33"/>`),
  mar: svg(shadow(36, 62, 17) + blob('#D6453A', ell(36, 40, 19, 18, 0, 16), [33, 36], 11, 33) + oStrip('#7A4E2A', [[36, 24], [37, 15]], 1.6) + oLeaf(GREEN, [37, 20], [50, 13], 5)),
  morcov: svg(shadow(36, 66, 9) + blob('#EE8A2B', [[26, 20], [46, 20], [40, 46], [36, 64], [32, 46]], [36, 34], 9, 41)
    + `<path d="M31 30h7M33 40h5" stroke="#B8601A" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>` + oLeaf(GREEN, [36, 22], [28, 6], 4) + oLeaf('#6FB04A', [36, 22], [37, 4], 4) + oLeaf(GREEN, [36, 22], [46, 7], 4)),
  rosie: svg(shadow(36, 62, 18) + blob('#E0402F', ell(36, 41, 20, 17, 0, 16), [33, 37], 11, 8) + oLeaf(GREEN, [36, 26], [27, 24], 3.6) + oLeaf(GREEN, [36, 26], [45, 24], 3.6) + oLeaf('#6FB04A', [36, 26], [36, 17], 3.4) + oLeaf(GREEN, [36, 26], [31, 32], 3) + oLeaf(GREEN, [36, 26], [42, 32], 3)),
  ceapa: svg(shadow(36, 62, 16) + blob('#D4A05A', [[36, 14], [48, 28], [54, 44], [46, 58], [36, 60], [26, 58], [18, 44], [24, 28]], [34, 40], 12, 3)
    + `<path d="M36 18c-8 10-9 28 0 40M36 18c9 10 10 28 0 40" fill="none" stroke="#9c6b2f" stroke-width="1" opacity=".5"/>` + oStrip('#B88438', [[36, 17], [36, 8]], 1.8)
    + `<path d="M31 60l-2 4M36 61v4M41 60l2 4" stroke="#8a6a40" stroke-width="1.2" stroke-linecap="round"/>`),
}
const out = `// Généré par scripts/origami/legumes.mjs (ne pas modifier à la main) : légumes origami de Plăcintele Bunicii, sans texte.\nexport const LEGUMES: Record<string, string> = ${JSON.stringify(L, null, 2)}\n`
writeFileSync(new URL('../../src/ui/bonus/legumes.ts', import.meta.url), out)
console.log('ok', Object.keys(L).join(' '))
