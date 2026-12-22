// Écrit sur la sortie standard les phrases des packs : `pack<TAB>item<TAB>chemin<TAB>langue<TAB>texte` (entrée de tools/grammar).
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { grammarSegments } from './content-quality.ts'
import type { Pack } from '../src/engine/content-types.ts'

const files = [
  ...readdirSync('content/packs').filter((f) => f.endsWith('.json')).map((f) => join('content/packs', f)),
  ...readdirSync('content/fetes').filter((f) => /^fete\..+\.json$/.test(f)).map((f) => join('content/fetes', f)),
]
const packs = files.map((f) => JSON.parse(readFileSync(f, 'utf8')) as Pack)
for (const s of grammarSegments(packs)) console.log(`${s.id}\t${s.lang}\t${s.text.replace(/\t/g, ' ')}`)
