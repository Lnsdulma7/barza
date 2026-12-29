// Pages de célébration (v0.28) : quand les montrer, ce qu'elles affichent. Logique pure, testée dans tests/celebration.test.ts.
// VALIDÉ par Léo le 2026-12-16 : page de série « La flamme » en 2 temps (série, puis coffre du jour), l'objectif d'XP tient
// en une ligne sur la page de série s'il tombe dans la même séance et n'a sa propre page que sinon.
import { numberRo } from './minijeu'
import { dayKey, streakMinXp } from './xp'
import { t, type MessageKey } from '../i18n'
import { joursDeSuite, phrase } from './phrases-langue'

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

const lettres = () => t('initialesJours.semaine').split(' ')

/** Les 7 derniers jours, aujourd'hui en dernier : validé (100 XP), sauvé par un gel, ou vide. */
export function semaineRecente(now: Date, dayXp: Map<string, number>, frozenDays: string[], goal = 200, validated?: Set<string>): WeekDay[] {
  const out: WeekDay[] = []
  const initiales = lettres()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const key = dayKey(d)
    const fait = validated ? validated.has(key) : (dayXp.get(key) ?? 0) >= streakMinXp(goal, key)
    const statut: WeekDay['statut'] = fait ? 'fait' : frozenDays.includes(key) ? 'gel' : 'vide'
    out.push({ key, lettre: initiales[d.getDay()], statut, aujourdhui: i === 0 })
  }
  return out
}

const NOMS_JOURS: MessageKey[] = ['filJoursMoteur.dimanche', 'filJoursMoteur.lundi', 'filJoursMoteur.mardi', 'filJoursMoteur.mercredi', 'filJoursMoteur.jeudi', 'filJoursMoteur.vendredi', 'filJoursMoteur.samedi']
/** Libellé lu par les lecteurs d'écran pour une case du fil des jours : « jeudi, sauvé par un gel ». */
export function libelleJour(d: WeekDay, allume = true): string {
  const jour = t(d.aujourdhui ? 'filJoursMoteur.aujourdhui' : NOMS_JOURS[new Date(`${d.key}T12:00:00`).getDay()])
  const etat = t(d.aujourdhui && !allume ? 'filJoursMoteur.aValider' : d.statut === 'fait' ? 'filJoursMoteur.validee' : d.statut === 'gel' ? 'filJoursMoteur.gel' : 'filJoursMoteur.pasDeSerie')
  return t('filJoursMoteur.jourEtat', { jour, etat })
}

/** Bulle de Barza sur la page de série : langue apprise et traduction. « Șapte zile la rând ! », « două zile », « douăzeci de zile »… */
export function serieMessage(streak: number): { ro: string; fr: string } {
  if (streak <= 1) return { ro: phrase('serieDebut'), fr: t('filJoursMoteur.serieDemain') }
  const suite = joursDeSuite(streak)
  if (suite) return { ro: suite, fr: t('filJoursMoteur.serieSuite', { n: streak, suivant: streak + 1 }) }
  if (streak > 100) return { ro: `${streak} de zile la rând!`, fr: t('filJoursMoteur.serieSuite', { n: streak, suivant: streak + 1 }) }
  const nr = numberRo(streak).replace(/doi/g, 'două').replace(/unu$/, 'una')
  const cap = nr.charAt(0).toUpperCase() + nr.slice(1)
  return { ro: `${cap}${streak >= 20 ? ' de' : ''} zile la rând!`, fr: t('filJoursMoteur.serieSuite', { n: streak, suivant: streak + 1 }) }
}
