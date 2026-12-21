// Rattrapage après la mise à niveau vers le schéma 3 (Storklang v1).
// Un onglet resté ouvert sur l'ancienne version peut encore écrire avec les anciens noms
// (`#ro-fr`, `qcm-fr-ro`…) dans la base déjà convertie : Dexie 4 la rouvre en silence.
// Pendant REPAIR_DAYS après la mise à niveau, chaque ouverture repasse donc les fonctions de
// migrations.ts sur les lignes concernées. Sans effet quand il n'y a rien à corriger.
// Passé ce délai, la copie de sécurité est supprimée et le rattrapage s'arrête.
import type { Transaction } from 'dexie'
import { attemptToV3, cardToV3, errorToV3, neutralExercise, reviewToV3, settingsToV3 } from './migrations'

export const REPAIR_DAYS = 30
export const SAFETY_COPY_ID = 'avant-schema-3'

type Row = Record<string, unknown>
const LEGACY = /#(ro-fr|fr-ro)$/
const time = (d: unknown) => (d instanceof Date ? d.getTime() : 0)

/** Des deux versions d'une même carte, garde la plus avancée (dernière révision, puis nombre de révisions). */
export function pickCard(a: Row, b: Row): Row {
  const ta = time(a.lastReview), tb = time(b.lastReview)
  if (ta !== tb) return ta > tb ? a : b
  return Number(a.reps ?? 0) >= Number(b.reps ?? 0) ? a : b
}

/** Fusionne deux lignes du journal d'erreurs qui désignent la même erreur. */
export function mergeError(a: Row, b: Row): Row {
  const latest = time(a.lastAt) >= time(b.lastAt) ? a : b
  return { ...latest, count: Number(a.count ?? 0) + Number(b.count ?? 0) }
}

/** Renvoie le nombre de lignes corrigées. */
export async function repairLegacyNames(tx: Transaction, now = new Date()): Promise<number> {
  const copy = (await tx.table('copies').get(SAFETY_COPY_ID)) as { at: Date } | undefined
  if (!copy) return 0
  if (now.getTime() - copy.at.getTime() > REPAIR_DAYS * 86_400_000) {
    await tx.table('copies').delete(SAFETY_COPY_ID)
    return 0
  }
  let fixed = 0

  const cards = tx.table('cards')
  for (const legacy of (await cards.filter((c: Row) => LEGACY.test(String(c.id))).toArray()) as Row[]) {
    const next = cardToV3(legacy)
    const current = (await cards.get(next.id as string)) as Row | undefined
    await cards.delete(legacy.id as string)
    await cards.put(current ? pickCard(current, next) : next)
    fixed++
  }

  fixed += await tx.table('reviewLog').filter((r: Row) => LEGACY.test(String(r.cardId))).modify((r: Row) => { Object.assign(r, reviewToV3(r)) })
  fixed += await tx.table('attempts').filter((a: Row) => neutralExercise(String(a.exercise)) !== a.exercise).modify((a: Row) => { Object.assign(a, attemptToV3(a)) })

  const errors = tx.table('errors')
  const oldErrors = (await errors.filter((e: Row) => errorToV3(e).id !== e.id || errorToV3(e).kind !== e.kind).toArray()) as Row[]
  for (const legacy of oldErrors) {
    const next = errorToV3(legacy)
    const current = (await errors.get(next.id as string)) as Row | undefined
    await errors.delete(legacy.id as string)
    await errors.put(current && current !== legacy ? mergeError(current, next) : next)
    fixed++
  }

  const settings = tx.table('settings')
  for (const s of (await settings.toArray()) as Row[]) {
    const kinds = (s.quiz as { kinds?: unknown[] } | undefined)?.kinds ?? []
    if (!('voiceURI' in s) && kinds.every((k) => typeof k !== 'string' || neutralExercise(k) === k)) continue
    // L'ancien code a pu réécrire `voiceURI` : elle prime sur la voix rangée par langue.
    await settings.put(settingsToV3({ ...s, voices: { ...(s.voices as Row | undefined) } }))
    fixed++
  }
  return fixed
}

