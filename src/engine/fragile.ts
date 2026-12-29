// Fragilité d'une carte : sert à choisir quoi retravailler en premier. Logique pure, testée dans tests/jour-efficacite.test.ts.
import type { StoredCard } from './srs'
import { retrievability } from './xp'

const DAY = 86_400_000

/** Probabilité estimée de se souvenir de la carte maintenant (1 = sûr). Plus c'est bas, plus la carte est fragile. */
export function recallChance(card: StoredCard, now: Date): number {
  if (!card.lastReview) return 1
  return retrievability(Math.max(0, (now.getTime() - card.lastReview.getTime()) / DAY), card.stability)
}

/** Cartes les plus fragiles d'abord : points faibles, puis plus faible chance de rappel (à égalité, la plus en retard). */
export function fragileFirst(cards: StoredCard[], now: Date): StoredCard[] {
  return [...cards].sort((a, b) =>
    Number(b.leech) - Number(a.leech) || recallChance(a, now) - recallChance(b, now) || a.due.getTime() - b.due.getTime())
}
