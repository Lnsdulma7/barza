import { describe, expect, it } from 'vitest'
import { choisirPage, freshMemory, routeOf, sessionKind, type PageCtx } from '../src/engine/coeur-pages'
import { gameOfDay } from '../src/engine/minijeu'

const day = '2026-12-18'
const ctx = (o: Partial<PageCtx> = {}): PageCtx => ({ day, count: 2, jeuAvailable: true, ...o })

describe('pages cœur', () => {
  it('rien à 3 cœurs ou plus', () => {
    expect(choisirPage(ctx({ count: 3 }), undefined).game).toBeNull()
    expect(choisirPage(ctx({ count: 2 }), undefined).game).not.toBeNull()
  })
  it('la page propose le Jeu du jour', () => {
    expect(choisirPage(ctx(), undefined).game).toBe(gameOfDay(day))
  })
  it('jamais deux sorties d’affilée', () => {
    const a = choisirPage(ctx(), undefined)
    expect(a.game).not.toBeNull()
    const b = choisirPage(ctx(), a.memory)
    expect(b.game).toBeNull()
    // le jeu a déjà eu sa page aujourd'hui : plus rien ensuite
    expect(choisirPage(ctx(), b.memory).game).toBeNull()
  })
  it('un jeu n’a qu’une page par jour', () => {
    let m = freshMemory(day)
    const seen: string[] = []
    for (let i = 0; i < 8; i++) { const r = choisirPage(ctx(), m); m = r.memory; if (r.game) seen.push(r.game) }
    expect(new Set(seen).size).toBe(seen.length)
    expect(seen.length).toBe(1)
  })
  it('jeu du jour déjà gagné : pas de page de Vulpita', () => {
    expect(choisirPage(ctx({ jeuAvailable: false }), undefined).game).toBeNull()
  })
  it('mode sans écoute : la page propose le Marché, jamais la vendange', () => {
    for (const day of ['2026-12-18', '2026-12-19']) expect(choisirPage(ctx({ day, silent: true }), undefined).game).toBe('marche')
  })
  it('une sortie sans page remet le compteur à zéro', () => {
    const a = choisirPage(ctx(), undefined)
    const b = choisirPage(ctx({ count: 5 }), a.memory)
    expect(b.game).toBeNull()
    expect(b.memory.last).toBe(false)
    expect(choisirPage(ctx({ day: '2026-12-19' }), b.memory).game).not.toBeNull()
  })
  it('la mémoire repart à zéro un autre jour', () => {
    const a = choisirPage(ctx(), undefined)
    const b = choisirPage(ctx({ day: '2026-12-19' }), a.memory)
    expect(b.game).not.toBeNull()
  })
  it('« Jouer » mène à la page de présentation du jeu', () => {
    expect(routeOf('vendange')).toBe('jeu/vendange')
    expect(routeOf('marche')).toBe('jeu/marche')
  })
  it('seuls les exercices comptent, jamais les jeux', () => {
    expect(sessionKind('reviser', 'session')).toBe('exercice')
    expect(sessionKind('reviser', 'revoir')).toBe('exercice')
    expect(sessionKind('reviser', 'nouveaux')).toBe('exercice')
    expect(sessionKind('apprendre', 'conjugaisons/session/x')).toBe('exercice')
    expect(sessionKind('accueil', 'jour')).toBe('exercice')
    expect(sessionKind('accueil', 'jeu/vendange')).toBe('jeu')
    expect(sessionKind('accueil', '')).toBeNull()
  })
})
