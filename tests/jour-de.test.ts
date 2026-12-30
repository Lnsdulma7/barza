import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { checkScenes } from '../src/engine/jour'
import { scenesOfLang } from '../src/db/jour-data'

const items = new Map<string, { id: string }>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('de.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { id: string }[]) items.set(it.id, it)
}

describe('scènes allemandes de la session du jour', async () => {
  const scenes = await scenesOfLang('de')
  it('passent les contrôles des scènes (éléments existants, crochets, couverture)', () => {
    expect(scenes.length).toBeGreaterThanOrEqual(42)
    expect(checkScenes({ version: '1.0.0', pack: 'core.de.a1', scenes } as never, items)).toEqual([])
  })
})
