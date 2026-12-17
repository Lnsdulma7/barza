import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { BarzaDB } from '../src/db/db'
import { applySkinNow, drink, grantFeteChest, openChest, readInventory, SKIN_DEFS, storeSkinNow, useObjet, ackSkinsFinis } from '../src/db/objets-data'
import { FETES } from '../src/db/fetes-data'
import { feteChestOpen } from '../src/engine/fetes'
import { addObjet, chestLook, OBJET_IDS, takeObjet, EMPTY_INVENTORY } from '../src/engine/objets'
import { seededRng } from '../src/engine/quiz'
import {
  albumState, applySkin, chestKeyFete, EMPTY_SKINS, feteReussie, grantSkins, parseFeteChest, rollFeteChest, skinsOfFete, SKIN_USES, storeSkin, useSkin, validateSkins,
} from '../src/engine/skins'

let n = 0
const fresh = async () => {
  const base = new BarzaDB(`skins-test-${n++}`)
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
  return base
}
const NOEL = new Date(2026, 11, 25, 18)

describe('contenu des skins', () => {
  it('3 skins par fête, objets distincts et connus, icône pour chacun', () => {
    expect(validateSkins(SKIN_DEFS, FETES.map((f) => f.id), OBJET_IDS)).toEqual([])
    expect(SKIN_DEFS).toHaveLength(45)
    for (const d of SKIN_DEFS) expect(existsSync(`src/assets/skins/${d.fete}--${d.objet}.svg`)).toBe(true)
  })
  it('sur l’année, chaque objet a au moins un skin', () => {
    expect(new Set(SKIN_DEFS.map((d) => d.objet)).size).toBe(OBJET_IDS.length)
  })
})

describe('règles (moteur)', () => {
  it('fête réussie à 70 % du premier coup', () => {
    expect(feteReussie(7, 10)).toBe(true)
    expect(feteReussie(8, 12)).toBe(false)
    expect(feteReussie(9, 12)).toBe(true)
    expect(feteReussie(0, 0)).toBe(false)
  })
  it('clé du coffre de fête', () => {
    expect(chestKeyFete('craciun:2026')).toBe('fete:craciun:2026')
    expect(parseFeteChest('fete:craciun-vechi:2027')).toEqual({ fete: 'craciun-vechi', year: 2027 })
    expect(parseFeteChest('boss:zmeu')).toBeUndefined()
    expect(chestLook('fete:craciun:2026')).toBe('fete')
  })
  it('coffre : les 3 skins et un objet qu’ils habillent', () => {
    const defs = skinsOfFete(SKIN_DEFS, 'ziua-vinului')
    const c = rollFeteChest(seededRng(3), defs)
    expect(c.skins).toEqual(defs.map((d) => d.id))
    expect(defs.map((d) => d.objet)).toContain(c.objet)
  })
  it('appliquer, remplacer, garder pour plus tard', () => {
    let s = grantSkins(EMPTY_SKINS, ['craciun:potion', 'ziua-vinului:potion'], 2026)
    expect(s.garde).toHaveLength(2)
    s = applySkin(s, 'craciun:potion', SKIN_DEFS)
    s = useSkin(s, 'potion')!
    expect(s.worn.potion).toEqual({ id: 'craciun:potion', uses: 1, year: 2026 })
    // Un autre skin pour la même potion : l'ancien retourne en attente avec ses usages.
    s = applySkin(s, 'ziua-vinului:potion', SKIN_DEFS)
    expect(s.worn.potion?.id).toBe('ziua-vinului:potion')
    expect(s.garde).toEqual([{ id: 'craciun:potion', uses: 1, year: 2026 }])
    s = storeSkin(s, 'potion')
    expect(s.worn.potion).toBeUndefined()
    expect(s.garde.map((g) => g.id).sort()).toEqual(['craciun:potion', 'ziua-vinului:potion'])
  })
  it('5 utilisations puis l’album ; l’objet reprend son allure', () => {
    let s = applySkin(grantSkins(EMPTY_SKINS, ['craciun:bouclier'], 2026), 'craciun:bouclier', SKIN_DEFS)
    for (let i = 0; i < SKIN_USES - 1; i++) s = useSkin(s, 'bouclier', 1)!
    expect(albumState(s, SKIN_DEFS.find((d) => d.id === 'craciun:bouclier')!)).toEqual({ kind: 'porte', left: 1 })
    s = useSkin(s, 'bouclier', 99)!
    expect(s.worn.bouclier).toBeUndefined()
    expect(s.album).toEqual([{ id: 'craciun:bouclier', year: 2026, at: 99 }])
    expect(s.fini).toEqual(['craciun:bouclier'])
    expect(albumState(s, SKIN_DEFS.find((d) => d.id === 'craciun:bouclier')!)).toEqual({ kind: 'fini', years: [2026] })
    // Les autres objets ne touchent pas aux skins.
    expect(useSkin(s, 'lanterne')).toBe(s)
  })
  it('l’année suivante, les mêmes skins reviennent rechargés à 5', () => {
    let s = applySkin(grantSkins(EMPTY_SKINS, ['craciun:potion'], 2026), 'craciun:potion', SKIN_DEFS)
    s = useSkin(useSkin(s, 'potion')!, 'potion')!
    s = grantSkins(s, ['craciun:potion', 'craciun:lanterne'], 2027)
    expect(s.worn.potion).toEqual({ id: 'craciun:potion', uses: 0, year: 2027 })
    expect(s.garde).toEqual([{ id: 'craciun:lanterne', uses: 0, year: 2027 }])
  })
  it('takeObjet use le skin porté, et seulement lui', () => {
    const inv = { ...addObjet(addObjet(EMPTY_INVENTORY, 'potion', 2), 'fer'), skins: applySkin(grantSkins(EMPTY_SKINS, ['martisor:fer'], 2027), 'martisor:fer', SKIN_DEFS) }
    expect(takeObjet(inv, 'potion')!.skins).toBe(inv.skins)
    expect(takeObjet(inv, 'fer')!.skins!.worn.fer!.uses).toBe(1)
    expect(takeObjet({ ...inv, stock: {} }, 'fer')).toBeUndefined()
  })
  it('coffre gagnable jusqu’à la fête suivante seulement', () => {
    const craciun = { date: new Date(2026, 11, 25) }
    expect(feteChestOpen(FETES, craciun, new Date(2026, 11, 25, 22))).toBe(true)
    expect(feteChestOpen(FETES, craciun, new Date(2026, 11, 31))).toBe(true)
    // Anul Nou (1er janvier) passée : plus de coffre pour Crăciun.
    expect(feteChestOpen(FETES, craciun, new Date(2027, 0, 1, 8))).toBe(false)
    expect(feteChestOpen(FETES, craciun, new Date(2026, 11, 24))).toBe(false)
  })
})

describe('coffre de fête (base)', () => {
  it('raté : rien, avec le pourcentage ; réussi : un coffre, une seule fois', async () => {
    const base = await fresh()
    expect(await grantFeteChest('craciun:2026', 6, 12, NOEL, base)).toEqual({ kind: 'rate', pct: 50 })
    expect((await readInventory(base)).coffres).toEqual([])
    expect(await grantFeteChest('craciun:2026', 10, 12, NOEL, base)).toEqual({ kind: 'gagne', key: 'fete:craciun:2026' })
    expect(await grantFeteChest('craciun:2026', 12, 12, NOEL, base)).toEqual({ kind: 'gagne', key: 'fete:craciun:2026' })
    expect((await readInventory(base)).coffres).toHaveLength(1)
    expect(await grantFeteChest('craciun:2026', 12, 12, new Date(2027, 0, 2), await fresh())).toEqual({ kind: 'ferme' })
  })
  it('ouverture : 3 skins appliqués, 1 objet ; « plus tard » ; usure et album', async () => {
    const base = await fresh()
    await grantFeteChest('craciun:2026', 12, 12, NOEL, base)
    const c = await openChest('fete:craciun:2026', NOEL, base, seededRng(4))
    expect(c?.skins).toEqual(['craciun:potion', 'craciun:lanterne', 'craciun:bouclier'])
    expect(c?.lei).toBe(0)
    let inv = await readInventory(base)
    expect(inv.coffres).toEqual([])
    expect(inv.stock[c!.objet]).toBe(1)
    expect(Object.keys(inv.skins!.worn).sort()).toEqual(['bouclier', 'lanterne', 'potion'])
    await storeSkinNow('lanterne', base)
    inv = await readInventory(base)
    expect(inv.skins!.garde.map((g) => g.id)).toEqual(['craciun:lanterne'])
    await applySkinNow('craciun:lanterne', base)
    expect((await readInventory(base)).skins!.worn.lanterne?.id).toBe('craciun:lanterne')
    // 5 super potions bues : le skin part dans l'album.
    await base.profile.update('me', { objets: { ...addObjet(await readInventory(base), 'potion', 5) } })
    for (let i = 0; i < 5; i++) expect(await drink('potion', NOEL.getTime() + i, base)).toBeDefined()
    inv = await readInventory(base)
    expect(inv.skins!.worn.potion).toBeUndefined()
    expect(inv.skins!.album.map((a) => a.id)).toEqual(['craciun:potion'])
    expect(inv.skins!.fini).toEqual(['craciun:potion'])
    await ackSkinsFinis(base)
    expect((await readInventory(base)).skins!.fini).toEqual([])
    // Le bouclier, utilisé en exercice, perd un point.
    await base.profile.update('me', { objets: addObjet(await readInventory(base), 'bouclier') })
    expect(await useObjet('bouclier', base)).toBe(true)
    expect((await readInventory(base)).skins!.worn.bouclier?.uses).toBe(1)
    // Une fois ouvert, plus de coffre pour cette fête cette année.
    expect(await grantFeteChest('craciun:2026', 12, 12, NOEL, base)).toEqual({ kind: 'deja' })
  })
})
