import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { checkScenes } from '../src/engine/jour'
import { checkMondeKo } from '../scripts/content-check'
import { scenesOfLang } from '../src/db/jour-data'

const items = new Map<string, { id: string }>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('ko.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { id: string }[]) items.set(it.id, it)
}

describe('scènes coréenes de la session du jour', async () => {
  const scenes = await scenesOfLang('ko')
  it('passent les contrôles des scènes (éléments existants, crochets, couverture)', () => {
    expect(scenes.length).toBeGreaterThanOrEqual(47)
    expect(checkScenes({ version: '1.0.0', pack: 'core.ko.a1', scenes } as never, items)).toEqual([])
  })
  it('seuls les alliés parlent, sans « leo »', () => {
    for (const s of scenes) for (const l of s.lines) expect(l.who).not.toBe('leo')
  })
  it('le monde coréen est en hangeul seul, sans ruby', () => {
    for (const genre of ['scenes', 'histoires']) for (const n of [1, 2, 3, 4]) expect(checkMondeKo(JSON.parse(readFileSync(`content/${genre}/${genre}-ko-${n}.json`, 'utf8')), `${genre}-${n}`)).toEqual([])
    expect(checkMondeKo({ lines: [{ text: '[abc]へ' }] }, 'x')).toHaveLength(1)
  })
})
