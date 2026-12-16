// « Un mot de chez nous » (accueil) : un mot moldave (marqué MD) par jour, choisi par la date.
// Pas d'XP, pas de score : c'est une lecture. Logique pure, testée dans tests/motdujour.test.ts.
import type { VocabItem } from './content-types'

/** Mots candidats : vocabulaire marqué MD, avec une phrase d'exemple. */
export function motsMD(items: Iterable<{ type: string }>): VocabItem[] {
  const out: VocabItem[] = []
  for (const i of items) {
    const v = i as VocabItem
    if (v.type === 'vocab' && v.md?.note && v.examples?.length && !v.deprecated) out.push(v)
  }
  return out.sort((a, b) => a.id.localeCompare(b.id))
}

function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Le mot du jour : le même toute la journée, qui change d'un jour à l'autre. `key` = jour local (« 2026-12-16 »). */
export function motDuJour(mots: VocabItem[], key: string): VocabItem | undefined {
  if (!mots.length) return undefined
  return mots[hash(key) % mots.length]
}
