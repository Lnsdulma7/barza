import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import type { Pack } from '../src/engine/content-types'
import { bossPrompts, verbsOf } from '../src/engine/conj'
import { CONJ_BOSS_TEMPS } from '../src/engine/conj-boss'
import { seededRng } from '../src/engine/quiz'
import quete from '../content/quete/quete.json'

const verbs = verbsOf([JSON.parse(readFileSync('content/packs/core.b1.conjugaisons-1.json', 'utf8')) as Pack])

describe('boss d’Apprendre par temps', () => {
  it('chaque boss a 20 formes distinctes sur son temps', () => {
    for (const b of CONJ_BOSS_TEMPS) {
      const ps = bossPrompts(verbs, seededRng(7), { tenses: b.tenses, keep: b.keep })
      expect(ps.length, b.id).toBe(20)
      expect(ps.every((p) => b.tenses.includes(p.tense)), b.id).toBe(true)
      expect(new Set(ps.map((p) => `${p.verbId}|${p.tense}|${p.person}`)).size, b.id).toBe(20)
    }
  })
  it('les boss existent dans la quête, dans leur ville', () => {
    for (const b of CONJ_BOSS_TEMPS) {
      const c = quete.cities.find((x) => x.apprendreBoss.id === b.id)
      expect(c?.stage, b.id).toBe(b.stage)
    }
  })
  it('Capra ne garde que les verbes en -ez / -esc', () => {
    const capra = CONJ_BOSS_TEMPS.find((b) => b.id === 'capra')!
    const vs = verbs.filter(capra.keep)
    expect(vs.length).toBeGreaterThanOrEqual(3)
    expect(vs.every((v) => /(ez|esc)$/.test(v.forms.prezent![0]))).toBe(true)
  })
})
