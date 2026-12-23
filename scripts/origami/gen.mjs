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
const FILES = ['lib', 'scene', 'scene2', 'scene3', 'persos', 'persos2', 'troupe', 'troupe2', 'britannique', 'calques', 'vulp', 'art']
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
  // Scène épurée de l'accueil (v0.56, choix de Léo du 2026-12-19) : Barza, feu, astre et touches de saison, sans décor,
  // posés sur le fond de l'accueil. Couleurs liées au thème par variables CSS --scn-* (ui/home/feu.css).
  scenesMin() {
    for (const sn of ['printemps', 'ete', 'automne', 'hiver']) for (const m of ['aube', 'jour', 'soir', 'nuit']) {
      const svg = O(`sceneMin2(${JSON.stringify(sn)}, ${JSON.stringify(m)}, 'auto', 'entier')`)
      out(`src/ui/home/scenes-min/${sn}-${m}.svg`, svg, 'scenesMin')
      if (sn === 'hiver') out(`src/ui/home/scenes-min/hiver-colinde-${m}.svg`, svg, 'scenesMin')
    }
  },
  barza() {
    // Classe d'animation de chaque humeur (Cigogne.svelte), comme les anciens dessins.
    const CLS = { contente: 'x-happy', encourage: 'x-enc', fiere: 'x-proud', hourra: 'x-hourra', surprise: 'x-wow', triste: 'x-sad', endormie: 'x-sleep' }
    for (const [m, c] of Object.entries(CLS)) {
      const svg = O(`barza(${JSON.stringify(m)}, 'md')`).replace('<svg ', `<svg class="st ${c}" `)
      out(`src/assets/cigogne/${m}.svg`, svg, 'barza')
    }
    // Monde britannique : même Barza avec le foulard anglais (croix rouge bordée de blanc), 7 humeurs.
    for (const [m, c] of Object.entries(CLS)) {
      const svg = O(`barza(${JSON.stringify(m)}, 'gb')`).replace('<svg ', `<svg class="st ${c}" `)
      out(`src/assets/cigogne/en-${m}.svg`, svg, 'barza')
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
  allies() {
    const MOODS = ['content', 'parle', 'surpris', 'pensif']
    for (const id of O('Object.keys(ALLY_ALL)')) for (const m of MOODS) {
      out(`src/assets/allies/${id}-${m}.svg`, O(`allyM(${JSON.stringify(id)}, ${JSON.stringify(m)})`), 'allies')
    }
    // Tenues de la boutique : dessins à part (plus de recoloriage).
    for (const id of ['bunica', 'nicu', 'lilia']) for (const m of MOODS) {
      out(`src/assets/allies/tenues/${id}-${m}.svg`, O(`tenue(${JSON.stringify(id)}, ${JSON.stringify(m)})`), 'allies')
    }
    // Vulpița (jeu du jour) : queue en boule, presque une flamme.
    for (const m of ['contente', 'decue', 'fiere', 'surprise']) out(`src/assets/minijeu/vulpita-${m}.svg`, O(`vulpitaFlamme(${JSON.stringify(m)})`), 'allies')
  },
  objets() {
    for (const id of O('Object.keys(OBJ)')) out(`src/assets/objets/${id}.svg`, O(`OBJ[${JSON.stringify(id)}]()`), 'objets')
    // Coffre en calques superposables (animations d'ouverture) : même dessin que coffre.svg / coffre-ouvert.svg.
    for (const k of O('Object.keys(COFFRE_CALQUES)')) out(`src/assets/objets/coffre/${k}.svg`, O(`COFFRE_CALQUES[${JSON.stringify(k)}]()`), 'objets')
    // Skins de fête : <fête>--<objet>.svg
    for (const k of O('Object.keys(SKIN)')) out(`src/assets/skins/${k.replace(':', '--')}.svg`, O(`SKIN[${JSON.stringify(k)}]()`), 'skins')
  },
  icones() {
    for (const id of O('Object.keys(FETE_ICON)')) out(`src/assets/fetes/${id}.svg`, O(`FETE_ICON[${JSON.stringify(id)}]()`), 'icones')
    for (const fam of O('Object.keys(EMBLEM)')) for (const t of O('Object.keys(TIER)')) out(`src/assets/succes/badge-${fam}-${t}.svg`, O(`badge(${JSON.stringify(fam)}, ${JSON.stringify(t)})`), 'icones')
    for (const id of O('Object.keys(SHOP)')) out(`src/assets/icones/${id}.svg`, O(`noGrain(wrapO(SHOP[${JSON.stringify(id)}](), '0 0 40 40'))`), 'icones')
    for (const id of O('Object.keys(JEU)')) out(`src/assets/minijeu/${id}.svg`, O(`noGrain(wrapO(JEU[${JSON.stringify(id)}](), '0 0 40 40'))`), 'icones')
  },
  prims() {
    // Primitives de dessin pour les animations faites dans l'app (gel, dégel, série, coffres) : même code que les dessins.
    const NAMES = ['f1', 'hx', 'toh', 'mix', 'P', 'rng', 'ell', 'leafPts', 'LT', 'lam', 'shade', 'tri', 'blob', 'oLeaf', 'oStrip']
    const src = readFileSync(join(HERE, 'src', 'lib.js'), 'utf8').split('\n')
    const body = NAMES.map((n) => {
      const l = src.find((x) => x.startsWith(`const ${n}=`) || x.startsWith(`function ${n}(`))
      if (!l) throw new Error('primitive introuvable : ' + n)
      return l
    })
    const js = `// @ts-nocheck\n// Généré par scripts/origami/gen.mjs depuis scripts/origami/src/lib.js (ne pas modifier à la main).\n// Primitives origami : facettes éclairées en haut à gauche (tri, blob), feuille pliée (oLeaf), bande pliée (oStrip).\n${body.join('\n')}\nexport { ${NAMES.join(', ')} }\n`
    writeFileSync(join(ROOT, 'src/ui/origami/prims.js'), js)
  },
  // Scène de Vulpița (Jeu du jour, pages cœur), illustrations des pages « regagner un cœur » et emblèmes des suggestions (v0.45).
  vulpita() {
    for (const m of ['jour', 'soir', 'nuit']) out(`src/ui/minijeu/scenes/${m}.svg`, O(`vulpScene(${JSON.stringify(m)})`), 'vulpita')
    // Jeu du jour fait : rentrée au terrier (choix F2 de Léo), au soir.
    out('src/ui/minijeu/scenes/ferme.svg', O("vulpScene('soir', 'ferme')"), 'vulpita')
    for (const g of ['vendange', 'marche', 'drum', 'placinte', 'cosuri', 'hora']) out(`src/ui/coeurs/pages/${g}.svg`, O(`GAME_ART[${JSON.stringify(g)}]()`), 'vulpita')
    for (const c of ['gram', 'conj', 'quiz', 'oral']) out(`src/ui/suggestions/emblemes/${c}.svg`, O(`CAT[${JSON.stringify(c)}].emblem()`), 'vulpita')
  },
  boss() {
    for (const id of O('Object.keys(BOSS_ALL)')) for (const m of ['defi', 'moqueur', 'touche', 'vaincu']) {
      out(`src/assets/boss/${id}-${m}.svg`, O(`BOSS_ALL[${JSON.stringify(id)}](${JSON.stringify(m)})`), 'boss')
    }
  },
}

const want = process.argv.slice(2)
for (const [name, fn] of Object.entries(LOTS)) if (!want.length || want.includes(name)) fn()
for (const [lot, s] of Object.entries(stats)) console.log(`${lot}: ${s.n} fichiers, ${(s.bytes / 1024).toFixed(0)} Ko, le plus lourd ${s.maxf} (${(s.max / 1024).toFixed(0)} Ko)`)
