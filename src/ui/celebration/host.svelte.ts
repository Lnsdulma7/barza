// Pages de célébration (série, objectif, dégel) : une seule porte d'entrée, appelée par la fin de session (XpFin)
// et par l'observateur de l'App (série validée en quittant un exercice avant la fin). Chaque page n'est montrée qu'une fois par jour.
import { loadDegel, markDegel } from '../../db/degel-data'
import { degelAJouer, type DegelVariante } from '../../engine/degel'
import { celebrationsFor } from '../../engine/celebration'
import { dayKey } from '../../engine/xp'
import type { XpContext } from '../../db/xp-data'

const APRES_TEST = 'barza.celeb.apresTest'
const testEnAttente = () => { try { return sessionStorage.getItem(APRES_TEST) === '1' } catch { return false } }

export const celeb = $state<{
  apresTest: boolean
  /** `degel` : la page de série s'ouvre sous la glace, qui se brise sur elle (une seule page, jamais deux). */
  page?: { serie: boolean; objectif: boolean; before: number; degel?: { variante: DegelVariante; jours: number } }
}>({ apresTest: testEnAttente() })

const key = (day: string, k: string) => `barza.celeb.${day}.${k}`
const seen = (day: string, k: string) => { try { return localStorage.getItem(key(day, k)) === '1' } catch { return false } }
const mark = (day: string, k: string) => { try { localStorage.setItem(key(day, k), '1') } catch { /* stockage indisponible */ } }

/** Le test de niveau vient de valider la série : la page est due (gardé aussi si l'appli redémarre pour changer de langue). */
export function feterTest(): void {
  try { sessionStorage.setItem(APRES_TEST, '1') } catch { /* stockage indisponible */ }
  celeb.apresTest = true
}

/** Montre la page due après le test, une seule fois par jour comme les autres. */
export async function montrerFeteTest(xp: XpContext, now = new Date()): Promise<void> {
  try { sessionStorage.removeItem(APRES_TEST) } catch { /* stockage indisponible */ }
  const day = dayKey(now)
  if (!seen(day, 'serie')) {
    mark(day, 'serie')
    celeb.page = { serie: true, objectif: false, before: 0, degel: await degelDuJour(xp, day) }
  }
  celeb.apresTest = false
}

/** Dégel (v0.41) : la série vient d'être validée après un gel, la glace se brise sur la page « La flamme ». */
async function degelDuJour({ streak }: XpContext, day: string): Promise<{ variante: DegelVariante; jours: number } | undefined> {
  if (streak.yesterday !== 'gel') return
  try {
    const d = await loadDegel(day)
    const jours = degelAJouer(streak, true, d.dejaJoue)
    if (!jours) return
    await markDegel(day)
    return { variante: d.variante, jours }
  } catch (err) { console.error('Dégel : lecture impossible', err) }
}

/** Y a-t-il une page à montrer aujourd'hui ? (sans rien marquer) */
export function enAttente(xp: Pick<XpContext, 'today' | 'goal' | 'streakMin'>, now = new Date()): boolean {
  const day = dayKey(now)
  const serie = xp.today >= xp.streakMin && !seen(day, 'serie')
  const objectif = xp.goal > 0 && xp.today >= xp.goal && !seen(day, 'objectif')
  return serie || objectif
}

/** Montre les pages dues. `before` : XP du jour avant la séance (sert à l'animation de la jauge ; 0 si inconnu). */
export async function declencher(xp: XpContext, before: number): Promise<void> {
  if (celeb.page) return
  const day = dayKey(new Date())
  const c = celebrationsFor(before, xp.today, xp.goal)
  const serie = c.serie && !seen(day, 'serie')
  const objectif = c.objectif && !seen(day, 'objectif')
  if (serie) mark(day, 'serie')
  if (objectif) mark(day, 'objectif')
  if (!(serie || objectif)) return
  const degel = serie ? await degelDuJour(xp, day) : undefined
  // Objectif seul (la série était déjà fêtée) : la jauge repart de la moitié, pas de zéro.
  celeb.page = { serie, objectif, degel, before: serie ? before : Math.max(before, Math.min(xp.goal, xp.streakMin)) }
}
