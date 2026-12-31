// Écrit les 12 icônes de fête grecques (src/assets/fetes/el-*.svg) : `node scripts/origami/fetes-el.cjs`.
// À part de gen.mjs : les facettes dépendent de l'ordre de génération, et ces dessins sont validés tels quels.
const fs = require('fs')
const vm = require('vm')
const crypto = require('crypto')
const path = require('path')

const HERE = __dirname
const SORTIE = path.join(HERE, '..', '..', 'src', 'assets', 'fetes')
const FILES = ['lib', 'scene', 'scene2', 'scene3', 'persos', 'persos2', 'troupe', 'troupe2', 'britannique', 'fetes-en', 'espagne', 'fetes-es', 'fetes-ru', 'fetes-el']
const ctx = vm.createContext({ console, Math })
for (const f of FILES) vm.runInContext(fs.readFileSync(path.join(HERE, 'src', f + '.js'), 'utf8'), ctx, { filename: f })
for (const id of vm.runInContext('Object.keys(FETE_ICON_EL)', ctx)) {
  const k = 'o' + crypto.createHash('md5').update('el-' + id).digest('hex').slice(0, 5) + '_'
  const svg = vm.runInContext(`elIcone(${JSON.stringify(id)})`, ctx)
    .replace(/\bid="([^"]+)"/g, (_, x) => `id="${k}${x}"`)
    .replace(/url\(#([^)]+)\)/g, (_, x) => `url(#${k}${x})`)
  if (/NaN|undefined|\sSH[\s>]|BL1/.test(svg)) throw Error('icône invalide : ' + id)
  fs.writeFileSync(path.join(SORTIE, `el-${id}.svg`), svg.trim() + '\n')
}
