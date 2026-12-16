import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { BY_ID, canBuy, CATALOGUE, daysToEarn, priceOf, saleOfDay } from '../src/engine/boutique'
import { computeStreak } from '../src/engine/xp'
import { BarzaDB } from '../src/db/db'
import { buy, loadShop, setWish, wear, wearable } from '../src/db/boutique-data'
import { leiBalance } from '../src/db/lei-data'
import { loadXpContext } from '../src/db/xp-data'
import { ACCESSOIRES } from '../src/ui/accessoires'

describe('catalogue', () => {
  it('prix validés (serré) et ids uniques', () => {
    expect(new Set(CATALOGUE.map((o) => o.id)).size).toBe(CATALOGUE.length)
    expect(BY_ID.get('theme:cricova')!.prix).toBe(1600)
    expect(BY_ID.get('acc:chapeau')!.prix).toBe(350)
    expect(BY_ID.get('gel')!.prix).toBe(300)
  })
  it('chaque accessoire vendu a son calque sur la cigogne', () => {
    for (const o of CATALOGUE.filter((x) => x.slot === 'accessoire')) expect(ACCESSOIRES).toHaveProperty(o.value)
  })
  it('virgules roumaines dans les titres', () => {
    for (const o of CATALOGUE) expect(o.value + o.nom + o.desc).not.toMatch(/[şţŞŢ]/)
  })
  it('vente du jour : stable dans la journée, jamais un thème, le gel ou un objet acquis', () => {
    const a = saleOfDay('2026-12-10', new Set())!
    expect(saleOfDay('2026-12-10', new Set())!.id).toBe(a.id)
    expect(['theme', 'utile']).not.toContain(a.rayon)
    expect(saleOfDay('2026-12-10', new Set([a.id]))!.id).not.toBe(a.id)
    expect(priceOf(BY_ID.get('acc:chapeau')!, BY_ID.get('acc:chapeau'))).toBe(280)
  })
  it('achat possible seulement avec assez de lei, une fois, un gel en réserve au plus', () => {
    const chapeau = BY_ID.get('acc:chapeau')!
    expect(canBuy(chapeau, 349, new Set(), 0)).toMatchObject({ ok: false, why: 'solde', missing: 1 })
    expect(canBuy(chapeau, 350, new Set(), 0)).toMatchObject({ ok: true, price: 350 })
    expect(canBuy(chapeau, 999, new Set(['acc:chapeau']), 0)).toMatchObject({ ok: false, why: 'possede' })
    expect(canBuy(BY_ID.get('gel')!, 999, new Set(), 1)).toMatchObject({ ok: false, why: 'reserve' })
    expect(daysToEarn(360, 55)).toBe(7)
  })
})

describe('gel acheté', () => {
  const days = (keys: string[]) => new Map(keys.map((k) => [k, 200]))
  it('protège un jour manqué après les gels gagnés, à partir du lendemain de l’achat', () => {
    const st = computeStreak(days(['2026-12-01', '2026-12-02', '2026-12-04']), new Date(2026, 11, 4, 12), undefined, ['2026-12-01'])
    expect(st.streak).toBe(3)
    expect(st.frozenDays).toEqual(['2026-12-03'])
    expect(st.boughtLeft).toBe(0)
  })
  it('reste en réserve tant qu’il ne sert pas', () => {
    const st = computeStreak(days(['2026-12-01', '2026-12-02']), new Date(2026, 11, 2, 12), undefined, ['2026-12-02'])
    expect(st.boughtLeft).toBe(1)
  })
})

let n = 0
const fresh = async (lei = 0) => {
  const base = new BarzaDB(`shop-test-${n++}`)
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'orhei', streakDays: 0, freezes: 0, dailyGoal: 40 })
  if (lei) await base.xpLog.add({ at: new Date(2026, 11, 10, 8), amount: lei, reason: 'lei:session', key: 'session:test' })
  return base
}
const now = new Date(2026, 11, 10, 12)

describe('boutique en base', () => {
  it('achat : débite le solde, une seule fois, et retire le souhait', async () => {
    const base = await fresh(1000)
    await setWish('acc:lunettes', base)
    const shop = await loadShop(now, base)
    const price = await buy('acc:lunettes', now, base)
    expect(price).toBe(shop.sale?.id === 'acc:lunettes' ? 280 : 350)
    expect(await leiBalance(base)).toBe(1000 - price)
    await expect(buy('acc:lunettes', now, base)).rejects.toThrow('Déjà acquis')
    const after = await loadShop(now, base)
    expect(after.owned.has('acc:lunettes')).toBe(true)
    expect(after.wish).toBeUndefined()
  })
  it('refuse sans assez de lei', async () => {
    const base = await fresh(100)
    await expect(buy('theme:iarna', now, base)).rejects.toThrow('Pas assez de lei')
    expect(await leiBalance(base)).toBe(100)
  })
  it('gel : un en réserve, compté dans la série, puis plus d’achat possible', async () => {
    const base = await fresh(1000)
    await buy('gel', now, base)
    expect((await loadXpContext(now, base)).streak.boughtLeft).toBe(1)
    await expect(buy('gel', now, base)).rejects.toThrow('déjà un gel')
  })
  it('vestiaire : porter et retirer, accessoires gagnés compris', async () => {
    const base = await fresh(2000)
    await base.achievements.put({ id: 'etape:orhei', at: now })
    await buy('theme:cricova', now, base)
    await wear('theme', 'cricova', base)
    await wear('titre', 'Călător', base)
    const shop = await loadShop(now, base)
    expect(shop.look).toMatchObject({ theme: 'cricova', frise: 'damier', timbre: 'bois', titre: 'Călător' })
    expect(wearable('accessoire', shop).map((w) => w.value)).toEqual(['sac'])
    expect(wearable('theme', shop).map((w) => w.value)).toEqual(['broderie', 'ivoire', 'cricova'])
    await wear('accessoire', 'sac', base)
    expect((await base.profile.get('me'))!.accessory).toBe('sac')
  })
  it('les achats ne touchent jamais l’XP', async () => {
    const base = await fresh(1000)
    await buy('acc:chapeau', now, base)
    expect((await loadXpContext(now, base)).total).toBe(0)
  })
})
