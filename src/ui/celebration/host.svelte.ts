// Pages de célébration (série, objectif, dégel) : une seule porte d'entrée, appelée par la fin de session (XpFin)
// et par l'observateur de l'App (série validée en quittant un exercice avant la fin). Chaque page n'est montrée qu'une fois par jour.
import { loadDegel, markDegel } from '../../db/degel-data'
import { degelAJouer, type DegelVariante } from '../../engine/degel'
import { celebrationsFor } from '../../engine/celebration'
import { dayKey } from '../../engine/xp'
import type { XpContext } from '../../db/xp-data'

export const celeb = $state<{
  degel?: { variante: DegelVariante; jours: number; streak: number }
  page?: { serie: boolean; objectif: boolean; before: number }
}>({})

const key = (day: string, k: string) => `barza.celeb.${day}.${k}`
const seen = (day: string, k: string) => { try { return localStorage.getItem(key(day, k)) === '1' } catch { return false } }
const mark = (day: string, k: string) => { try { localStorage.setItem(key(day, k), '1') } catch { /* stockage indisponible */ } }

/** Y a-t-il une page à montrer aujourd'hui ? (sans rien marquer) */
export function enAttente(xp: Pick<XpContext, 'today' | 'goal' | 'streakMin'>, now = new Date()): boolean {
  const day = dayKey(now)
  const serie = xp.today >= xp.streakMin && !seen(day, 'serie')
  const objectif = xp.goal > 0 && xp.today >= xp.goal && !seen(day, 'objectif')
  return serie || objectif
}

/** Montre les pages dues. `before` : XP du jour avant la séance (sert à l'animation de la jauge ; 0 si inconnu). */
export async function declencher(xp: XpContext, before: number): Promise<void> {
  if (celeb.page || celeb.degel) return
  const day = dayKey(new Date())
  const c = celebrationsFor(before, xp.today, xp.goal)
  const serie = c.serie && !seen(day, 'serie')
  const objectif = c.objectif && !seen(day, 'objectif')
  if (serie) mark(day, 'serie')
  if (objectif) mark(day, 'objectif')
  if (!(serie || objectif)) return
  const streak = xp.streak
  // Dégel (v0.41) : la série vient d'être validée après un gel, la glace se brise juste avant « La flamme ».
  if (serie && streak.yesterday === 'gel') {
    try {
      const d = await loadDegel(day)
      const jours = degelAJouer(streak, true, d.dejaJoue)
      if (jours) { celeb.degel = { variante: d.variante, jours, streak: streak.streak }; await markDegel(day) }
    } catch (err) { console.error('Dégel : lecture impossible', err) }
  }
  // Objectif seul (la série était déjà fêtée) : la jauge repart de la moitié, pas de zéro.
  celeb.page = { serie, objectif, before: serie ? before : Math.max(before, Math.min(xp.goal, xp.streakMin)) }
}
