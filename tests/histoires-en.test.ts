import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { checkStories, wordCount } from '../src/engine/histoires'
import { storiesOfLang } from '../src/db/histoires-data'

const ids = new Set<string>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('en.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { id: string }[]) ids.add(it.id)
}

describe('histoires anglaises', async () => {
  const stories = await storiesOfLang('en')
  it('10 histoires valides (mots, renvois, questions, preuves)', () => {
    expect(stories).toHaveLength(10)
    expect(checkStories({ version: '1.0.0', stories } as never, ids)).toEqual([])
  })
  it('textes courts et un renvoi de pack par mot connu', () => {
    for (const s of stories) {
      expect(wordCount(s)).toBeGreaterThanOrEqual(50)
      expect(Object.values(s.words).some((w) => w.ref)).toBe(true)
    }
  })
  it('le roumain garde ses 8 histoires, les autres langues n’en ont pas', async () => {
    expect(await storiesOfLang('ro')).toHaveLength(8)
    expect(await storiesOfLang('fr')).toHaveLength(0)
  })
})
