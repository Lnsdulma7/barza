// K1 · Calendrier de série (lot 13) : grille d'un mois, état de chaque jour passé (série validée,
// révisé sous le seuil, gel), cartes prévues pour les jours à venir. Fonctions pures, testées.
import { startOfDay } from './queue'
import { isNew, type StoredCard } from './srs'
import { dayKey, STREAK_MIN_XP } from './xp'

export type DayState = 'valide' | 'actif' | 'gel' | 'vide'

export interface DayActivity {
  xp: number
  cards: number
  exercises: number
}

export interface CalendarDay {
  date: Date
  key: string
  state: DayState
  today: boolean
  future: boolean
  /** Cartes prévues (jours à venir et aujourd'hui), sinon 0. */
  planned: number
  activity?: DayActivity
}

/** Premier jour du mois, décalé de `offset` mois. */
export function monthStart(ref: Date, offset = 0): Date {
  return new Date(ref.getFullYear(), ref.getMonth() + offset, 1)
}

/** Nombre de cases vides avant le 1er du mois (semaine du lundi au dimanche). */
export function leadingBlanks(first: Date): number {
  return (first.getDay() + 6) % 7
}

/** État d'un jour passé ou d'aujourd'hui. Un jour sauvé par un gel peut avoir un peu d'activité. */
export function dayState(key: string, xp: number | undefined, frozen: Set<string>, minXp = STREAK_MIN_XP, validated?: Set<string>): DayState {
  if (frozen.has(key)) return 'gel'
  if (validated ? validated.has(key) : xp !== undefined && xp >= minXp) return 'valide'
  if (xp !== undefined && xp > 0) return 'actif'
  return 'vide'
}

/** Cartes prévues par jour (clé AAAA-MM-JJ). Les cartes en retard comptent pour aujourd'hui. */
export function plannedByDay(cards: StoredCard[], now: Date, liveItems?: Set<string>): Map<string, number> {
  const out = new Map<string, number>()
  const today = startOfDay(now).getTime()
  for (const c of cards) {
    if (c.suspended || isNew(c) || (liveItems && !liveItems.has(c.itemId))) continue
    const due = startOfDay(c.due)
    const k = due.getTime() < today ? dayKey(now) : dayKey(due)
    out.set(k, (out.get(k) ?? 0) + 1)
  }
  return out
}

/** Cartes révisées et exercices faits, par jour. */
export function activityByDay(
  log: { reviewedAt: Date }[],
  attempts: { at: Date }[],
  dayXp: Map<string, number>,
): Map<string, DayActivity> {
  const out = new Map<string, DayActivity>()
  const get = (k: string) => {
    let a = out.get(k)
    if (!a) out.set(k, (a = { xp: dayXp.get(k) ?? 0, cards: 0, exercises: 0 }))
    return a
  }
  for (const l of log) get(dayKey(l.reviewedAt)).cards++
  for (const a of attempts) get(dayKey(a.at)).exercises++
  for (const [k, xp] of dayXp) if (xp > 0) get(k)
  return out
}

/** Les jours d'un mois, avec leur état. */
export function monthDays(
  first: Date,
  now: Date,
  activity: Map<string, DayActivity>,
  frozen: Set<string>,
  planned: Map<string, number>,
  minOf: (key: string) => number = () => STREAK_MIN_XP,
  validated?: Set<string>,
): CalendarDay[] {
  const today = dayKey(now)
  const out: CalendarDay[] = []
  for (let d = new Date(first); d.getMonth() === first.getMonth(); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const key = dayKey(d)
    const future = key > today
    const act = activity.get(key)
    out.push({
      date: d,
      key,
      state: future ? 'vide' : dayState(key, act?.xp, frozen, minOf(key), validated),
      today: key === today,
      future,
      planned: key >= today ? planned.get(key) ?? 0 : 0,
      activity: act,
    })
  }
  return out
}

/** Jours actifs (au moins une XP) d'un mois. */
export function activeDays(days: CalendarDay[]): number {
  return days.filter((d) => !d.future && (d.activity?.xp ?? 0) > 0).length
}
