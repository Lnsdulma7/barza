import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { BarzaDB } from '../src/db/db'
import { grantChest, openChest, readInventory, syncChests } from '../src/db/objets-data'
import { celebrationsFor, semaineRecente, serieMessage } from '../src/engine/celebration'
import {
  addObjet, chestKeyJour, chestLook, coffreDuJour, EMPTY_INVENTORY, isRareLoot, JOUR_LEI, JOUR_RARE_CHANCE, lootOrder, OBJET_IDS, RARES, rollBossChest, rollChestFor,
  rollDailyChest, semainePos,
} from '../src/engine/objets'
import { computeStreak, streakMinXp } from '../src/engine/xp'
import { seededRng } from '../src/engine/quiz'
import { MOTIFS, VIBRATIONS } from '../src/engine/sfx-motifs'
import { loadXpContext } from '../src/db/xp-data'

describe('quand célébrer', () => {
  it('série : seulement à la séance qui franchit la moitié de l’objectif', () => {
    expect(celebrationsFor(150, 230, 400)).toEqual({ serie: true, objectif: false })
    expect(celebrationsFor(200, 280, 400).serie).toBe(false)
    expect(celebrationsFor(0, 190, 400).serie).toBe(false)
    expect(celebrationsFor(0, 100, 200).serie).toBe(true)
  })
  it('seuil de série : 100 / 200 / 300 / 450, et l’ancien seuil de 100 pour les jours passés', () => {
    expect([200, 400, 600, 900].map((g) => streakMinXp(g))).toEqual([100, 200, 300, 450])
    expect(streakMinXp(400, '2026-12-19')).toBe(100)
    expect(streakMinXp(400, '2026-12-20')).toBe(200)
    expect(streakMinXp(500)).toBe(250)
  })
  it('une série existante n’est pas cassée par le nouveau seuil (jours passés à 100 XP)', () => {
    const now = new Date(2026, 11, 21, 12)
    const days = new Map([['2026-12-18', 120], ['2026-12-19', 110], ['2026-12-20', 250]])
    const st = computeStreak(days, now, (k) => streakMinXp(400, k))
    expect(st.streak).toBe(3)
    expect(computeStreak(new Map([['2026-12-20', 150]]), now, (k) => streakMinXp(400, k)).streak).toBe(0)
  })
  it("objectif : seulement à la séance qui le franchit, avec la série dans la même séance si besoin", () => {
    expect(celebrationsFor(150, 230, 200)).toEqual({ serie: false, objectif: true })
    expect(celebrationsFor(20, 230, 200)).toEqual({ serie: true, objectif: true })
    expect(celebrationsFor(230, 260, 200).objectif).toBe(false)
    expect(celebrationsFor(0, 150, 200).objectif).toBe(false)
  })
})

describe('semaine de série et coffre du jour', () => {
  it('place dans la semaine : 1 à 7 puis on recommence', () => {
    expect([1, 2, 6, 7, 8, 9, 14, 15].map(semainePos)).toEqual([1, 2, 6, 7, 1, 2, 7, 1])
    expect(semainePos(0)).toBe(0)
  })
  it('jour 1 rien, jours 2 à 6 coffres 1 à 5, jour 7 grand coffre, jour 8 rien, jour 9 coffre 1', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9].map(coffreDuJour)).toEqual([
      { kind: 'aucun' }, { kind: 'petit', n: 1 }, { kind: 'petit', n: 2 }, { kind: 'petit', n: 3 }, { kind: 'petit', n: 4 }, { kind: 'petit', n: 5 },
      { kind: 'grand' }, { kind: 'aucun' }, { kind: 'petit', n: 1 },
    ])
    expect(coffreDuJour(0)).toEqual({ kind: 'aucun' })
  })
  it('rares : 5 / 5 / 10 / 25 % puis garanti au coffre 5', () => {
    expect([...JOUR_RARE_CHANCE]).toEqual([0.05, 0.05, 0.1, 0.25, 1])
    const rng = seededRng(11)
    for (let n = 1; n <= 5; n++) {
      let rare = 0
      for (let i = 0; i < 4000; i++) {
        const c = rollDailyChest(rng, n)
        if (RARES.includes(c.objet)) rare++
        expect(OBJET_IDS).toContain(c.objet)
        expect(JOUR_LEI).toContain(c.lei)
        expect(c.accessoire).toBeUndefined()
        expect(c.gel).toBeUndefined()
      }
      const want = JOUR_RARE_CHANCE[n - 1]
      expect(rare / 4000).toBeGreaterThan(want - 0.03)
      expect(rare / 4000).toBeLessThanOrEqual(Math.min(1, want + 0.03))
    }
  })
  it('les rares sortent surtout après plusieurs jours : le coffre 5 en donne toujours un', () => {
    const rng = seededRng(5)
    for (let i = 0; i < 300; i++) expect(RARES).toContain(rollDailyChest(rng, 5).objet)
  })
  it('coffre de boss : un rare garanti et un 2e objet', () => {
    const rng = seededRng(9)
    for (let i = 0; i < 300; i++) {
      const c = rollBossChest(rng, ['acc:chapeau'], true)
      expect(RARES).toContain(c.objet)
      expect(OBJET_IDS).toContain(c.extra)
    }
    expect(rollChestFor('boss:zmeu', undefined, seededRng(1), [], false).extra).toBeDefined()
    expect(rollChestFor('etape:orhei', undefined, seededRng(1), [], false).extra).toBeUndefined()
    expect(rollChestFor('jour:2026-12-16', 3, seededRng(1), ['acc:x'], true).accessoire).toBeUndefined()
  })
  it("l'aspect du coffre suit sa clé", () => {
    expect(chestLook('boss:zmeu')).toBe('boss')
    expect(chestLook('jour:2026-12-16')).toBe('jour')
    expect(chestLook('serie:2026-12-16')).toBe('serie')
    expect(chestLook('etape:orhei')).toBe('etape')
  })
  it('semaine récente : jours validés, gel et aujourd’hui', () => {
    const now = new Date(2026, 11, 16, 10)
    const xp = new Map<string, number>([['2026-12-10', 120], ['2026-12-11', 130], ['2026-12-13', 110], ['2026-12-14', 100], ['2026-12-15', 100], ['2026-12-16', 100]])
    const w = semaineRecente(now, xp, ['2026-12-12'])
    expect(w).toHaveLength(7)
    expect(w.map((d) => d.statut)).toEqual(['fait', 'fait', 'gel', 'fait', 'fait', 'fait', 'fait'])
    expect(w.map((d) => d.lettre).join('')).toBe('JVSDLMM')
    expect(w.filter((d) => d.aujourdhui)).toHaveLength(1)
    expect(w.at(-1)!.aujourdhui).toBe(true)
  })
  it('bulle en roumain accordée', () => {
    expect(serieMessage(1).ro).toBe('Seria începe azi!')
    expect(serieMessage(7).ro).toBe('Șapte zile la rând!')
    expect(serieMessage(2).ro).toBe('Două zile la rând!')
    expect(serieMessage(12).ro).toBe('Douăsprezece zile la rând!')
    expect(serieMessage(21).ro).toBe('Douăzeci și una de zile la rând!')
    expect(serieMessage(7).fr).toContain('8e')
  })
})

describe('musiques et vibrations dédiées', () => {
  it('quatre nouveaux événements, chacun avec sa vibration, et aucun ne copie un motif existant', () => {
    for (const ev of ['serie', 'butin', 'dragon', 'plein'] as const) {
      expect(MOTIFS[ev]).toBeDefined()
      expect(VIBRATIONS[ev]).toBeDefined()
    }
    const sig = (ev: keyof typeof MOTIFS) => JSON.stringify(MOTIFS[ev])
    const nouveaux = ['serie', 'butin', 'dragon', 'plein'] as const
    for (const n of nouveaux) for (const k of Object.keys(MOTIFS) as (keyof typeof MOTIFS)[]) if (k !== n) expect(sig(k)).not.toBe(sig(n))
    expect(new Set(nouveaux.map((n) => JSON.stringify(VIBRATIONS[n]))).size).toBe(4)
  })
})

let n = 0
const fresh = async () => {
  const base = new BarzaDB(`celeb-test-${n++}`)
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
  return base
}

describe('coffre du jour côté base', () => {
  it('donne le petit coffre quand la série passe au jour 2, une seule fois', async () => {
    const base = await fresh()
    const now = new Date(2026, 11, 16, 10)
    // Hier validé (jour figé à 120 XP) et aujourd'hui 100 XP de grammaire : série de 2, donc coffre n°1.
    await base.xpLog.add({ at: new Date(2026, 11, 15), amount: 120, reason: 'jour', day: '2026-12-15', rules: 1 })
    for (let i = 0; i < 13; i++) await base.attempts.add({ itemId: `x${i}`, exercise: 'gram:x', correct: true, at: new Date(2026, 11, 16, 9, i), verdict: 'juste' } as never)
    const xp = await loadXpContext(now, base)
    expect(xp.streak.todayValidated).toBe(true)
    expect(xp.streak.streak).toBe(2)
    expect(await syncChests(now, base)).toBe(1)
    expect(await syncChests(now, base)).toBe(0)
    const inv = await readInventory(base)
    expect(inv.coffres).toHaveLength(1)
    expect(inv.coffres[0]).toMatchObject({ key: chestKeyJour('2026-12-16'), daily: 1 })
  })

  it("un coffre du jour s'ouvre avec son rang et ne donne ni accessoire ni gel", async () => {
    const base = await fresh()
    const now = new Date(2026, 11, 16, 10)
    expect(await grantChest({ key: chestKeyJour('2026-12-16'), label: 'Coffre du jour', origin: 'Jour 6 de série', daily: 5 }, now, base)).toBe(true)
    expect((await readInventory(base)).coffres[0].daily).toBe(5)
    const c = await openChest(chestKeyJour('2026-12-16'), now, base, seededRng(2))
    expect(RARES).toContain(c!.objet)
    expect(c!.accessoire).toBeUndefined()
    expect((await readInventory(base)).coffres).toHaveLength(0)
  })

  it('un coffre de boss range ses deux objets', async () => {
    const base = await fresh()
    const now = new Date(2026, 11, 16, 10)
    await grantChest({ key: 'boss:zmeu', label: 'Coffre de Soroca', origin: 'Gagné contre Zmeul' }, now, base)
    const c = await openChest('boss:zmeu', now, base, seededRng(4))
    const inv = await readInventory(base)
    const total = Object.values(inv.stock).reduce((a, b) => a + (b ?? 0), 0)
    expect(total).toBe(2)
    expect(RARES).toContain(c!.objet)
    expect(addObjet(EMPTY_INVENTORY, 'plume').stock.plume).toBe(1)
  })
})

describe('objet rare : mise en scène, ordre, musique (v0.38)', () => {
  it('isRareLoot : rare garanti du coffre de boss, jamais le coffre de fête', () => {
    expect(isRareLoot({ objet: 'plume', lei: 0 })).toBe(true)
    expect(isRareLoot({ objet: 'sablier', lei: 0, extra: 'bouclier' })).toBe(true)
    expect(isRareLoot({ objet: 'sablier', lei: 20 })).toBe(false)
    expect(isRareLoot({ objet: 'potion', lei: 0, skins: ['a:potion'] })).toBe(false)
    expect(isRareLoot(undefined)).toBe(false)
  })
  it('lootOrder : ordinaires d\u2019abord, rares en dernier, le moins fort avant le plus fort', () => {
    expect(lootOrder({ objet: 'potion', lei: 0, extra: 'sablier' })).toEqual(['sablier', 'potion'])
    expect(lootOrder({ objet: 'potion', lei: 0, extra: 'plume' })).toEqual(['plume', 'potion'])
    expect(lootOrder({ objet: 'bouclier', lei: 0, extra: 'plume' })).toEqual(['plume', 'bouclier'])
  })
  it('la musique « rare » : explosion à 2,0 s, vibration montante, motif unique', () => {
    expect(MOTIFS.rare.drums!.some(([, at]) => at === 2)).toBe(true)
    expect(VIBRATIONS.rare).toBeDefined()
    for (const k of Object.keys(MOTIFS) as (keyof typeof MOTIFS)[]) if (k !== 'rare') expect(JSON.stringify(MOTIFS[k])).not.toBe(JSON.stringify(MOTIFS.rare))
  })
})
