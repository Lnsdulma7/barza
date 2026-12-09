import { describe, expect, it } from 'vitest'
import { Rating, State } from 'ts-fsrs'
import { LEECH_LAPSES, PRODUCTION_UNLOCK_STABILITY_DAYS, isDue, makeScheduler, newCard, review, type StoredCard } from '../src/engine/srs'

const t0 = new Date('2026-12-10T08:00:00Z')
// Planificateur sans aléa pour des tests reproductibles.
const sched = makeScheduler(0.9, false)

describe('srs', () => {
  it('crée une carte neuve due immédiatement, avec un ID stable', () => {
    const c = newCard('voc.famille.socru', 'ro-fr', t0)
    expect(c.id).toBe('voc.famille.socru#ro-fr')
    expect(c.state).toBe(State.New)
    expect(isDue(c, t0)).toBe(true)
  })

  it('repousse la carte après une bonne réponse et journalise la révision', () => {
    const c = newCard('voc.a.b', 'ro-fr', t0)
    const r = review(c, Rating.Good, t0, { scheduler: sched })
    expect(r.card.reps).toBe(1)
    expect(r.card.due.getTime()).toBeGreaterThan(t0.getTime())
    expect(r.log).toMatchObject({ cardId: c.id, rating: Rating.Good, stateBefore: State.New })
  })

  it('« Facile » espace plus que « Bien », qui espace plus que « Difficile »', () => {
    const c = newCard('voc.a.b', 'ro-fr', t0)
    const due = (g: Rating.Hard | Rating.Good | Rating.Easy) => review(c, g, t0, { scheduler: sched }).card.due.getTime()
    expect(due(Rating.Easy)).toBeGreaterThan(due(Rating.Good))
    expect(due(Rating.Good)).toBeGreaterThanOrEqual(due(Rating.Hard))
  })

  it('compte un oubli et marque la carte en « Point faible » après 6 oublis', () => {
    let c: StoredCard = newCard('voc.a.b', 'ro-fr', t0)
    let now = t0
    c = review(c, Rating.Good, now, { scheduler: sched }).card
    for (let i = 0; i < LEECH_LAPSES; i++) {
      now = new Date(c.due.getTime() + 60_000)
      c = review(c, Rating.Good, now, { scheduler: sched }).card
      now = new Date(c.due.getTime() + 60_000)
      c = review(c, Rating.Again, now, { scheduler: sched }).card
      expect(c.leech).toBe(c.lapses >= LEECH_LAPSES)
    }
    expect(c.lapses).toBeGreaterThanOrEqual(LEECH_LAPSES)
    expect(c.leech).toBe(true)
  })

  it('débloque la carte FR→RO quand la stabilité RO→FR atteint 7 jours, une seule fois', () => {
    let c = newCard('voc.a.b', 'ro-fr', t0)
    let now = t0
    let unlocked: StoredCard | undefined
    for (let i = 0; i < 10 && !unlocked; i++) {
      const r = review(c, Rating.Good, now, { scheduler: sched })
      c = r.card
      unlocked = r.unlocked
      now = new Date(c.due.getTime() + 60_000)
    }
    expect(unlocked?.id).toBe('voc.a.b#fr-ro')
    expect(c.stability).toBeGreaterThanOrEqual(PRODUCTION_UNLOCK_STABILITY_DAYS)
    expect(review(c, Rating.Good, now, { scheduler: sched, hasProductionCard: true }).unlocked).toBeUndefined()
  })

  it('un seul « Facile » sur une carte neuve ne débloque pas FR→RO', () => {
    const r = review(newCard('voc.a.b', 'ro-fr', t0), Rating.Easy, t0, { scheduler: sched })
    expect(r.card.stability).toBeGreaterThanOrEqual(PRODUCTION_UNLOCK_STABILITY_DAYS)
    expect(r.unlocked).toBeUndefined()
  })

  it('ne débloque rien depuis une carte FR→RO', () => {
    let c = newCard('voc.a.b', 'fr-ro', t0)
    let now = t0
    for (let i = 0; i < 8; i++) {
      const r = review(c, Rating.Easy, now, { scheduler: sched })
      expect(r.unlocked).toBeUndefined()
      c = r.card
      now = new Date(c.due.getTime() + 60_000)
    }
    expect(c.stability).toBeGreaterThan(PRODUCTION_UNLOCK_STABILITY_DAYS)
  })
})

describe('libellés des boutons', () => {
  it('prévoit une échéance croissante d’« À revoir » à « Facile »', async () => {
    const { previewDue } = await import('../src/engine/srs')
    const c = newCard('voc.a.b', 'ro-fr', t0)
    const p = previewDue(c, t0, sched)
    expect(p[Rating.Again].getTime()).toBeLessThanOrEqual(p[Rating.Hard].getTime())
    expect(p[Rating.Good].getTime()).toBeLessThan(p[Rating.Easy].getTime())
    // L'aperçu ne modifie pas la carte.
    expect(c.reps).toBe(0)
  })

  it('formate les intervalles en français', async () => {
    const { formatInterval } = await import('../src/engine/srs')
    const at = (min: number) => new Date(t0.getTime() + min * 60_000)
    expect(formatInterval(t0, at(1))).toBe('< 10 min')
    expect(formatInterval(t0, at(15))).toBe('15 min')
    expect(formatInterval(t0, at(180))).toBe('3 h')
    expect(formatInterval(t0, at(5 * 1440))).toBe('5 j')
    expect(formatInterval(t0, at(65 * 1440))).toBe('2 mois')
    expect(formatInterval(t0, at(400 * 1440))).toBe('1,1 an')
    expect(formatInterval(t0, at(800 * 1440))).toBe('2,2 ans')
  })

  it('garde la suspension après une révision', () => {
    const c = { ...newCard('voc.a.b', 'ro-fr', t0), suspended: true }
    expect(review(c, Rating.Good, t0, { scheduler: sched }).card.suspended).toBe(true)
  })
})
