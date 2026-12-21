// Convertit les fichiers de référence (CECR, glossaire, fiches de temps, voyage, quête, scènes) au format 2.
// Idempotent. Usage : npx tsx scripts/convert-ref-v2.ts
import { readFileSync, writeFileSync } from 'node:fs'
import { convertCalendrier, convertCecr, convertFiches, convertGlossary, convertHistoires, convertMarches, convertPlacement, convertQuete, convertScenes, convertVoyage } from '../src/engine/content-convert-ref.ts'

export const REF_FILES: [string, (f: any) => any][] = [
  ['content/cecr/objectifs-cecr.json', convertCecr],
  ['content/glossaire/glossaire.json', convertGlossary],
  ['content/conjugaisons/fiches-temps.json', convertFiches],
  ['content/voyage/voyage.json', convertVoyage],
  ['content/quete/quete.json', convertQuete],
  ['content/histoires/histoires-b1-1.json', convertHistoires],
  ['content/marches/marches-1.json', convertMarches],
  ['content/placement/test-positionnement.json', convertPlacement],
  ['content/fetes/calendrier.json', convertCalendrier],
  ...[1, 2, 3, 4].map((n): [string, (f: any) => any] => [`content/scenes/scenes-${n}.json`, convertScenes]),
]

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const [f, convert] of REF_FILES) {
    const before = JSON.parse(readFileSync(f, 'utf8'))
    const after = convert(before)
    if (after !== before) writeFileSync(f, JSON.stringify(after, null, 2) + '\n')
    console.log(`${after === before ? '=' : '→'} ${f}`)
  }
}
