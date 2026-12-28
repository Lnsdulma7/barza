// Rappel actif dans Réviser : on produit la réponse avant de la voir, puis la note est suggérée.
// Logique pure, testée dans tests/recall.test.ts.
import { Rating } from 'ts-fsrs'
import type { CardItem } from './packs'
import { acceptedForms, gradeText, normalize, type Verdict } from './quiz'
import type { Direction, Grade } from './srs'

/**
 * Petits mots d'ouverture qu'on peut omettre ou ajouter sans changer la réponse (« le père » = « père », « to eat » = « eat »).
 * Le glose suit la langue de l'interface : articles français, anglais et allemands. Frontière de mot obligatoire (« laver » reste « laver »).
 */
const LEAD = /^(?:(?:le|la|les|un|une|des|du|the|an|a|to|der|die|das|ein|eine)\s+|(?:l|d|s)'\s*)/

/** Mise en forme avant comparaison : œ → oe, traits d'union → espaces, petit mot d'ouverture retiré. */
function core(s: string): string {
  const n = normalize(s.replace(/œ/gi, 'oe').replace(/[-‐‑]/g, ' '))
  return n.replace(LEAD, '').trim() || n
}

/** Formes acceptées pour un glose : chaque alternative (séparée par ; / ,), avec ou sans ses parenthèses. */
export function acceptedFr(fr: string): string[] {
  const whole = fr.replace(/\([^)]*\)/g, ' ').trim()
  return [...new Set([fr, whole, ...whole.split(/[;/,]/)].map((p) => p.trim()).filter(Boolean))]
}

/** Réponses acceptées dans la langue apprise : le texte, ses variantes (« a merge » accepte « merge ») et les formes « on dit aussi ». */
export function acceptedTarget(item: CardItem): string[] {
  return [item.text, ...(item.alt ?? []).map((a) => a.text)].flatMap(acceptedForms)
}

/**
 * Correction de la réponse tapée. `rec` : le mot appris est montré, on tape sa traduction ; `prod` : l'inverse.
 * Les petits mots d'ouverture sont ignorés des deux côtés, et œ / traits d'union sont tolérés.
 */
export function recallVerdict(direction: Direction, item: CardItem, typed: string): Verdict {
  const accepted = direction === 'rec' ? acceptedFr(item.fr) : acceptedTarget(item)
  const exact = gradeText(typed, accepted)
  if (exact !== 'faux') return exact
  return gradeText(core(typed), accepted.map(core))
}

/**
 * Note suggérée pour la révision : juste = Bien, presque (diacritiques manquants) = Difficile, faux ou « je ne sais pas » = À revoir.
 * Jamais « Facile » d'office : seul l'apprenant peut le décider, via « Changer la note ».
 */
export function suggestedGrade(verdict: Verdict): Grade {
  return verdict === 'juste' ? Rating.Good : verdict === 'presque' ? Rating.Hard : Rating.Again
}
