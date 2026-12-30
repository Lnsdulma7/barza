import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { checkScenes } from '../src/engine/jour'
import { scenesOfLang } from '../src/db/jour-data'

const items = new Map<string, { id: string }>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('uk.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { id: string }[]) items.set(it.id, it)
}

describe('scènes ukrainiennes de la session du jour', async () => {
  const scenes = await scenesOfLang('uk')
  it('passent les contrôles des scènes (éléments existants, crochets, couverture)', () => {
    expect(scenes.length).toBeGreaterThanOrEqual(47)
    expect(checkScenes({ version: '1.0.0', pack: 'core.uk.a1', scenes } as never, items)).toEqual([])
  })
})
