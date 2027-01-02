// Premiers mots du pur débutant (« jamais pratiqué ») : trois mots à découvrir, puis trois questions pour les retrouver.
// Logique pure : le choix des mots dans le pack « Salutations » A1 de la langue apprise et des fausses réponses. Testée.
import type { LangCode } from './langs'

/** Ce qu'il faut d'un élément de pack pour cet exercice. */
export interface MotPack {
  type?: string
  text?: string
  ruby?: string
  deprecated?: boolean
  [champ: string]: unknown
}
export interface Mot { text: string; ruby?: string; sens: string }
export interface QuestionMot { mot: Mot; choix: string[] }
export interface Decouverte { mots: Mot[]; questions: QuestionMot[] }

export const NB_MOTS = 3
/** Un mot court : il se lit d'un coup d'œil et se retient mieux. */
const LONGUEUR_MAX = 14

/** Le sens dans la langue de l'interface : sa propre glose, à défaut l'anglais, en dernier recours le français (pas encore de glose `ro` pour l'anglais appris). */
export function glose(item: MotPack, ui: string): string | undefined {
  const chaine = ui === 'fr' ? ['fr'] : ui === 'en' || ui === 'ro' ? ['en', 'fr'] : [ui, 'en', 'fr']
  for (const l of chaine) {
    const v = item[l]
    if (typeof v === 'string' && v) return v
  }
  return undefined
}

/** « bonjour (en journée) » → « bonjour » : la nuance entre parenthèses ne sert pas à un premier mot. */
export const courte = (g: string): string => g.replace(/\s*[(（].*?[)）]/g, '').split(/[;,]/)[0].trim()

const mots = (g: string): Set<string> => new Set(g.toLowerCase().split(/[^\p{L}]+/u).filter((m) => m.length > 2))
const partage = (a: Set<string>, b: Set<string>): boolean => [...a].some((m) => b.has(m))

/** Les éléments utilisables, dans l'ordre du pack : courts, avec un sens dans la langue de l'interface. */
export function candidats(items: readonly MotPack[], ui: string): Mot[] {
  const out: Mot[] = []
  for (const it of items) {
    if (it.deprecated || (it.type !== 'vocab' && it.type !== 'phrase') || !it.text || it.text.length > LONGUEUR_MAX) continue
    const g = glose(it, ui)
    const sens = g ? courte(g) : ''
    if (sens) out.push({ text: it.text, ruby: it.ruby, sens })
  }
  return out
}

/**
 * Trois mots de sens bien distincts (pas « bonjour » puis « bonjour, le matin »), puis trois questions à trois choix
 * (les trois mots), dans un autre ordre. `rng` est injecté pour les tests. Moins de trois mots distincts : pas d'exercice (`null`).
 */
export function preparerDecouverte(items: readonly MotPack[], ui: string, rng: () => number = Math.random): Decouverte | null {
  const tous = candidats(items, ui)
  const choisis: Mot[] = []
  for (const m of tous) {
    if (choisis.length === NB_MOTS) break
    if (choisis.some((c) => partage(mots(c.sens), mots(m.sens)))) continue
    choisis.push(m)
  }
  if (choisis.length < NB_MOTS) return null
  const melange = <T>(l: readonly T[]): T[] => l.map((x) => [rng(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x)
  // Les choix sont les trois mots qu'on vient de voir : sens distincts par construction (un faux ami comme « au revoir » / « à la
  // prochaine » rendrait la question ambiguë), et c'est bien ce qu'on vient d'apprendre qu'on retrouve.
  const questions = melange(choisis).map((mot) => ({ mot, choix: melange(choisis.map((c) => c.sens)) }))
  return { mots: choisis, questions }
}

/** Nom du fichier du pack « Salutations » : le roumain garde le sien, une langue sans pack n'a pas d'exercice. */
export function fichierSalutations(lang: LangCode, fichiers: readonly string[]): string | undefined {
  return fichiers.find((f) => (lang === 'ro' ? /\/core\.a1\.salutari\.json$/.test(f) : new RegExp(`/${lang}\\.core\\.a1\\.salutations[^/]*\\.json$`).test(f)))
}
