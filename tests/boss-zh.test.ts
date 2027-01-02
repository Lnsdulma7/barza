import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { gramBossesZh } from '../src/engine/boss-zh'
import { QUETE_ZH, VOYAGE_ZH } from '../src/db/world-all'
import { themeOfLesson } from '../src/engine/grammar'

const lessons = new Map<string, number>()
for (const f of readdirSync('content/packs').filter((n) => n.startsWith('zh.core.'))) {
  for (const it of JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).items as { type: string; id: string; exercises?: string[] }[]) {
    if (it.type === 'lesson') lessons.set(it.id, it.exercises?.length ?? 0)
  }
}

const ZH_GRAM_BOSSES = gramBossesZh(QUETE_ZH, VOYAGE_ZH)

describe('boss de grammaire chinois', () => {
  it('8 boss, un par ville', () => {
    expect(ZH_GRAM_BOSSES).toHaveLength(8)
    expect(new Set(ZH_GRAM_BOSSES.map((b) => b.stage)).size).toBe(8)
  })
  it('leçons existantes et assez d’exercices pour un combat', () => {
    for (const b of ZH_GRAM_BOSSES) {
      const n = b.lessons.reduce((t, id) => (lessons.has(id) ? t + lessons.get(id)! : (expect.fail(`${b.id} : leçon inconnue ${id}`), t)), 0)
      expect(n, b.id).toBeGreaterThanOrEqual(10)
      expect(themeOfLesson(b.lessons[0])).toMatch(/^zh/)
      expect(b.intro.ro && b.intro.fr && b.win.ro && b.win.fr).toBeTruthy()
    }
  })
  it('les boss couvrent les quatre thèmes de grammaire chinois', () => {
    expect(new Set(ZH_GRAM_BOSSES.map((b) => themeOfLesson(b.lessons[0])))).toEqual(new Set(['zhbase', 'zhformes', 'zhliens', 'zhregistres']))
  })
})
