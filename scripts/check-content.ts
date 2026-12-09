// npm run check:content — valide tous les packs de content/packs/ (bloquant en CI).
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { checkPacks } from './content-check.ts'

const dir = 'content/packs'
const files = readdirSync(dir).filter((f) => f.endsWith('.json'))
const packs = files.map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')))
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
