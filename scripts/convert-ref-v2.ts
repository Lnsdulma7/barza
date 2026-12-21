// Convertit les fichiers de référence (CECR, glossaire, fiches de temps) au format 2.
// Idempotent. Usage : npx tsx scripts/convert-ref-v2.ts
import { readFileSync, writeFileSync } from 'node:fs'
import { convertCecr, convertFiches, convertGlossary } from '../src/engine/content-convert-ref.ts'

export const REF_FILES: [string, (f: any) => any][] = [
  ['content/cecr/objectifs-cecr.json', convertCecr],
  ['content/glossaire/glossaire.json', convertGlossary],
  ['content/conjugaisons/fiches-temps.json', convertFiches],
]

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const [f, convert] of REF_FILES) {
    const before = JSON.parse(readFileSync(f, 'utf8'))
    const after = convert(before)
    if (after !== before) writeFileSync(f, JSON.stringify(after, null, 2) + '\n')
    console.log(`${after === before ? '=' : '→'} ${f}`)
  }
}
