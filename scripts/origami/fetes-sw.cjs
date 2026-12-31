// Écrit les 12 icônes de fête swahilies (src/assets/fetes/sw-*.svg) : `node scripts/origami/fetes-sw.cjs`.
// À part de gen.mjs : les facettes dépendent de l'ordre de génération, et ces dessins sont validés tels quels.
const fs = require('fs')
const vm = require('vm')
const crypto = require('crypto')
const path = require('path')

const HERE = __dirname
const SORTIE = path.join(HERE, '..', '..', 'src', 'assets', 'fetes')
const FILES = ['lib', 'scene', 'scene2', 'scene3', 'persos', 'persos2', 'troupe', 'troupe2', 'britannique', 'fetes-en', 'espagne', 'fetes-es', 'fetes-ru']
const ctx = vm.createContext({ console, Math })
for (const f of FILES) vm.runInContext(fs.readFileSync(path.join(HERE, 'src', f + '.js'), 'utf8'), ctx, { filename: f })
// Signature kanga du monde swahili (KG, kangaQ, kangaB, rosace, korosho), puis les icônes.
const sig = fs.readFileSync(path.join(HERE, 'src', 'sig-sw.js'), 'utf8')
vm.runInContext(`const { KG, kangaQ, kangaB, swRosace, korosho } = (() => {${sig}\nreturn { KG, kangaQ, kangaB, swRosace: rosace, korosho } })();`, ctx, { filename: 'sig-sw' })
vm.runInContext(fs.readFileSync(path.join(HERE, 'src', 'fetes-sw.js'), 'utf8'), ctx, { filename: 'fetes-sw' })
for (const id of vm.runInContext('Object.keys(FETE_ICON_SW)', ctx)) {
  const k = 'o' + crypto.createHash('md5').update('sw-' + id).digest('hex').slice(0, 5) + '_'
  const svg = vm.runInContext(`swIcone(${JSON.stringify(id)})`, ctx)
    .replace(/\bid="([^"]+)"/g, (_, x) => `id="${k}${x}"`)
    .replace(/url\(#([^)]+)\)/g, (_, x) => `url(#${k}${x})`)
  if (/NaN|undefined|\sSH[\s>]|BL1/.test(svg)) throw Error('icône invalide : ' + id)
  fs.writeFileSync(path.join(SORTIE, `sw-${id}.svg`), svg.trim() + '\n')
}
