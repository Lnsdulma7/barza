// Écrit les dessins du monde chinois (planche validée par Léo le 2027-01-01) : `node scripts/origami/objets-zh.cjs`.
//   3 coffres en calques (zh-*.svg), coffre fermé et ouvert, huile de piment (lajiaoyou), 6 accessoires (icône de boutique + calque
//   de Barza + zones), 16 effigies de médaille, 12 icônes de fête (zh-<id>.svg).
// Les dessins viennent de la planche, pas de scripts/origami/src (ses briques ont évolué depuis) : PLANCHE_ZH = son dossier
// (défaut /mnt/project-files/mondes/chinois/objets-fetes, qui contient src/). DST = racine du dépôt (défaut : celle-ci).
// Les identifiants d'accessoires `bonnet` et `eventail` étant déjà pris par d'autres mondes, la planche les nomme ici
// `bonnetnuages` et `eventailpliant`.
const fs = require('fs')
const path = require('path')
const vm = require('vm')
const crypto = require('crypto')

const PLANCHE = process.env.PLANCHE_ZH || '/mnt/project-files/mondes/chinois/objets-fetes'
const ROOT = process.env.DST || path.join(__dirname, '..', '..')
const S = path.join(PLANCHE, 'src') + '/'
const R = (f) => fs.readFileSync(S + f, 'utf8')
const RENOMME = { bonnet: 'bonnetnuages', eventail: 'eventailpliant' }
const ZONES = { hutoumao: 'coiffe', bob: 'coiffe', bonnetnuages: 'coiffe', lanterne: 'tete', eventailpliant: 'corps', parapluie: 'corps' }

// Même assemblage que la planche (build.cjs) : les boss de ville et ceux d'Apprendre dans deux portées séparées.
const boss = 'const {BOSS_ZH,VILLE}=(()=>{' + ['a', 'b'].map((x) => R(`boss/boss-zh-${x}.js`)).join('\n') + '\nreturn {BOSS_ZH,VILLE:[...ZH_META_A,...ZH_META_B]}})();\nconst {APP_ZH,APP_META}=(()=>{' + ['a', 'b'].map((x) => R(`boss/boss-zh2-${x}.js`)).join('\n') + '\nreturn {APP_ZH,APP_META:[...APP_ZH_META_A,...APP_ZH_META_B]}})();'
const js = ['const BARZA_APP=' + JSON.stringify(R('barza-app.svg')) + ',ZIUA="";', ...['lib', 'persos', 'persos2', 'troupe', 'troupe2', 'objets-en', 'medaille', 'espagne', 'sig-zh', 'commun'].map((f) => R(f + '.js')), boss, ...['monde-zh', 'cadre-zh', 'fetes-zh', 'donnees-fetes'].map((f) => R(f + '.js'))].join('\n')
const ctx = vm.createContext({ console, Math })
vm.runInContext(js + '\nconst W = MONDE.zh;', ctx, { filename: 'planche-zh' })
const O = (expr) => vm.runInContext(expr, ctx)

const scopeIds = (svg, name) => {
  const k = 'o' + crypto.createHash('md5').update(name).digest('hex').slice(0, 5) + '_'
  return svg.replace(/\bid="([^"]+)"/g, (_, i) => `id="${k}${i}"`).replace(/url\(#([^)]+)\)/g, (_, i) => `url(#${k}${i})`).replace(/href="#([^"]+)"/g, (_, i) => `href="#${k}${i}"`)
}
const tidy = (svg) => svg.replace(/>\s+</g, '><').trim() + '\n'

// Allègement (les dessins d'origine pèsent 30 à 160 Ko) : svgo (facettes en chemins, une décimale) si on le trouve
// (SVGO = dossier de node_modules, ou `svgo` installé), puis les traits de raccord des facettes (contour de la couleur
// du fond, 0,2 arrondi) écrits une seule fois sur le <svg> racine au lieu d'une fois par facette.
let svgo
const chargerSvgo = async () => {
  try { svgo = await import(process.env.SVGO ? require('url').pathToFileURL(path.join(process.env.SVGO, 'node_modules/svgo/lib/svgo-node.js')).href : 'svgo') } catch (e) { console.warn('svgo introuvable : dessins non allégés (SVGO=<dossier contenant node_modules/svgo>)', e.message) }
}
const SVGO_CONFIG = { multipass: true, plugins: [{ name: 'preset-default', params: { overrides: { cleanupIds: false, moveElemsAttrsToGroup: false, convertPathData: { floatPrecision: 1 }, cleanupNumericValues: { floatPrecision: 1 }, convertTransform: { floatPrecision: 2 } } } }] }
function alleger(svg) {
  if (!svgo) return svg
  let s = svgo.optimize(svg, SVGO_CONFIG).data
  // Le <svg> racine fixe une largeur de raccord de 0,2 et des angles arrondis : tout trait qui comptait sur la largeur 1 (valeur
  // par défaut, que svgo retire) ou sur l'angle vif (miter) les redit, et les facettes n'ont plus à les répéter.
  s = s.replace(/<(path|polygon|polyline|rect|ellipse|circle|line|g)\b([^>]*?)(\/?)>/g, (m, tag, a, fin) => {
    const trait = / stroke="(?!none)/.test(a)
    let w = a.match(/ stroke-width="([^"]*)"/)?.[1]
    let j = a.match(/ stroke-linejoin="([^"]*)"/)?.[1]
    if (!trait && w === undefined && j === undefined) return m
    if (trait && w === undefined) { a += ' stroke-width="1"'; w = '1' }
    if (w !== undefined && j === undefined) { a += ' stroke-linejoin="miter"'; j = 'miter' }
    if (w === '.2') a = a.replace(' stroke-width=".2"', '')
    if (j === 'round') a = a.replace(' stroke-linejoin="round"', '')
    return `<${tag}${a}${fin}>`
  })
  return s.replace('<svg ', '<svg stroke-linejoin="round" stroke-width=".2" ')
}
const verifie = (svg, nom) => { if (/NaN|undefined|\sSH[\s>]|BL1/.test(svg)) throw Error('dessin invalide : ' + nom) }
function ecrire(rel, svg, nom = rel) {
  verifie(svg, nom)
  const p = path.join(ROOT, rel)
  fs.mkdirSync(path.dirname(p), { recursive: true })
  fs.writeFileSync(p, tidy(alleger(scopeIds(svg, rel))))
}

async function main() {
await chargerSvgo()
// Coffres : corps (ombre au sol, serrure, nœud chinois du coffre de fête) et couvercle, en viewBox 0 0 40 40.
const OMBRE = '<ellipse cx="20" cy="35" rx="14" ry="1.8" fill="#3a2418" opacity=".22" BL1/>'
for (const [k, pre] of [['jour', ''], ['boss', 'boss-'], ['fete', 'fete-']]) {
  ecrire(`src/assets/objets/coffre/zh-${pre}corps.svg`, O(`wrapO(${JSON.stringify(OMBRE)} + '<g SH>' + corpsM(W.coffres.${k}) + pendeloque(W.coffres.${k}) + '</g>', '0 0 40 40')`))
  ecrire(`src/assets/objets/coffre/zh-${pre}couvercle.svg`, O(`wrapO('<g SH>' + couvercle(W.coffres.${k}) + '</g>', '0 0 40 40')`))
}
ecrire('src/assets/objets/zh-coffre.svg', O('coffreM(W.coffres.jour)'))
ecrire('src/assets/objets/zh-coffre-ouvert.svg', O('coffreOuvert(W.coffres.jour)'))
ecrire('src/assets/objets/lajiaoyou.svg', O('W.objet()'))

// Accessoires : icône de boutique, calque dans le repère de Barza (viewBox -2 8 80 80), zone suivie.
const calques = {}
for (const a of O('Object.keys(W.acc)')) {
  const id = RENOMME[a] || a
  const [x, y, taille, angle] = O(`W.place[${JSON.stringify(a)}]`)
  const dessin = O(`noGrain(wrapO(W.acc[${JSON.stringify(a)}](), '0 0 40 40'))`)
  ecrire(`src/assets/icones/${id}.svg`, dessin)
  const g = `<g class="acc" transform="rotate(${angle} ${x + taille / 2} ${y + taille / 2})">${dessin.replace('<svg ', `<svg overflow="visible" x="${x}" y="${y}" width="${taille}" height="${taille}" `)}</g>`
  verifie(g, id)
  calques[id] = alleger(scopeIds(g, 'acc:' + id)).replace(/>\s+</g, '><')
}
const dossier = path.join(ROOT, 'src/ui/accessoires-origami/calques')
fs.mkdirSync(dossier, { recursive: true })
for (const [k, v] of Object.entries(calques)) fs.writeFileSync(path.join(dossier, `${k}.ts`), `// Généré par scripts/origami/objets-zh.cjs (ne pas modifier à la main).\nexport default ${JSON.stringify(v)}\n`)
console.log('zones à ajouter à src/ui/accessoires-origami/zones.ts :\n' + Object.keys(calques).map((k) => `  ${k}: "${ZONES[k]}",`).join('\n'))

// Effigies de médaille : le boss « défi » sans son décor (ciel, nuages, montagnes).
const ids = O('[...Object.keys(BOSS_ZH), ...Object.keys(APP_ZH)]')
ctx.EFFIGIE = true
for (const id of ids) ecrire(`src/assets/boss/${id}-effigie.svg`, O(`(BOSS_ZH[${JSON.stringify(id)}] || APP_ZH[${JSON.stringify(id)}])('defi')`))
console.log('effigies : ' + ids.join(' '))

// Icônes des fêtes.
for (const id of O('Object.keys(FETE_ICON_ZH)')) {
  const k = 'o' + crypto.createHash('md5').update('zh-' + id).digest('hex').slice(0, 5) + '_'
  const svg = O(`zhIcone(${JSON.stringify(id)})`).replace(/\bid="([^"]+)"/g, (_, x) => `id="${k}${x}"`).replace(/url\(#([^)]+)\)/g, (_, x) => `url(#${k}${x})`)
  verifie(svg, id)
  fs.mkdirSync(path.join(ROOT, 'src/assets/fetes'), { recursive: true })
  fs.writeFileSync(path.join(ROOT, 'src/assets/fetes', `zh-${id}.svg`), alleger(svg).trim() + '\n')
}
}
main()
