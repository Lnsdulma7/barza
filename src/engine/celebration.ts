// Pages de célébration (v0.28) : quand les montrer, ce qu'elles affichent. Logique pure, testée dans tests/celebration.test.ts.
// VALIDÉ par Léo le 2026-12-16 : page de série « La flamme » en 2 temps (série, puis coffre du jour), l'objectif d'XP tient
// en une ligne sur la page de série s'il tombe dans la même séance et n'a sa propre page que sinon.
import { numberRo } from './minijeu'
import { dayKey, streakMinXp } from './xp'

export interface Celebrations {
  /** La journée vient d'être validée (100 XP) pendant cette séance. */
  serie: boolean
  /** L'objectif d'XP vient d'être atteint pendant cette séance. */
  objectif: boolean
}

/** Quelles pages montrer après une séance qui a fait passer l'XP du jour de `before` à `today`. */
export function celebrationsFor(before: number, today: number, goal: number): Celebrations {
  const min = streakMinXp(goal)
  return {
    serie: before < min && today >= min,
    objectif: goal > 0 && before < goal && today >= goal,
  }
}

export interface WeekDay {
  key: string
  /** Initiale du jour : L M M J V S D. */
  lettre: string
  statut: 'fait' | 'gel' | 'vide'
  aujourdhui: boolean
}

const LETTRES = ['D', 'L', 'M', 'M', 'J', 'V', 'S']

/** Les 7 derniers jours, aujourd'hui en dernier : validé (100 XP), sauvé par un gel, ou vide. */
export function semaineRecente(now: Date, dayXp: Map<string, number>, frozenDays: string[], goal = 200): WeekDay[] {
  const out: WeekDay[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const key = dayKey(d)
    const statut: WeekDay['statut'] = (dayXp.get(key) ?? 0) >= streakMinXp(goal, key) ? 'fait' : frozenDays.includes(key) ? 'gel' : 'vide'
    out.push({ key, lettre: LETTRES[d.getDay()], statut, aujourdhui: i === 0 })
  }
  return out
}

const NOMS_JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
/** Libellé lu par les lecteurs d'écran pour une case du fil des jours : « jeudi, sauvé par un gel ». */
export function libelleJour(d: WeekDay, allume = true): string {
  const nom = d.aujourdhui ? 'aujourd’hui' : NOMS_JOURS[new Date(`${d.key}T12:00:00`).getDay()]
  const etat = d.aujourdhui && !allume ? 'à valider' : d.statut === 'fait' ? 'série validée' : d.statut === 'gel' ? 'sauvé par un gel' : 'pas de série'
  return `${nom}, ${etat}`
}

/** Bulle de Barza sur la page de série : roumain et traduction. « Șapte zile la rând ! », « două zile », « douăzeci de zile »… */
export function serieMessage(streak: number): { ro: string; fr: string } {
  if (streak <= 1) return { ro: 'Seria începe azi!', fr: 'Ta série commence aujourd’hui. Demain, on vise le 2e jour.' }
  if (streak > 100) return { ro: `${streak} de zile la rând!`, fr: `${streak} jours d’affilée. Demain, on vise le ${streak + 1}e.` }
  const nr = numberRo(streak).replace(/doi/g, 'două').replace(/unu$/, 'una')
  const cap = nr.charAt(0).toUpperCase() + nr.slice(1)
  return { ro: `${cap}${streak >= 20 ? ' de' : ''} zile la rând!`, fr: `${streak} jours d’affilée. Demain, on vise le ${streak + 1}e.` }
}
