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
