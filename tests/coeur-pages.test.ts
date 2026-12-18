import { describe, expect, it } from 'vitest'
import { bonusOfDay } from '../src/engine/bonus'
import { choisirPage, freshMemory, routeOf, sessionKind, type PageCtx } from '../src/engine/coeur-pages'
import { gameOfDay } from '../src/engine/minijeu'

const day = '2026-12-18'
const ctx = (o: Partial<PageCtx> = {}): PageCtx => ({ day, count: 3, bonusUnlocked: true, bonusAvailable: true, jeuAvailable: true, ...o })

describe('pages cœur', () => {
  it('rien au-dessus de 3 cœurs', () => {
    expect(choisirPage(ctx({ count: 4 }), undefined).game).toBeNull()
  })
  it('le jeu bonus passe en premier', () => {
    expect(choisirPage(ctx(), undefined).game).toBe(bonusOfDay(day))
  })
  it('sans bonus débloqué : le Jeu du jour', () => {
    expect(choisirPage(ctx({ bonusUnlocked: false }), undefined).game).toBe(gameOfDay(day))
  })
  it('jamais deux sorties d’affilée', () => {
    const a = choisirPage(ctx(), undefined)
    expect(a.game).not.toBeNull()
    const b = choisirPage(ctx(), a.memory)
    expect(b.game).toBeNull()
    // la sortie suivante peut de nouveau en montrer une, pour l'autre jeu
    const c = choisirPage(ctx(), b.memory)
    expect(c.game).toBe(gameOfDay(day))
  })
  it('un jeu n’a qu’une page par jour', () => {
    let m = freshMemory(day)
    const seen: string[] = []
    for (let i = 0; i < 8; i++) { const r = choisirPage(ctx(), m); m = r.memory; if (r.game) seen.push(r.game) }
    expect(new Set(seen).size).toBe(seen.length)
    expect(seen.length).toBe(2)
  })
  it('plus de page de Vulpița une fois le bonus fait', () => {
    expect(choisirPage(ctx({ bonusAvailable: false }), undefined).game).toBeNull()
  })
  it('jeu du jour déjà gagné : pas de page de Vulpița', () => {
    expect(choisirPage(ctx({ bonusUnlocked: false, jeuAvailable: false }), undefined).game).toBeNull()
  })
  it('une sortie sans page remet le compteur à zéro', () => {
    const a = choisirPage(ctx(), undefined)
    const b = choisirPage(ctx({ count: 5 }), a.memory)
    expect(b.game).toBeNull()
    expect(b.memory.last).toBe(false)
    expect(choisirPage(ctx(), b.memory).game).not.toBeNull()
  })
  it('la mémoire repart à zéro un autre jour', () => {
    const a = choisirPage(ctx(), undefined)
    const b = choisirPage(ctx({ day: '2026-12-19' }), a.memory)
    expect(b.game).not.toBeNull()
  })
  it('« Jouer » mène à la page de présentation du jeu', () => {
    expect(routeOf('vendange')).toBe('jeu/vendange')
    expect(routeOf('hora')).toBe('bonus/hora')
  })
  it('seuls les exercices comptent, jamais les jeux', () => {
    expect(sessionKind('reviser', 'session')).toBe('exercice')
    expect(sessionKind('apprendre', 'conjugaisons/session/x')).toBe('exercice')
    expect(sessionKind('accueil', 'jour')).toBe('exercice')
    expect(sessionKind('accueil', 'jeu/vendange')).toBe('jeu')
    expect(sessionKind('accueil', 'bonus/drum')).toBe('jeu')
    expect(sessionKind('accueil', '')).toBeNull()
  })
})
