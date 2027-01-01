import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { checkStories, sentences, wordCount } from '../src/engine/histoires'
import { storiesOfLang } from '../src/db/histoires-data'

const ids = new Set<string>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('ja.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { id: string }[]) ids.add(it.id)
}

describe('histoires japonaises', async () => {
  const stories = await storiesOfLang('ja')
  it('histoires valides (mots, renvois, questions, preuves)', () => {
    expect(stories).toHaveLength(14)
    expect(checkStories({ version: '1.0.0', stories } as never, ids)).toEqual([])
  })
  it('textes courts et un renvoi de pack par mot connu', () => {
    for (const s of stories) {
      expect(wordCount(s)).toBeGreaterThanOrEqual(50)
      expect(Object.values(s.words).some((w) => w.ref)).toBe(true)
    }
  })
  it('phrases japonaises : 。！？ coupent, sauf à la fin d’une citation', () => {
    expect(sentences('朝です。[山]へ行きます！')).toEqual(['朝です。', '山へ行きます！'])
    expect(sentences('「熱い！」と叫んで、逃げました。')).toEqual(['「熱い！」と叫んで、逃げました。'])
  })
})
