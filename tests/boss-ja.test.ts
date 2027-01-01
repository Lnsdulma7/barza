import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { gramBossesJa } from '../src/engine/boss-ja'
import { QUETE_JA, VOYAGE_JA } from '../src/db/world-all'
import { themeOfLesson } from '../src/engine/grammar'

const lessons = new Map<string, number>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('ja.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { type: string; id: string; exercises?: string[] }[]) {
    if (it.type === 'lesson') lessons.set(it.id, it.exercises?.length ?? 0)
  }
}

const JA_GRAM_BOSSES = gramBossesJa(QUETE_JA, VOYAGE_JA)

describe('boss de grammaire japonais', () => {
  it('8 boss, un par ville', () => {
    expect(JA_GRAM_BOSSES).toHaveLength(8)
    expect(new Set(JA_GRAM_BOSSES.map((b) => b.stage)).size).toBe(8)
  })
  it('leçons existantes et assez d’exercices pour un combat', () => {
    for (const b of JA_GRAM_BOSSES) {
      const n = b.lessons.reduce((t, id) => (lessons.has(id) ? t + lessons.get(id)! : (expect.fail(`${b.id} : leçon inconnue ${id}`), t)), 0)
      expect(n, b.id).toBeGreaterThanOrEqual(10)
      expect(themeOfLesson(b.lessons[0])).toMatch(/^ja/)
      expect(b.intro.ro && b.intro.fr && b.win.ro && b.win.fr).toBeTruthy()
    }
  })
})
