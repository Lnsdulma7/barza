// npm run check:content — valide tous les packs de content/packs/ et content/fetes/ (bloquant en CI).
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { checkPacks } from './content-check.ts'

const dir = 'content/packs'
// Packs des fêtes (v0.13) : même format, validés avec les autres (IDs uniques sur l'ensemble).
const FETES = 'content/fetes'
const files = [
  ...readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => join(dir, f)),
  ...readdirSync(FETES).filter((f) => /^fete\..+\.json$/.test(f)).map((f) => join(FETES, f)),
]
const packs = files.map((f) => JSON.parse(readFileSync(f, 'utf8')))
const previous: string[] = existsSync('content/published-ids.json')
  ? JSON.parse(readFileSync('content/published-ids.json', 'utf8'))
  : []

const problems = checkPacks(packs, previous)
if (problems.length) {
  for (const p of problems) console.error(`✗ [${p.pack}]${p.item ? ` ${p.item}` : ''} : ${p.message}`)
  console.error(`\n${problems.length} problème(s) dans ${files.length} pack(s).`)
  process.exit(1)
}
console.log(`✓ ${files.length} pack(s) valides, ${packs.reduce((n, p) => n + p.items.length, 0)} élément(s).`)

// Objectifs CECR « je peux… » (M2) : IDs stables, niveaux, critères sur des thèmes existants.
import { validateCanDo, type CanDoGoal } from '../src/engine/progress.ts'
import { themeSlugs } from '../src/engine/quiz.ts'
import { indexItems, type CardItem } from '../src/engine/packs.ts'
const goals: CanDoGoal[] = JSON.parse(readFileSync('content/cecr/objectifs-cecr.json', 'utf8')).goals
const goalErrs = validateCanDo(goals, new Set(themeSlugs(indexItems(packs).values() as Iterable<CardItem>)))
if (goalErrs.length) {
  for (const e of goalErrs) console.error(`✗ [objectifs CECR] ${e}`)
  process.exit(1)
}
console.log(`✓ ${goals.length} objectifs CECR valides.`)

// Voyage et alliés (v0.12) : seuils croissants, alliés connus, virgules roumaines, ponctuation.
import { validateVoyage, type VoyageFile } from '../src/engine/journey.ts'
const voyage: VoyageFile = JSON.parse(readFileSync('content/voyage/voyage.json', 'utf8'))
const voyageErrs = validateVoyage(voyage)
if (voyageErrs.length) {
  for (const e of voyageErrs) console.error(`✗ [voyage] ${e}`)
  process.exit(1)
}
console.log(`✓ voyage valide : ${voyage.stages.length} étapes, ${voyage.allies.length} alliés.`)

// Fêtes (v0.13) : calendrier cohérent avec les packs des fêtes.
import { validateCalendrier, type CalendrierFile } from '../src/engine/fetes.ts'
const calendrier: CalendrierFile = JSON.parse(readFileSync(join(FETES, 'calendrier.json'), 'utf8'))
const calErrs = validateCalendrier(calendrier, new Set(packs.map((p) => p.pack.id)))
if (calErrs.length) {
  for (const e of calErrs) console.error(`✗ [fêtes] ${e}`)
  process.exit(1)
}
console.log(`✓ calendrier des fêtes valide : ${calendrier.fetes.length} fête(s).`)
