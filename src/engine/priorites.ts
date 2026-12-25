// Priorités de l'apprenant (page après le bilan du test, demande de Léo du 2026-12-25, option A « Priorités d'abord ») :
// environ les deux tiers des exercices de la session du jour vont à ce qui est coché, le reste tourne comme d'habitude.
// Rien de coché : la session ne change pas. Logique pure, testée dans tests/priorites.test.ts.
import { COMPR_MAX, JOUR_NEW, LISTENING_KINDS, type JourEx } from './jour'

export const PRIORITES = ['lecture', 'ecoute', 'ecrit', 'oral', 'gram', 'conj', 'vocab'] as const
export type Priorite = (typeof PRIORITES)[number]

/** Part des exercices réservée aux priorités. */
export const PART_PRIORITES = 2 / 3

/** Types d'exercices des mots du jour qui servent chaque priorité. Grammaire et conjugaison ont leurs propres questions. */
const KINDS: Partial<Record<Priorite, JourEx['kind'][]>> = {
  lecture: ['trous', 'paires'],
  ecoute: ['ecoute', 'dictee'],
  ecrit: ['taper', 'ordre', 'dictee'],
  vocab: ['paires', 'qcm-prod', 'taper', 'ecoute', 'trous'],
}

/** Priorités qui changent la session aujourd'hui : l'oral attend la formule payante. */
export function actives(prios: readonly Priorite[] | undefined): Priorite[] {
  return PRIORITES.filter((p) => p !== 'oral' && !!prios?.includes(p))
}

export interface Budget { fresh: number; compr: number; exercises: number }

/** Vocabulaire : un mot nouveau de plus. Compréhension écrite : toutes les questions sur la scène, à temps égal. */
export function focusBudget<B extends Budget>(budget: B, prios: readonly Priorite[] | undefined): B {
  const p = actives(prios)
  const fresh = p.includes('vocab') ? Math.min(JOUR_NEW, budget.fresh + 1) : budget.fresh
  const compr = p.includes('lecture') ? Math.max(budget.compr, COMPR_MAX) : budget.compr
  // Une question de compréhension dure environ un demi-exercice.
  const exercises = budget.exercises - Math.floor((compr - budget.compr) / 2)
  return { ...budget, fresh, compr, exercises }
}

/** Nombre de questions de grammaire et de conjugaison à préparer pour une session de `count` exercices. */
export function ruleSlots(count: number, prios: readonly Priorite[] | undefined): { gram: number; conj: number } {
  const p = actives(prios)
  const rules = p.filter((x) => x === 'gram' || x === 'conj')
  if (!rules.length) return { gram: 0, conj: 0 }
  const total = Math.max(rules.length, Math.round((count * PART_PRIORITES * rules.length) / p.length))
  const gram = rules.includes('gram') ? Math.ceil(total / rules.length) : 0
  return { gram, conj: rules.includes('conj') ? total - gram : 0 }
}

/** Candidats à demander au générateur pour avoir de quoi choisir. */
export const candidateCount = (count: number) => count * 3

/**
 * Compose les `count` exercices : les questions de grammaire et de conjugaison cochées (`rules`), puis les exercices des
 * mots du jour, ceux des priorités d'abord. À type égal, les mots les moins travaillés passent devant.
 */
export function mixExercises(candidates: JourEx[], rules: JourEx[], count: number, prios: readonly Priorite[] | undefined, canListen: boolean): JourEx[] {
  const p = actives(prios)
  const pool = canListen ? candidates : candidates.filter((e) => !LISTENING_KINDS.includes(e.kind))
  const wanted = new Set(p.flatMap((x) => KINDS[x] ?? []))
  const kept = rules.slice(0, count)
  const words = count - kept.length
  const prioKinds = p.filter((x) => !!KINDS[x]).length
  const wantedSlots = prioKinds ? Math.max(0, Math.round(count * PART_PRIORITES) - kept.length) : 0

  const chosen = new Set<JourEx>()
  const used = new Map<string, number>()
  const load = (e: JourEx) => (e.kind === 'paires' ? 0 : (used.get(e.itemId) ?? 0))
  // Jamais deux fois le même type d'exercice sur le même mot.
  const id = (e: JourEx) => `${e.kind}|${e.kind === 'paires' ? '' : e.itemId}`
  const taken = new Set<string>()
  const take = (from: JourEx[], n: number) => {
    for (; n > 0 && chosen.size < words; n--) {
      // Une seule série de paires par session.
      const free = from.filter((e) => !taken.has(id(e)))
      if (!free.length) return
      const next = free.reduce((best, e) => (load(e) < load(best) ? e : best))
      chosen.add(next)
      taken.add(id(next))
      if (next.kind !== 'paires') used.set(next.itemId, load(next) + 1)
    }
  }
  const preferred = pool.filter((e) => wanted.has(e.kind))
  take(preferred, wantedSlots)
  take(pool.filter((e) => !wanted.has(e.kind)), words - chosen.size)
  take(preferred, words - chosen.size)

  // Les questions de règle sont réparties entre les exercices de mots.
  const out = pool.filter((e) => chosen.has(e))
  const step = (out.length + 1) / (kept.length + 1)
  kept.forEach((r, i) => out.splice(Math.min(out.length, Math.round(step * (i + 1)) + i), 0, r))
  return out
}
