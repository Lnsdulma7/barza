#!/usr/bin/env node
// Barza · génère les images origami de l'app (charte origami à facettes, figée le 2026-12-18).
// Les dessins sont dans scripts/origami/src/*.js (mêmes fichiers que la planche validée).
// Usage : node scripts/origami/gen.mjs [lot…]   lots : scenes barza allies boss objets icones (par défaut : tous)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { createHash } from 'node:crypto'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..', '..')
const FILES = ['lib', 'scene', 'scene2', 'persos', 'persos2', 'troupe', 'troupe2']
const ctx = vm.createContext({ console, Math })
for (const f of FILES) vm.runInContext(readFileSync(join(HERE, 'src', f + '.js'), 'utf8'), ctx, { filename: f + '.js' })
const O = (expr) => vm.runInContext(expr, ctx)

// Identifiants propres à chaque fichier (tirés de son nom) : plusieurs images sont posées dans la même page.
function scopeIds(svg, name) {
  const k = 'o' + createHash('md5').update(name).digest('hex').slice(0, 5) + '_'
  return svg
    .replace(/\bid="([^"]+)"/g, (_, i) => `id="${k}${i}"`)
    .replace(/url\(#([^)]+)\)/g, (_, i) => `url(#${k}${i})`)
    .replace(/href="#([^"]+)"/g, (_, i) => `href="#${k}${i}"`)
}
const tidy = (svg) => svg.replace(/>\s+</g, '><').trim() + '\n'
const stats = {}
function out(rel, svg, lot) {
  const p = join(ROOT, rel)
  mkdirSync(dirname(p), { recursive: true })
  const s = tidy(scopeIds(svg, rel))
  writeFileSync(p, s)
  stats[lot] = stats[lot] || { n: 0, bytes: 0, max: 0, maxf: '' }
  const st = stats[lot]
  st.n++; st.bytes += s.length
  if (s.length > st.max) { st.max = s.length; st.maxf = rel }
}

const LOTS = {
  scenes() {
    for (const sn of ['printemps', 'ete', 'automne', 'hiver']) for (const m of ['aube', 'jour', 'soir', 'nuit']) {
      const svg = O(`scene2(${JSON.stringify(sn)}, ${JSON.stringify(m)}, 'md', 'geant')`)
      out(`src/ui/home/scenes/${sn}-${m}.svg`, svg, 'scenes')
      // Colinde : même scène d'hiver pour l'instant (décision du 2026-12-18).
      if (sn === 'hiver') out(`src/ui/home/scenes/hiver-colinde-${m}.svg`, O(`scene2('hiver', ${JSON.stringify(m)}, 'md', 'geant')`), 'scenes')
    }
  },
  barza() {
    // Classe d'animation de chaque humeur (Cigogne.svelte), comme les anciens dessins.
    const CLS = { contente: 'x-happy', encourage: 'x-enc', fiere: 'x-proud', hourra: 'x-hourra', surprise: 'x-wow', triste: 'x-sad', endormie: 'x-sleep' }
    for (const [m, c] of Object.entries(CLS)) {
      const svg = O(`barza(${JSON.stringify(m)}, 'md')`).replace('<svg ', `<svg class="st ${c}" `)
      out(`src/assets/cigogne/${m}.svg`, svg, 'barza')
    }
    // Accessoires : calques dans le repère de Barza (viewBox -2 8 80 80), un seul porté à la fois.
    const ids = O('Object.keys(ACC)')
    let ts = '// Généré par scripts/origami/gen.mjs (ne pas modifier à la main) : accessoires de Barza en origami.\n'
    ts += "import type { Accessoire } from './accessoires'\n\nexport const CALQUES: Record<Accessoire, string> = {\n"
    for (const a of ids) {
      const g = O(`(() => { const [ax, ay, sz, r] = ACC_AT[${JSON.stringify(a)}]; return \`<g class="acc" transform="rotate(\${r} \${ax + sz / 2} \${ay + sz / 2})">\${noGrain(wrapO(ACC[${JSON.stringify(a)}](), '0 0 40 40')).replace('<svg ', \`<svg x="\${ax}" y="\${ay}" width="\${sz}" height="\${sz}" \`)}</g>\` })()`)
      ts += `  ${a}: ${JSON.stringify(scopeIds(g, 'acc:' + a).replace(/>\s+</g, '><'))},\n`
    }
    ts += '}\n'
    writeFileSync(join(ROOT, 'src/ui/accessoires-origami.ts'), ts)
    console.log(`accessoires : ${ids.length}, ${(ts.length / 1024).toFixed(0)} Ko`)
  },
}

const want = process.argv.slice(2)
for (const [name, fn] of Object.entries(LOTS)) if (!want.length || want.includes(name)) fn()
for (const [lot, s] of Object.entries(stats)) console.log(`${lot}: ${s.n} fichiers, ${(s.bytes / 1024).toFixed(0)} Ko, le plus lourd ${s.maxf} (${(s.max / 1024).toFixed(0)} Ko)`)
