import { describe, expect, it } from 'vitest'
import { countDue, decideReminder, isQuietHour, localDay, reminderContent } from '../src/engine/reminders'
import { newCard, State, type StoredCard } from '../src/engine/srs'

const at = (h: number, m = 0, day = 10) => new Date(2026, 11, day, h, m)
const on = { enabled: true }

describe('plage calme', () => {
  it('aucun rappel de 22 h à 8 h', () => {
    expect(isQuietHour(at(22))).toBe(true)
    expect(isQuietHour(at(3))).toBe(true)
    expect(isQuietHour(at(7, 59))).toBe(true)
    expect(isQuietHour(at(8))).toBe(false)
    expect(isQuietHour(at(21, 59))).toBe(false)
  })
})

describe('decideReminder', () => {
  it('désactivé par défaut', () => {
    expect(decideReminder({ enabled: false }, 12, at(14))).toEqual({ show: false, reason: 'désactivé' })
  })
  it('affiche le nombre de cartes en journée', () => {
    expect(decideReminder(on, 12, at(14))).toEqual({ show: true, content: reminderContent(12) })
  })
  it('rien la nuit', () => {
    expect(decideReminder(on, 12, at(23))).toMatchObject({ show: false, reason: 'nuit' })
  })
  it('au plus un rappel par jour', () => {
    expect(decideReminder({ ...on, lastShownDay: localDay(at(9)) }, 12, at(20))).toMatchObject({ reason: 'déjà-rappelé' })
    expect(decideReminder({ ...on, lastShownDay: localDay(at(9, 0, 9)) }, 12, at(9))).toMatchObject({ show: true })
  })
  it("pas de rappel si Barza a déjà été ouverte aujourd'hui", () => {
    expect(decideReminder({ ...on, lastOpenedDay: localDay(at(8, 30)) }, 12, at(15))).toMatchObject({ reason: 'déjà-ouvert' })
  })
  it('pas de rappel sans carte à revoir', () => {
    expect(decideReminder(on, 0, at(15))).toMatchObject({ reason: 'rien-à-revoir' })
  })
})

describe('reminderContent', () => {
  it('singulier et pluriel, sans culpabilisation', () => {
    expect(reminderContent(1).title).toBe('1 carte à revoir')
    expect(reminderContent(12).title).toBe('12 cartes à revoir')
    expect(reminderContent(12).body).toBe('Quand tu veux, ça prend 5 minutes.')
  })
})

describe('countDue', () => {
  const now = at(12)
  const seen = (id: string, due: Date, extra: Partial<StoredCard> = {}): StoredCard =>
    ({ ...newCard(id, 'ro-fr', at(8, 0, 1)), state: State.Review, reps: 3, due, ...extra })
  it("compte les cartes vues et échues, comme l'onglet Réviser", () => {
    const cards = [
      seen('a', at(9)),
      seen('b', at(18)), // pas encore échue
      seen('c', at(9), { suspended: true }),
      seen('d', at(9)), // élément retiré du pack
      newCard('e', 'ro-fr', at(8, 0, 1)), // nouvelle : pas « à revoir »
    ]
    expect(countDue(cards, now, new Set(['a', 'b', 'c', 'e']))).toBe(1)
    expect(countDue(cards, now)).toBe(2)
  })
})
