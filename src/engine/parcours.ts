// Parcours d'entrée (planche parcours4) : logique pure des écrans « niveau ressenti », « raisons », « encouragement »,
// « ce que ça représente » et « promesse ». Les textes sont dans i18n (`parcours.*`) ; ici on ne choisit que des clés.
import { oralOuvert } from './offre'
import { planMinutes } from './minutes'
import { RAISONS, type Raison, type Ressenti } from './placement'

/** Raison choisie à l'écran 3 : les sept raisons du test, plus « Autre raison » (sans effet sur le test). */
export type RaisonChoix = Raison | 'autre'
export const RAISON_CHOIX: readonly RaisonChoix[] = [...RAISONS, 'autre']
/** Ordre d'affichage de l'écran 3 (planche parcours4). */
export const RAISONS_ORDRE: readonly RaisonChoix[] = ['famille', 'travail', 'voyage', 'etudes', 'installer', 'culture', 'plaisir', 'autre']

export const RESSENTIS: readonly Ressenti[] = [0, 1, 2, 3, 4, 5]

/** Bande de niveau pour les promesses : « Je débute / quelques mots », « conversation simple », « sujets variés et plus ». */
export type Bande = 'debut' | 'a2' | 'b1'
export function bandeDe(r: Ressenti): Bande {
  return r <= 2 ? 'debut' : r === 3 ? 'a2' : 'b1'
}

/** Les raisons du test : « Autre raison » ne choisit aucune question. */
export function raisonsDuTest(choix: readonly RaisonChoix[]): Raison[] {
  return choix.filter((r): r is Raison => r !== 'autre')
}

// ——— Écran 4 : encouragement ———

/** Paires de raisons qui ont leur phrase à elles (clé = les deux raisons dans l'ordre alphabétique). */
export const PAIRES = ['culture-voyage', 'etudes-travail', 'famille-travail', 'famille-voyage', 'installer-travail'] as const
export type Paire = (typeof PAIRES)[number]
export const VARIANTES_PAR_RAISON = 3

export type Encouragement =
  | { kind: 'une'; raison: RaisonChoix; variante: number }
  | { kind: 'paire'; paire: Paire; a: RaisonChoix; b: RaisonChoix }
  | { kind: 'modele'; a: Raison; b: Raison }
  | { kind: 'beaucoup'; a: Raison; b: Raison }

export function cleDePaire(a: RaisonChoix, b: RaisonChoix): string {
  return [a, b].sort().join('-')
}

/**
 * Phrase d'encouragement selon les raisons choisies : 3 phrases par raison (tirées au hasard), une phrase dédiée pour
 * les paires fréquentes, un modèle pour les autres paires, un message commun à partir de 3 raisons.
 * `rng` est injecté pour les tests.
 */
export function encouragement(choix: readonly RaisonChoix[], rng: () => number = Math.random): Encouragement {
  const liste = RAISONS_ORDRE.filter((r) => choix.includes(r))
  const variante = Math.min(VARIANTES_PAR_RAISON - 1, Math.floor(rng() * VARIANTES_PAR_RAISON))
  if (liste.length === 0) return { kind: 'une', raison: 'autre', variante }
  if (liste.length === 1) return { kind: 'une', raison: liste[0], variante }
  const vraies = raisonsDuTest(liste)
  if (liste.length === 2) {
    const cle = cleDePaire(liste[0], liste[1])
    const paire = PAIRES.find((p) => p === cle)
    if (paire) return { kind: 'paire', paire, a: liste[0], b: liste[1] }
    if (vraies.length === 2) return { kind: 'modele', a: vraies[0], b: vraies[1] }
    return { kind: 'une', raison: vraies[0], variante }
  }
  return vraies.length >= 2 ? { kind: 'beaucoup', a: vraies[0], b: vraies[1] } : { kind: 'une', raison: liste[0], variante }
}

// ——— Écran 6 : ce que ça représente ———

export interface Semaine { mots: number; scenes: number; phrases: number }

/** Chiffres de la semaine, tirés du moteur de répartition des minutes (jamais saisis à la main) : mots nouveaux et répliques × 7 jours. */
export function semaine(minutes: number): Semaine {
  const p = planMinutes(minutes)
  return { mots: p.fresh * 7, scenes: 7, phrases: p.parlerLines * 7 }
}

// ——— Écran 7 : promesse ———

export type Capacite = Raison | 'ecoute' | 'oral' | 'lecture'
// L'oral fermé (engine/offre.ts), on ne le promet pas : la culture prend la dernière place libre.
const complements = (): readonly Capacite[] => (oralOuvert() ? ['ecoute', 'oral', 'lecture'] : ['ecoute', 'lecture', 'culture'])
export const CAPACITES: readonly Capacite[] = [...new Set<Capacite>([...RAISONS, 'ecoute', 'lecture', 'culture', 'oral'])]

/**
 * Trois capacités « dans un mois, tu pourras… » : celles des (deux premières) raisons choisies, complétées par l'écoute,
 * la lecture puis la culture. Chacune a trois formulations selon la bande de niveau (jamais plus que ce que le niveau ressenti
 * suppose déjà acquis).
 */
export function capacites(choix: readonly RaisonChoix[]): Capacite[] {
  const siennes = raisonsDuTest(RAISONS_ORDRE.filter((r) => choix.includes(r))).slice(0, 2)
  return [...new Set<Capacite>([...siennes, ...complements()])].slice(0, 3)
}
