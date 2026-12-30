import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { UK_GRAM_BOSSES } from '../src/engine/boss-uk'
import { GRAM_BOSS_BY_ID } from '../src/engine/boss'
import { themeOfLesson } from '../src/engine/grammar'

const lessons = new Map<string, number>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('uk.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { type: string; id: string; exercises?: string[] }[]) {
    if (it.type === 'lesson') lessons.set(it.id, it.exercises?.length ?? 0)
  }
}

describe('boss de grammaire ukrainien', () => {
  it('8 boss, un par ville, enregistrés pour la route', () => {
    expect(UK_GRAM_BOSSES).toHaveLength(8)
    expect(new Set(UK_GRAM_BOSSES.map((b) => b.stage)).size).toBe(8)
    for (const b of UK_GRAM_BOSSES) expect(GRAM_BOSS_BY_ID.get(b.id)).toBe(b)
  })
  it('leçons existantes et assez d’exercices pour un combat', () => {
    for (const b of UK_GRAM_BOSSES) {
      const n = b.lessons.reduce((t, id) => (lessons.has(id) ? t + lessons.get(id)! : (expect.fail(`${b.id} : leçon inconnue ${id}`), t)), 0)
      expect(n, b.id).toBeGreaterThanOrEqual(10)
      expect(themeOfLesson(b.lessons[0])).toMatch(/^uk/)
      expect(b.intro.ro && b.intro.fr && b.win.ro && b.win.fr).toBeTruthy()
    }
  })
})
