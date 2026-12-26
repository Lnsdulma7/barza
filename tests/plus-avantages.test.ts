// Ce que la formule Plus ouvre pour de vrai (engine/offre.ts) : voix haute, examens, IA simulée, cœurs. Et le retour à Gratuit.
import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it } from 'vitest'
import { BarzaDB, DEFAULT_PROFILE } from '../src/db/db'
import { coeursDeLaFormule } from '../src/db/hearts-data'
import { loadConvPrefs } from '../src/db/conversation-data'
import { definirFormule, examensPlusOuverts, oralOuvert } from '../src/engine/offre'
import { add, changerRegles, initial, lose, nextRegenAt, regen, regles, REGLES_GRATUIT, REGLES_PLUS } from '../src/engine/hearts'
import { planMinutes } from '../src/engine/minutes'
import { capacites } from '../src/engine/parcours'

const H = 60 * 60 * 1000
afterEach(() => definirFormule(undefined))

describe('avantages de Plus', () => {
  it.each(['annuel', 'mensuel', 'famille'] as const)('la formule %s ouvre tout, le retour à Gratuit referme tout', async (f) => {
    const base = new BarzaDB(`plus-${f}`)
    const etat = async () => [oralOuvert(), examensPlusOuverts(), (await loadConvPrefs(base)).sim, planMinutes(15).parlerLines > 0, capacites([]).includes('oral'), regles().base]
    expect(await etat()).toEqual([false, false, false, false, false, 5])
    definirFormule(f)
    expect(await etat()).toEqual([true, true, true, true, true, 10])
    definirFormule(undefined)
    expect(await etat()).toEqual([false, false, false, false, false, 5])
  })
})

describe('cœurs avec Plus', () => {
  it('10 cœurs, un regagné toutes les 2 h, 15 au plus', () => {
    definirFormule('annuel')
    const s = lose(lose(initial(0), 0), 0)
    expect(s.count).toBe(8)
    expect(nextRegenAt(s, 0)).toBe(2 * H)
    expect(regen(s, 2 * H).count).toBe(9)
    expect(regen(s, 9 * H).count).toBe(10)
    expect(add(add(s, 5, 0), 5, 0).count).toBe(15)
  })

  it('remplit en entrant dans Plus, sans retirer un surplus', () => {
    expect(changerRegles({ count: 2, anchor: 0 }, REGLES_GRATUIT, REGLES_PLUS, H)).toMatchObject({ count: 10, anchor: H })
    expect(changerRegles({ count: 10, anchor: 0 }, REGLES_PLUS, REGLES_PLUS, H).count).toBe(10)
  })

  it('garde les cœurs en revenant à Gratuit, et n’en retire pas quand on en gagne', () => {
    const s = changerRegles({ count: 13, anchor: 0 }, REGLES_PLUS, REGLES_GRATUIT, H)
    expect(s.count).toBe(13)
    expect(add(s, 2, H).count).toBe(13)
    expect(lose(s, H).count).toBe(12)
    // La recharge déjà écoulée est comptée aux règles de Plus.
    expect(changerRegles({ count: 1, anchor: 0 }, REGLES_PLUS, REGLES_GRATUIT, 4 * H).count).toBe(3)
  })

  it('écrit les cœurs dans le profil, et ne crée rien sans profil', async () => {
    const base = new BarzaDB('plus-coeurs')
    await coeursDeLaFormule(REGLES_GRATUIT, REGLES_PLUS, H, base)
    expect(await base.profile.get('me')).toBeUndefined()
    await base.profile.put({ ...DEFAULT_PROFILE, id: 'me', hearts: { count: 1, anchor: 0, minigameDay: '2026-12-26' } })
    await coeursDeLaFormule(REGLES_GRATUIT, REGLES_PLUS, H, base)
    expect((await base.profile.get('me'))?.hearts).toEqual({ count: 10, anchor: H, minigameDay: '2026-12-26' })
  })
})
