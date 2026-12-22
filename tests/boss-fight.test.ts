import { describe, expect, it } from 'vitest'
import { BOSS_LIFE, BOSS_SHIELDS, BOSS_TOTAL, bossEnd, bossRemaining, hitBoss, isVulnerable, startFight, type BossFight } from '../src/engine/boss-fight'
import type { Verdict } from '../src/engine/quiz'

/** Joue une suite de réponses ; `hearts` = cœurs au départ, une erreur non protégée en retire un. */
function play(answers: Verdict[], hearts = 5, total = 20): { fight: BossFight; end: ReturnType<typeof bossEnd> } {
  let fight = startFight()
  for (const v of answers) {
    const lost = v === 'faux'
    if (lost) hearts -= 1
    fight = hitBoss(fight, v, { heartsLeft: lost ? hearts : undefined }).fight
    const end = bossEnd(fight, total)
    if (end) return { fight, end }
  }
  return { fight, end: bossEnd(fight, total) }
}

describe('combat de boss : écus et vies', () => {
  it('le boss a 10 vies, dont 3 écus', () => {
    const f = startFight()
    expect(BOSS_TOTAL).toBe(10)
    expect(f).toMatchObject({ shields: BOSS_SHIELDS, life: BOSS_LIFE, errors: 0, asked: 0, down: false })
    expect(bossRemaining(f)).toBe(10)
    expect(isVulnerable(f)).toBe(false)
  })

  it('une réponse juste brise un écu', () => {
    const r = hitBoss(startFight(), 'juste')
    expect(r.hit).toBe('ecu-brise')
    expect(r.fight).toMatchObject({ shields: 2, life: 7 })
  })

  it('« presque juste » fait vibrer l’écu sans le briser', () => {
    const r = hitBoss(startFight(), 'presque')
    expect(r.hit).toBe('ecu-vibre')
    expect(r.fight).toMatchObject({ shields: 3, life: 7, asked: 1 })
  })

  it('écus tombés : le boss est vulnérable, juste et presque juste lui retirent une vie', () => {
    let f = startFight()
    for (let i = 0; i < 3; i++) f = hitBoss(f, 'juste').fight
    expect(isVulnerable(f)).toBe(true)
    const a = hitBoss(f, 'presque')
    expect(a.hit).toBe('vie')
    expect(a.fight.life).toBe(6)
    const b = hitBoss(a.fight, 'juste')
    expect(b.hit).toBe('vie')
    expect(b.fight.life).toBe(5)
  })

  it('une erreur ne touche pas le boss ; protégée par un objet, elle n’est pas comptée', () => {
    const lost = hitBoss(startFight(), 'faux', { heartsLeft: 3 })
    expect(lost.hit).toBe('rien')
    expect(lost.fight).toMatchObject({ shields: 3, life: 7, errors: 1, down: false })
    const saved = hitBoss(startFight(), 'faux', { saved: true })
    expect(saved.fight).toMatchObject({ errors: 0, down: false })
  })

  it('gagné quand le boss tombe : 3 justes puis 7 réponses justes ou presque', () => {
    const { end, fight } = play([...Array(3).fill('juste'), ...Array(7).fill('presque')] as Verdict[])
    expect(end).toBe('gagne')
    expect(fight.asked).toBe(10)
  })

  it('perdu quand le dernier cœur tombe, même si le boss est presque vaincu', () => {
    const answers: Verdict[] = ['juste', 'juste', 'juste', 'juste', 'juste', 'juste', 'juste', 'juste', 'faux', 'faux', 'faux', 'faux', 'faux']
    const { end, fight } = play(answers, 5)
    expect(end).toBe('perdu')
    expect(fight.down).toBe(true)
    expect(fight.life).toBeGreaterThan(0)
  })

  it('« presque » seul ne vide jamais les écus : le combat s’arrête à la dernière question', () => {
    const { end } = play(Array(5).fill('presque') as Verdict[], 5, 5)
    expect(end).toBe('perdu')
  })

  it('la vie du boss ne descend pas sous zéro', () => {
    let f = startFight()
    for (let i = 0; i < 15; i++) f = hitBoss(f, 'juste').fight
    expect(f).toMatchObject({ shields: 0, life: 0 })
  })
})
