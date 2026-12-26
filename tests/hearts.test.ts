import { describe, expect, it } from 'vitest'
import { add, initial, lose, minigameAvailable, minigameWin, nextRegenAt, recoveryAttempt, recoveryPassed, regen, triesLeft } from '../src/engine/hearts'

const REGEN_MS = 4 * 60 * 60 * 1000

const H = REGEN_MS
describe('cœurs', () => {
  it('part de 5 et perd un cœur par erreur, sans descendre sous 0', () => {
    let s = initial(0)
    for (let i = 0; i < 7; i++) s = lose(s, 1000)
    expect(s.count).toBe(0)
  })
  it('le bouclier empêche la perte', () => {
    expect(lose(initial(0), 10, true).count).toBe(5)
  })
  it('recharge +1 toutes les 4 h à partir de la première perte, jusqu’à 5', () => {
    let s = lose(initial(0), 1000) // 4, compte à rebours depuis 1000
    s = lose(s, 2000) // 3
    expect(regen(s, 1000 + H - 1).count).toBe(3)
    expect(regen(s, 1000 + H).count).toBe(4)
    expect(nextRegenAt(regen(s, 1000 + H), 1000 + H)).toBe(1000 + 2 * H)
    expect(regen(s, 1000 + 10 * H).count).toBe(5)
    expect(nextRegenAt(regen(s, 1000 + 10 * H), 1000 + 10 * H)).toBeUndefined()
  })
  it('la recharge ne dépasse jamais 5, mais les gains si (jusqu’à 10)', () => {
    let s = add(initial(0), 3, 0)
    expect(s.count).toBe(8)
    expect(regen(s, 100 * H).count).toBe(8)
    s = add(s, 9, 0)
    expect(s.count).toBe(10)
  })
  it('au-dessus de 5, une perte ne lance pas de compte à rebours', () => {
    const s = lose(add(initial(0), 2, 0), 50) // 7 → 6
    expect(s.count).toBe(6)
    expect(nextRegenAt(s, 50)).toBeUndefined()
  })
  it('quiz de récupération : 1 faute permise, +2, UN essai par jour', () => {
    expect(recoveryPassed(0)).toBe(true)
    expect(recoveryPassed(1)).toBe(true)
    expect(recoveryPassed(2)).toBe(false)
    let s = { ...initial(0), count: 0, anchor: 0 }
    const failed = recoveryAttempt(s, '2026-12-10', false, 10)
    expect(failed.count).toBe(0)
    expect(triesLeft(failed, '2026-12-10')).toBe(0)
    expect(recoveryAttempt(failed, '2026-12-10', true, 15)).toBe(failed)
    s = recoveryAttempt(s, '2026-12-10', true, 20)
    expect(s.count).toBe(2)
    expect(triesLeft(s, '2026-12-10')).toBe(0)
    expect(recoveryAttempt(s, '2026-12-10', true, 30)).toBe(s)
    expect(triesLeft(s, '2026-12-11')).toBe(1)
  })
  it('jeu du jour : +2 une fois par jour, même au-delà de 5', () => {
    let s = minigameWin(initial(0), 'J1', 0)
    expect(s.count).toBe(7)
    expect(minigameAvailable(s, 'J1')).toBe(false)
    expect(minigameWin(s, 'J1', 0).count).toBe(7)
    s = minigameWin(s, 'J2', 0)
    expect(s.count).toBe(9)
  })
})

import { heartsRefund } from '../src/engine/hearts'
describe('cœurs rendus à 75 % (v0.16.3, VALIDÉ le 2026-12-12)', () => {
  it('5 sur 6 : le cœur perdu revient', () => expect(heartsRefund(5, 6, 1)).toBe(1))
  it('pile 75 % : le cœur revient', () => expect(heartsRefund(3, 4, 1)).toBe(1))
  it('plusieurs cœurs perdus : 1 seul revient au plus', () => expect(heartsRefund(9, 10, 3)).toBe(1))
  it('sous 75 % : rien ne revient', () => expect(heartsRefund(7, 10, 3)).toBe(0))
  it('boss, aucun cœur perdu ou exercice vide : rien', () => {
    expect(heartsRefund(9, 10, 1, true)).toBe(0)
    expect(heartsRefund(10, 10, 0)).toBe(0)
    expect(heartsRefund(0, 0, 2)).toBe(0)
  })
})
