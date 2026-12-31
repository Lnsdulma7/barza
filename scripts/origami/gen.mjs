#!/usr/bin/env node
// Barza · génère les images origami de l'app (charte origami à facettes, figée le 2026-12-18).
// Les dessins sont dans scripts/origami/src/*.js (mêmes fichiers que la planche validée).
// Usage : node scripts/origami/gen.mjs [lot…]   lots : scenes barza allies boss objets icones (par défaut : tous)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { createHash } from 'node:crypto'
import { barzaProfil, POSES } from './src/barza/profil.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..', '..')
const FILES = ['lib', 'scene', 'scene2', 'scene3', 'persos', 'persos2', 'troupe', 'troupe2', 'britannique', 'fetes-en', 'espagne', 'fetes-es', 'fetes-ru', 'calques', 'vulp', 'art']
const ctx = vm.createContext({ console, Math })
for (const f of FILES) vm.runInContext(readFileSync(join(HERE, 'src', f + '.js'), 'utf8'), ctx, { filename: f + '.js' })
const O = (expr) => vm.runInContext(expr, ctx)
// Barza (de profil, contente) posé dans une scène : les fichiers scene*.js l'appellent avec sa place et sa taille.
ctx.barzaScene = (x, y, taille) => barzaProfil('contente').replace(/^<svg class="[^"]*" /, `<svg x="${x}" y="${y}" width="${taille}" height="${taille}" `)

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
    // Sept humeurs, foulard rouge dans toutes les langues ; la classe d'animation (x-happy…) est posée par barzaProfil.
    for (const m of Object.keys(POSES)) out(`src/assets/cigogne/${m}.svg`, barzaProfil(m), 'barza')
    // Accessoires : calques dans le repère de Barza « contente » (viewBox -2 8 80 80), un seul porté à la fois.
    const ids = O('Object.keys(ACC)')
    const calques = {}
    const zones = {}
    for (const a of ids) {
      const [x, y, taille, angle, ecrase = 1] = O(`ACC_AT[${JSON.stringify(a)}]`)
      const haut = +(taille * ecrase).toFixed(2)
      const dessin = O(`noGrain(wrapO((ACC_PROFIL[${JSON.stringify(a)}] || ACC[${JSON.stringify(a)}])(), '0 0 40 40'))`)
        .replace('<svg ', `<svg x="${x}" y="${y}" width="${taille}" height="${haut}" ${ecrase === 1 ? '' : 'preserveAspectRatio="none" '}`)
      const g = `<g class="acc" transform="rotate(${angle} ${x + taille / 2} ${y + haut / 2})">${dessin}</g>`
      calques[a] = scopeIds(g, 'acc:' + a).replace(/>\s+</g, '><')
      zones[a] = O(`ACC_ZONE[${JSON.stringify(a)}] || 'corps'`)
    }
    const dossier = join(ROOT, 'src/ui/accessoires-origami')
    mkdirSync(join(dossier, 'calques'), { recursive: true })
    const lignes = (o) => Object.entries(o).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},\n`).join('')
    writeFileSync(join(dossier, 'zones.ts'), `// Généré par scripts/origami/gen.mjs (ne pas modifier à la main) : zone suivie par chaque accessoire de Barza.
import type { Accessoire } from '../accessoires'

/** Partie de Barza que l'accessoire suit : sa tête ou son corps. Une coiffe suit la tête et cache la huppe. */
export const ZONES: Record<Accessoire, 'coiffe' | 'tete' | 'corps'> = {
${lignes(zones)}}
`)
    // Un fichier par accessoire : chargé à la demande, seul l'accessoire porté pèse au démarrage.
    let poids = 0
    for (const [k, v] of Object.entries(calques)) {
      writeFileSync(join(dossier, 'calques', `${k}.ts`), `// Généré par scripts/origami/gen.mjs (ne pas modifier à la main).\nexport default ${JSON.stringify(v)}\n`)
      poids += v.length
    }
    const ts = { length: poids }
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
  },
  objets() {
    for (const id of O('Object.keys(OBJ)')) out(`src/assets/objets/${id}.svg`, O(`OBJ[${JSON.stringify(id)}]()`), 'objets')
    // Coffre en calques superposables (animations d'ouverture) : même dessin que coffre.svg / coffre-ouvert.svg.
    for (const k of O('Object.keys(COFFRE_CALQUES)')) out(`src/assets/objets/coffre/${k}.svg`, O(`COFFRE_CALQUES[${JSON.stringify(k)}]()`), 'objets')
    // Skins de fête : <fête>--<objet>.svg
    for (const k of O('Object.keys(SKIN)')) out(`src/assets/skins/${k.replace(':', '--')}.svg`, O(`SKIN[${JSON.stringify(k)}]()`), 'skins')
    // Skins des fêtes du monde anglais (planche figée le 2026-12-25) : 39, les anniversaires gardent ceux du monde roumain.
    for (const k of O('Object.keys(SKIN_EN)')) out(`src/assets/skins/${k.replace(':', '--')}.svg`, O(`SKIN_EN[${JSON.stringify(k)}]()`), 'skins')
  },
  icones() {
    for (const id of O('Object.keys(FETE_ICON)')) out(`src/assets/fetes/${id}.svg`, O(`FETE_ICON[${JSON.stringify(id)}]()`), 'icones')
    for (const id of O('Object.keys(FETE_ICON_EN)')) out(`src/assets/fetes/${id}.svg`, O(`FETE_ICON_EN[${JSON.stringify(id)}]()`), 'icones')
    for (const id of O('Object.keys(FETE_ICON_ES)')) out(`src/assets/fetes/es-${id}.svg`, O(`esIcone(${JSON.stringify(id)}, FETE_ICON_ES)`), 'icones')
    for (const id of O('Object.keys(FETE_ICON_RU)')) out(`src/assets/fetes/ru-${id}.svg`, O(`ruIcone(${JSON.stringify(id)})`), 'icones')
    for (const fam of O('Object.keys(EMBLEM)')) for (const t of O('Object.keys(TIER)')) out(`src/assets/succes/badge-${fam}-${t}.svg`, O(`badge(${JSON.stringify(fam)}, ${JSON.stringify(t)})`), 'icones')
    for (const id of O('Object.keys(SHOP)')) out(`src/assets/icones/${id}.svg`, O(`noGrain(wrapO(SHOP[${JSON.stringify(id)}](), '0 0 40 40'))`), 'icones')
    for (const id of O('Object.keys(ES_ICON)')) out(`src/assets/icones/es-${id}.svg`, O(`esIcone(${JSON.stringify(id)})`), 'icones')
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
  // Emblèmes des suggestions (v0.45). La clairière et les humeurs de Vulpita sont des rendus 3D (src/ui/minijeu/clairiere, src/assets/minijeu/*.webp).
  vulpita() {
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
