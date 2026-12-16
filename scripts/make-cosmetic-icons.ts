// Icônes pixel des nouveaux rayons de la boutique (lot 20) : décors (depuis cosmetiques.ts), batistă et coroniță.
// Usage : npx tsx scripts/make-cosmetic-icons.ts
import { writeFileSync } from 'node:fs'
import { decorSvg, type DecorId } from '../src/ui/cosmetiques'

const OUT = 'src/assets/icones/'
for (const d of ['cricova', 'soroca', 'orhei'] as DecorId[]) writeFileSync(`${OUT}decor-${d}.svg`, decorSvg(d).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', ''))

const PAL: Record<string, string> = { k: '#24160f', w: '#F6EEE4', r: '#C4402F', o: '#E9B872', c: '#b8863a', g: '#7fbf5a' }
function pix(name: string, rows: string[]) {
  const rects = rows.flatMap((row, y) => [...row].map((c, x) => (PAL[c] ? `<rect x="${x}" y="${y}" width="1.04" height="1.04" fill="${PAL[c]}"/>` : '')))
  writeFileSync(`${OUT}${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects.join('')}</svg>`)
}
pix('batista', [
  '................', '..kkkkkkkkkkkk..', '..kwwwwwwwwwwk..', '..kwrwrwrwrwwk..', '..kwwrwwwwrwwk..', '..kwrwrwoowrwk..',
  '..kwwwwooowwwk..', '..kwrwrwoowrwk..', '..kwwrwwwwrwwk..', '..kwrwrwrwrwwk..', '..kwwwwwwwwwwk..', '...kkkkkkkkkk...',
  '................', '................', '................', '................',
])
pix('spice', [
  '................', '..k..k..k..k....', '.kok.kok.kok.kk.', '.kok.kok.kok.kok', '.kck.kck.kck.kck', '.kok.kok.kok.kok',
  '..k...k...k...k.', '..k...k...k...k.', '.kgk.kgk.kgk.kgk', '.kgk.kgk.kgk.kgk', '..k...k...k...k.', '................',
  '................', '................', '................', '................',
])
