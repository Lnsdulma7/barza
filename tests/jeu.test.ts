import { describe, expect, it } from 'vitest'
import pack from '../content/packs/core.b1.famille-quotidien.json'
import scenes1 from '../content/scenes/scenes-1.json'
import scenes2 from '../content/scenes/scenes-2.json'
import scenes3 from '../content/scenes/scenes-3.json'
import scenes4 from '../content/scenes/scenes-4.json'
import { newCard } from '../src/engine/srs'
import { seededRng } from '../src/engine/quiz'
import type { CardItem } from '../src/engine/packs'
import type { ScenesFile } from '../src/engine/jour'
import { buildTrous, buildVendange, JEU_MAX, jeuNote, pickJeu, selectJeuItems, VENDANGE_MAX } from '../src/engine/jeu'

const items = (pack as { items: CardItem[] }).items
const byId = new Map(items.map((i) => [i.id, i]))
const scenes = [scenes1, scenes2, scenes3, scenes4].flatMap((f) => (f as ScenesFile).scenes)
const now = new Date('2026-12-16T10:00:00')
const card = (id: string, dir: 'ro-fr' | 'fr-ro' = 'ro-fr') => newCard(id, dir, now)

describe('jeu de révision du début', () => {
  it('la note dépend des erreurs et ne donne jamais Facile', () => {
    expect(jeuNote(0)).toBe('good')
    expect(jeuNote(1)).toBe('hard')
    expect(jeuNote(2)).toBe('again')
    expect(jeuNote(7)).toBe('again')
  })

  it('sélectionne 6 mots au plus, sans doublon ni carte suspendue', () => {
    const due = [...items.slice(0, 12).map((i) => card(i.id)), card(items[0].id, 'fr-ro')]
    due[1] = { ...due[1], suspended: true }
    const ids = selectJeuItems(due, byId)
    expect(ids.length).toBe(JEU_MAX)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).not.toContain(items[1].id)
  })

  it('« Rejouer la scène » : une manche par mot, la bonne réponse est dans les choix et seule', () => {
    const ids = items.slice(0, 40).map((i) => i.id)
    const rounds = buildTrous(ids, byId, items, scenes, seededRng(5))
    expect(rounds.length).toBe(ids.length)
    for (const r of rounds) {
      expect(r.choices[r.answerIndex]).toBe(r.answer)
      expect(new Set(r.choices.map((c) => c.toLowerCase())).size).toBe(r.choices.length)
      expect(r.choices.length).toBeGreaterThanOrEqual(3)
      if (r.mode === 'phrase') expect(r.before + r.answer + r.after).toBeTruthy()
      expect(/[şţŞŢ]/u.test(r.choices.join(''))).toBe(false)
    }
    expect(rounds.some((r) => r.who)).toBe(true)
  })

  it('un mot qui apparaît dans une scène prend sa réplique, avec l\'allié qui parle', () => {
    const id = 'voc.famille.var'
    const [r] = buildTrous([id], byId, items, scenes, seededRng(1))
    expect(r.who).toBe('cumatra')
    expect(r.answer).toBe('verii')
  })

  it('la vendange : 5 grappes au plus, traductions toutes différentes', () => {
    const rounds = buildVendange(items.slice(0, 30).map((i) => i.id), byId, seededRng(3))
    expect(rounds.length).toBeLessThanOrEqual(VENDANGE_MAX)
    expect(new Set(rounds.map((r) => r.fr)).size).toBe(rounds.length)
  })

  it('alterne les jeux d\'un jour à l\'autre et retombe sur « Rejouer la scène » sans assez de grappes', () => {
    const kinds = new Set(['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19'].map((d) => pickJeu(d, true)))
    expect(kinds).toEqual(new Set(['trous', 'vendange']))
    expect(pickJeu('2026-12-16', false)).toBe('trous')
    expect(pickJeu('2026-12-17', false)).toBe('trous')
  })
})
