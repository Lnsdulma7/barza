import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { BY_ID, CATALOGUE, OPTIONNELS } from '../src/engine/boutique'
import { BarzaDB } from '../src/db/db'
import { buy, loadShop, wear, wearable } from '../src/db/boutique-data'
import { leiBalance, refundRetired } from '../src/db/lei-data'
import { dressAlly, TENUES, type TenueId } from '../src/ui/cosmetiques'
import { ACCESSOIRES } from '../src/ui/accessoires'

const rayons = ['cigogne', 'allies', 'confettis', 'cri', 'cadre', 'bulle', 'theme']

describe('nouveaux rayons de la boutique (lot 20)', () => {
  it('les 7 rayons sont là (décors retirés), avec leurs prix validés', () => {
    for (const r of rayons) expect(CATALOGUE.some((o) => o.rayon === r)).toBe(true)
    expect(BY_ID.has('decor:cricova')).toBe(false)
    expect(BY_ID.get('confettis:raisin')!.prix).toBe(450)
    expect(BY_ID.get('tenue:lilia')!.prix).toBe(600)
    expect(BY_ID.get('cri:fluier')!.prix).toBe(400)
    expect(BY_ID.get('theme:vara')!.prix).toBe(1600)
    expect(BY_ID.get('cadre:dore')!.prix).toBe(300)
    expect(BY_ID.get('bulle:bois')!.prix).toBe(250)
    expect(BY_ID.get('acc:fluier')!.prix).toBe(350)
  })
  it('ids uniques, emplacements facultatifs déclarés, virgules roumaines', () => {
    expect(new Set(CATALOGUE.map((o) => o.id)).size).toBe(CATALOGUE.length)
    for (const o of CATALOGUE.filter((x) => x.slot && !['theme', 'frise', 'timbre'].includes(x.slot))) expect(OPTIONNELS).toContain(o.slot)
    for (const o of CATALOGUE) expect(o.nom + o.desc).not.toMatch(/[şţŞŢ]/)
  })
  it('chaque accessoire vendu a son calque et son icône', () => {
    for (const o of CATALOGUE.filter((x) => x.slot === 'accessoire')) {
      expect(ACCESSOIRES).toHaveProperty(o.value)
      expect(() => readFileSync(`src/assets/icones/${o.icone}.svg`)).not.toThrow()
    }
  })
  it('chaque objet a une icône existante ou un nuancier', () => {
    for (const o of CATALOGUE) {
      if (o.nuancier) continue
      expect(o.icone, o.id).toBeTruthy()
      expect(() => readFileSync(`src/assets/icones/${o.icone}.svg`), o.id).not.toThrow()
    }
  })
  it('les tenues recolorent chaque allié sans toucher aux autres couleurs', () => {
    for (const a of Object.keys(TENUES) as TenueId[]) {
      const svg = readFileSync(`src/assets/allies/${a}-content.svg`, 'utf8')
      const habille = dressAlly(svg, a)
      expect(habille).not.toBe(svg)
      expect(habille.length).toBeGreaterThan(svg.length * 0.9)
      expect(habille.match(/<rect/g)!.length).toBe(svg.match(/<rect/g)!.length)
    }
  })
  it('acheter puis porter une tenue', async () => {
    const base = new BarzaDB('cosm-' + Math.random())
    const now = new Date('2026-12-16T10:00:00Z')
    await base.xpLog.add({ at: now, amount: 2000, reason: 'lei:test', key: 'lei:test' })
    await buy('tenue:nicu', now, base)
    await wear('tenue_nicu', 'nicu', base)
    const shop = await loadShop(now, base)
    expect(shop.look).toMatchObject({ tenue_nicu: 'nicu' })
    expect(wearable('tenue_nicu', shop).map((w) => w.value)).toEqual(['nicu'])
    await wear('tenue_nicu', undefined, base)
    expect((await loadShop(now, base)).look.tenue_nicu).toBeUndefined()
  })
  it('le thème Vară garde des contrastes AA (texte et boutons)', () => {
    const lum = (h: string) => {
      const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    }
    const ratio = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
    const css = readFileSync('src/app.css', 'utf8')
    const v = (n: string) => css.match(new RegExp(`data-theme="vara"[^}]*--${n}: (#[0-9a-f]{6})`, 's'))![1]
    expect(ratio(v('text'), v('bg'))).toBeGreaterThan(7)
    expect(ratio(v('text-2'), v('surface'))).toBeGreaterThan(4.5)
    expect(ratio('#ffffff', v('accent-btn'))).toBeGreaterThan(4.5)
    expect(ratio(v('ocre'), v('bg'))).toBeGreaterThan(4.5)
  })
  it('les décors déjà achetés sont remboursés une seule fois', async () => {
    const base = new BarzaDB('rembours-' + Math.random())
    const now = new Date('2026-12-16T10:00:00Z')
    await base.xpLog.add({ at: now, amount: 2000, reason: 'lei:test', key: 'lei:test' })
    await base.xpLog.add({ at: now, amount: -800, reason: 'lei:achat', itemId: 'decor:orhei', key: 'achat:decor:orhei' })
    await buy('tenue:nicu', now, base) // un achat qui, lui, reste
    const apres = (await leiBalance(base))
    expect(apres).toBe(2000 - 800 - 600)
    expect(await refundRetired(base)).toBe(800)
    expect(await leiBalance(base)).toBe(apres + 800)
    expect(await refundRetired(base)).toBe(0)
    expect(await leiBalance(base)).toBe(apres + 800)
    expect((await loadShop(now, base)).owned.has('tenue:nicu')).toBe(true)
  })
})
