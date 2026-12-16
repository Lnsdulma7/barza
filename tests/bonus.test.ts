import { describe, expect, it } from 'vitest'
import pack from '../content/packs/core.b1.famille-quotidien.json'
import type { CardItem } from '../src/engine/packs'
import { seededRng } from '../src/engine/quiz'
import { bonusAvailable, bonusWin, initial, type HeartsState } from '../src/engine/hearts'
import {
  BONUS_GAMES, bonusOfDay, buildCosuri, buildDrum, buildHora, buildRecette, buildRoute, GRID, HORA_PAIRS, INGREDIENTS, PLURALS, quantityRo, recetteOk,
  routeText, turn, walk, type Dir,
} from '../src/engine/bonus'

const items = (pack as { items: CardItem[] }).items

describe('rotation', () => {
  it('un jeu par jour, les 4 se suivent', () => {
    const days = ['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19']
    expect(new Set(days.map(bonusOfDay)).size).toBe(4)
    expect(bonusOfDay('2026-12-20')).toBe(bonusOfDay('2026-12-16'))
    for (const d of days) expect(BONUS_GAMES).toContain(bonusOfDay(d))
  })
})

describe('cœur bonus', () => {
  it('+1 une fois par jour, séparé du Jeu du jour', () => {
    let s: HeartsState = { ...initial(0), minigameDay: '2026-12-16' }
    expect(bonusAvailable(s, '2026-12-16')).toBe(true)
    s = bonusWin(s, '2026-12-16', 0)
    expect(s.count).toBe(6)
    expect(bonusWin(s, '2026-12-16', 0).count).toBe(6)
    expect(bonusWin(s, '2026-12-17', 0).count).toBe(7)
  })
})

describe('La drum', () => {
  it('les itinéraires restent dans la grille et finissent ailleurs qu’au départ', () => {
    for (let seed = 1; seed < 60; seed++) {
      for (const r of buildDrum(seededRng(seed))) {
        const end = walk(r.start, r.legs)!
        expect(end).toEqual(r.end)
        expect(end[0]).toBeGreaterThanOrEqual(0)
        expect(end[0]).toBeLessThan(GRID)
        expect(end[1]).toBeLessThan(GRID)
        expect(end).not.toEqual(r.start)
      }
    }
  })
  it('le texte suit les virages (droite / gauche relatifs)', () => {
    expect(turn('N', 'E')).toBe('dreapta')
    expect(turn('N', 'O')).toBe('stânga')
    expect(turn('E', 'N')).toBe('stânga')
    expect(turn('N', 'S')).toBeUndefined()
    const t = routeText([{ dir: 'N', n: 2 }, { dir: 'E', n: 1 }, { dir: 'N', n: 3 }], ['farmacia', 'la pharmacie'])
    expect(t.ro).toBe('Mergi drept înainte două străzi, apoi la dreapta o stradă, apoi la stânga trei străzi. Farmacia e acolo.')
    expect(t.fr).toContain('puis à droite une rue')
    expect(t.fr).toContain('puis à gauche trois rues')
  })
  it('un seul tronçon : tout droit', () => {
    const r = buildRoute(seededRng(3), 1)
    expect(r.legs).toHaveLength(1)
    expect(r.ro.startsWith('Mergi drept înainte')).toBe(true)
  })
  it('jamais de demi-tour', () => {
    for (let seed = 1; seed < 80; seed++) {
      const r = buildRoute(seededRng(seed), 3)
      let f: Dir = 'N'
      for (const l of r.legs.slice(1)) { expect(turn(f, l.dir)).toBeDefined(); f = l.dir }
    }
  })
})

describe('Plăcintele', () => {
  const g = (id: string) => INGREDIENTS.find((i) => i.id === id)!
  it('accorde un/o, doi/două', () => {
    expect(quantityRo(1, g('ou'))).toBe('un ou')
    expect(quantityRo(1, g('rosie'))).toBe('o roșie')
    expect(quantityRo(2, g('cartof'))).toBe('doi cartofi')
    expect(quantityRo(2, g('mar'))).toBe('două mere')
    expect(quantityRo(2, g('rosie'))).toBe('două roșii')
    expect(quantityRo(3, g('ou'))).toBe('trei ouă')
    expect(quantityRo(5, g('morcov'))).toBe('cinci morcovi')
  })
  it('vérifie les quantités exactes', () => {
    const r = buildRecette(seededRng(5), 3)
    const got = Object.fromEntries(r.wants.map((w) => [w.ing.id, w.n]))
    expect(recetteOk(r, got)).toBe(true)
    expect(recetteOk(r, { ...got, [r.wants[0].ing.id]: got[r.wants[0].ing.id] + 1 })).toBe(false)
    expect(recetteOk(r, { ...got, extra: 1 })).toBe(false)
  })
  it('1 ingrédient au début, 2 ensuite', () => {
    expect(buildRecette(seededRng(1), 0).wants).toHaveLength(1)
    expect(buildRecette(seededRng(1), 4).wants).toHaveLength(2)
  })
})

describe('Coșurile', () => {
  it('5 mots de chaque panier, mélangés', () => {
    const c = buildCosuri(seededRng(2))
    expect(c).toHaveLength(10)
    expect(c.filter((p) => p.end === 'e')).toHaveLength(5)
  })
  it('chaque pluriel finit bien par son panier', () => {
    for (const p of PLURALS) expect(p.pl.endsWith(p.end === 'e' ? 'e' : 'uri') || p.pl.endsWith('oane')).toBe(true)
  })
})

describe('Hora perechilor', () => {
  it('6 paires sans doublon de traduction, mots vus d’abord', () => {
    const vocab = items.filter((i) => i.type === 'vocab')
    const seen = new Set(vocab.slice(0, 40).map((i) => i.id))
    const cards = buildHora(items, seen, seededRng(9))
    expect(cards).toHaveLength(HORA_PAIRS * 2)
    expect(new Set(cards.map((c) => c.itemId)).size).toBe(HORA_PAIRS)
    expect(new Set(cards.filter((c) => c.side === 'fr').map((c) => c.text)).size).toBe(HORA_PAIRS)
    for (const id of new Set(cards.map((c) => c.itemId))) expect(seen.has(id)).toBe(true)
  })
})
