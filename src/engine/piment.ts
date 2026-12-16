// Objets « piment » (v0.16.3, VALIDÉ par Léo le 2026-12-12) : ils rendent un exercice plus dur et rapportent plus
// d'XP sur chaque bonne réponse. Logique pure, testée dans tests/piment.test.ts.
// - sablier : un chrono par question, SERRÉ = 1,5 × la cible du rythme (QCM 9 s, à taper 22 s, grammaire 18 s,
//   case de conjugaison 8 s, autre conjugaison 10 s ; la voix ne compte pas). Temps écoulé = erreur normale
//   (-1 cœur, sauf bouclier ou fer à cheval). +50 % d'XP ;
// - ardei iute : tout à taper (pas de QCM), +50 % ;
// - clochette : voix seule, le mot roumain n'est pas écrit, +30 % ;
// - aiguille : diacritiques exigés, « presque juste » compte faux, +30 % ;
// - miroir : tout dans le sens français → roumain, +30 %.
// Les bonus s'additionnent, plafond +100 %. Ils se choisissent avant la 1re réponse, jamais en boss.
import { buildQuestion, kindsFor, type Question, type QuizKind, type Rng, type Verdict } from './quiz'
import type { CardItem } from './packs'

export type PimentId = 'sablier' | 'ardei' | 'clochette' | 'aiguille' | 'miroir'
export const PIMENT_IDS: PimentId[] = ['sablier', 'ardei', 'clochette', 'aiguille', 'miroir']
export const PIMENT_PCT: Record<PimentId, number> = { sablier: 50, ardei: 50, clochette: 30, aiguille: 30, miroir: 30 }
export const PIMENT_CAP = 100

/** Où chaque piment a un sens : le quiz de vocabulaire a tout ; grammaire et conjugaison, sablier et aiguille. */
export type PimentPlace = 'quiz' | 'grammaire' | 'conjugaison'
export const PIMENT_PLACES: Record<PimentId, PimentPlace[]> = {
  sablier: ['quiz', 'grammaire', 'conjugaison'],
  ardei: ['quiz'],
  clochette: ['quiz'],
  aiguille: ['quiz', 'grammaire', 'conjugaison'],
  miroir: ['quiz'],
}

/** La clochette (roumain écouté → français) ne va ni avec l'ardei (tout à taper) ni avec le miroir (français → roumain). */
const CLASH: [PimentId, PimentId][] = [['clochette', 'ardei'], ['clochette', 'miroir']]
export function clashes(a: PimentId, b: PimentId): boolean {
  return CLASH.some(([x, y]) => (x === a && y === b) || (x === b && y === a))
}

export function boostPct(active: Iterable<PimentId>): number {
  let n = 0
  for (const k of active) n += PIMENT_PCT[k]
  return Math.min(PIMENT_CAP, n)
}

/** Temps du sablier (ms) pour un type d'exercice (1,5 × la cible du rythme, arrondi à la seconde annoncée). */
export function sablierMs(exercise: string): number {
  if (exercise.startsWith('qcm')) return 9000
  if (exercise === 'taper' || exercise === 'trous' || exercise === 'ordre') return 22000
  if (exercise.startsWith('gram:')) return 18000
  if (exercise.startsWith('conj-tableau:')) return 8000
  if (exercise.startsWith('conj-')) return 10000
  return 18000
}

/** Aiguille : « presque juste » (diacritiques manquants) devient faux. */
export function strictVerdict(v: Verdict, aiguille: boolean): Verdict {
  return aiguille && v === 'presque' ? 'faux' : v
}

/** Types de questions permis par les piments actifs (undefined : pas de contrainte). */
export function allowedKinds(active: Iterable<PimentId>): QuizKind[] | undefined {
  let kinds: QuizKind[] | undefined
  const keep = (list: QuizKind[]) => { kinds = (kinds ?? list).filter((k) => list.includes(k)) }
  for (const p of active) {
    if (p === 'ardei') keep(['taper', 'trous', 'ordre'])
    if (p === 'miroir') keep(['qcm-fr-ro', 'taper', 'ordre'])
    if (p === 'clochette') keep(['qcm-ro-fr'])
  }
  return kinds
}

/**
 * Refait les questions pas encore posées dont le type n'est plus permis, sur le même mot.
 * Un mot qui n'a aucun type permis garde sa question (il n'y en a pas d'autre).
 */
export function respin(questions: Question[], pool: CardItem[], kinds: QuizKind[], rng: Rng): Question[] {
  const byId = new Map(pool.map((it) => [it.id, it]))
  return questions.map((q) => {
    if (kinds.includes(q.kind)) return q
    const item = byId.get(q.itemId)
    if (!item) return q
    const ok = kindsFor(item, pool).filter((k) => kinds.includes(k))
    if (!ok.length) return q
    return buildQuestion(item, ok[Math.floor(rng() * ok.length)], pool, rng, q.key)
  })
}

// ————— État de l'exercice en cours (lu à l'enregistrement des réponses, comme le chrono) —————

let current = 0
export const piment = {
  /** Bonus actif (%) de l'exercice en cours ; 0 hors piment. */
  set(pct: number) { current = pct },
  get(): number { return current },
  clear() { current = 0 },
}

/** Champ `boost` d'une tentative : seulement sur une bonne réponse sous piment. */
export function boostField(verdict: Verdict, pct = piment.get()): { boost?: number } {
  return verdict !== 'faux' && pct > 0 ? { boost: pct } : {}
}
