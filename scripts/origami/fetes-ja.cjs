// Écrit les 12 icônes de fête japonaises (src/assets/fetes/ja-*.svg) : `node scripts/origami/fetes-ja.cjs`.
// À part de gen.mjs : les facettes dépendent de l'ordre de génération, et ces dessins sont validés tels quels.
const fs = require('fs')
const vm = require('vm')
const crypto = require('crypto')
const path = require('path')

const HERE = __dirname
const SORTIE = path.join(HERE, '..', '..', 'src', 'assets', 'fetes')
const FILES = ['lib', 'persos', 'persos2', 'troupe', 'troupe2', 'espagne']
const ctx = vm.createContext({ console, Math })
for (const f of FILES) vm.runInContext(fs.readFileSync(path.join(HERE, 'src', f + '.js'), 'utf8'), ctx, { filename: f })
// Signature furoshiki du monde japonais (FU, MOTIF, fBande, fNoeud, trait), puis les icônes.
vm.runInContext(fs.readFileSync(path.join(HERE, 'src', 'sig-ja.js'), 'utf8'), ctx, { filename: 'sig-ja' })
vm.runInContext(fs.readFileSync(path.join(HERE, 'src', 'fetes-ja.js'), 'utf8'), ctx, { filename: 'fetes-ja' })
for (const id of vm.runInContext('Object.keys(FETE_ICON_JA)', ctx)) {
  const k = 'j' + crypto.createHash('md5').update('ja-' + id).digest('hex').slice(0, 5) + '_'
  const svg = vm.runInContext(`jaIcone(${JSON.stringify(id)})`, ctx)
    .replace(/\bid="([^"]+)"/g, (_, x) => `id="${k}${x}"`)
    .replace(/url\(#([^)]+)\)/g, (_, x) => `url(#${k}${x})`)
  if (/NaN|undefined|\sSH[\s>]|BL1/.test(svg)) throw Error('icône invalide : ' + id)
  fs.writeFileSync(path.join(SORTIE, `ja-${id}.svg`), svg.trim() + '\n')
}
