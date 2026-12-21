// Convertit un pack de contenu du format 1 au format 2 (Storklang v1). Idempotent : un pack déjà au
// format 2 est rendu tel quel. Les textes sont recopiés SANS modification ; seule leur place change
// (voir content/schema/pack-2.schema.json). Usage : npx tsx scripts/convert-content-v2.ts [fichier…]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { convertPack } from '../src/engine/content-convert.ts'

/** Fichiers au format « pack » : content/packs, packs de fêtes et jeu d'exemple. */
export function packFiles(): string[] {
  const ls = (d: string, re: RegExp) => readdirSync(d).filter((f) => re.test(f)).map((f) => join(d, f))
  return [...ls('content/packs', /\.json$/), ...ls('content/fetes', /^fete\..+\.json$/), 'content/demo/demo.json']
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const f of process.argv.length > 2 ? process.argv.slice(2) : packFiles()) {
    const before = JSON.parse(readFileSync(f, 'utf8'))
    const after = convertPack(before)
    if (after !== before) writeFileSync(f, JSON.stringify(after, null, 2) + '\n')
    console.log(`${after === before ? '=' : '→'} ${f}`)
  }
}

export { convertPack }
