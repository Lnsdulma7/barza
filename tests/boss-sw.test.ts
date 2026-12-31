import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { gramBossesSw } from '../src/engine/boss-sw'
import { QUETE_SW, VOYAGE_SW } from '../src/db/world-all'
import { themeOfLesson } from '../src/engine/grammar'

const lessons = new Map<string, number>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('sw.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { type: string; id: string; exercises?: string[] }[]) {
    if (it.type === 'lesson') lessons.set(it.id, it.exercises?.length ?? 0)
  }
}

const SW_GRAM_BOSSES = gramBossesSw(QUETE_SW, VOYAGE_SW)

describe('boss de grammaire swahili', () => {
  it('8 boss, un par ville', () => {
    expect(SW_GRAM_BOSSES).toHaveLength(8)
    expect(new Set(SW_GRAM_BOSSES.map((b) => b.stage)).size).toBe(8)
  })
  it('leçons existantes et assez d’exercices pour un combat', () => {
    for (const b of SW_GRAM_BOSSES) {
      const n = b.lessons.reduce((t, id) => (lessons.has(id) ? t + lessons.get(id)! : (expect.fail(`${b.id} : leçon inconnue ${id}`), t)), 0)
      expect(n, b.id).toBeGreaterThanOrEqual(10)
      expect(themeOfLesson(b.lessons[0])).toMatch(/^sw/)
      expect(b.intro.ro && b.intro.fr && b.win.ro && b.win.fr).toBeTruthy()
    }
  })
})
