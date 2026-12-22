// npm run check:retro -- export|compare <pack.json> [dossier] : prépare l'aller-retour de traduction d'un pack non roumain.
//   export  : écrit <dossier>/a-traduire.json (textes appris SEULS, sans leur traduction) pour un traducteur « à l'aveugle » ;
//   compare : lit <dossier>/retraduit.json (id → traduction à l'aveugle) et écrit <dossier>/a-comparer.json
//             (traduction du pack et retraduction côte à côte) pour un second relecteur qui juge les écarts de sens.
// Le traducteur ne doit JAMAIS voir la traduction du pack. Les écarts de sens sont des doutes à examiner, pas des erreurs prouvées.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Pack } from '../src/engine/content-types.ts'

const [mode, file, dir = '/tmp/retro'] = process.argv.slice(2)
if (!['export', 'compare'].includes(mode) || !file) { console.error('usage : tsx scripts/retro-traduction.ts export|compare <pack.json> [dossier]'); process.exit(1) }
const pack = JSON.parse(readFileSync(file, 'utf8')) as Pack
mkdirSync(dir, { recursive: true })

interface Row { id: string; text: string; fr: string }
const rows: Row[] = []
for (const item of pack.items) {
  if (item.type === 'vocab' || item.type === 'phrase') {
    rows.push({ id: item.id, text: item.text, fr: item.fr })
    if (item.type === 'vocab') item.examples.forEach((e, i) => rows.push({ id: `${item.id}#ex${i + 1}`, text: e.text, fr: e.fr }))
  }
}

if (mode === 'export') {
  writeFileSync(join(dir, 'a-traduire.json'), JSON.stringify(rows.map(({ id, text }) => ({ id, text })), null, 1))
  console.log(`${rows.length} texte(s) à traduire à l'aveugle → ${dir}/a-traduire.json`)
} else {
  const back = JSON.parse(readFileSync(join(dir, 'retraduit.json'), 'utf8')) as Record<string, string>
  const out = rows.map((r) => ({ id: r.id, text: r.text, traductionDuPack: r.fr, retraduction: back[r.id] ?? null }))
  writeFileSync(join(dir, 'a-comparer.json'), JSON.stringify(out, null, 1))
  console.log(`${out.length} paire(s) à comparer, ${out.filter((o) => !o.retraduction).length} sans retraduction → ${dir}/a-comparer.json`)
}
