import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { gramBossesKo } from '../src/engine/boss-ko'
import { QUETE_KO, VOYAGE_KO } from '../src/db/world-all'
import { themeOfLesson } from '../src/engine/grammar'

const lessons = new Map<string, number>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('ko.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { type: string; id: string; exercises?: string[] }[]) {
    if (it.type === 'lesson') lessons.set(it.id, it.exercises?.length ?? 0)
  }
}

const KO_GRAM_BOSSES = gramBossesKo(QUETE_KO, VOYAGE_KO)

describe('boss de grammaire coréen', () => {
  it('8 boss, un par ville', () => {
    expect(KO_GRAM_BOSSES).toHaveLength(8)
    expect(new Set(KO_GRAM_BOSSES.map((b) => b.stage)).size).toBe(8)
  })
  it('leçons existantes et assez d’exercices pour un combat', () => {
    for (const b of KO_GRAM_BOSSES) {
      const n = b.lessons.reduce((t, id) => (lessons.has(id) ? t + lessons.get(id)! : (expect.fail(`${b.id} : leçon inconnue ${id}`), t)), 0)
      expect(n, b.id).toBeGreaterThanOrEqual(10)
      expect(themeOfLesson(b.lessons[0])).toMatch(/^ko/)
      expect(b.intro.ro && b.intro.fr && b.win.ro && b.win.fr).toBeTruthy()
    }
  })
})
