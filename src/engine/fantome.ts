// Défi fantôme (v0.15, lot 16 VALIDÉ le 2026-12-11) : le fantôme rejoue ton record sur ce type d'exercice
// (VALIDÉ : record, pas la dernière séance), question par question. Pas de fantôme en révisions FSRS (pas de chrono).
// Logique pure, testée dans tests/fantome.test.ts.
import { lazyObject, msg } from '../i18n/lazy'

export interface AttemptLite { itemId: string; exercise: string; correct: boolean; at: Date }

/** Bonnes réponses cumulées, premier essai par question (une question reposée après correction ne compte pas). */
export function trajectory(attempts: AttemptLite[]): number[] {
  const seen = new Set<string>()
  const out: number[] = []
  let ok = 0
  for (const a of [...attempts].sort((x, y) => x.at.getTime() - y.at.getTime())) {
    const k = `${a.exercise}|${a.itemId}`
    if (seen.has(k)) continue
    seen.add(k)
    if (a.correct) ok++
    out.push(ok)
  }
  return out
}

/** Ce que le fantôme avait après `n` questions (il s'arrête à la fin de son record). */
export function ghostAt(theirs: number[], n: number): number {
  if (n <= 0 || !theirs.length) return 0
  return theirs[Math.min(n, theirs.length) - 1]
}

export type Duel = 1 | 0 | -1

export function duel(me: number, ghost: number): Duel {
  return me > ghost ? 1 : me < ghost ? -1 : 0
}

export const DUEL_TEXT: Record<Duel, string> = lazyObject({
  1: () => msg('rappelsMoteur.duel.devant'),
  0: () => msg('rappelsMoteur.duel.egalite'),
  [-1]: () => msg('rappelsMoteur.duel.derriere'),
})

/** Bandeau « question par question » de fin d'exercice : true = devant ou à égalité. */
export function strip(mine: number[], theirs: number[]): boolean[] {
  return mine.map((m, i) => m >= ghostAt(theirs, i + 1))
}

/** Nombre de questions où tu es resté devant ou à égalité avant de passer derrière (toutes si jamais derrière). */
export function aheadUntil(mine: number[], theirs: number[]): number {
  const i = strip(mine, theirs).indexOf(false)
  return i < 0 ? mine.length : i
}
