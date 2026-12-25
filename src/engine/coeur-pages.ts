// Pages « regagner un cœur » (v0.45, règles choisies par Léo le 2026-12-18). À la sortie d'un exercice, si l'on a moins de 3 cœurs,
// une page plein écran propose le Jeu du jour de Vulpita (+2 cœurs). Storklang v3 : plus de jeu bonus ; la page s'ouvre à MOINS de 3 cœurs.
// - une seule page par sortie d'exercice, et jamais deux sorties d'affilée ;
// - chaque jeu ne reçoit sa page qu'une fois par jour ;
// - jamais à la sortie d'un jeu (seuls les exercices comptent) ;
// - la page passe avant la suggestion de fin de session.
// Logique pure, testée dans tests/coeur-pages.test.ts.
import { gameFor, type MiniGame } from './minijeu'

export const PAGE_MAX_COEURS = 2
export type PageGame = MiniGame

export interface PageMemory {
  day: string
  /** Jeux qui ont déjà eu leur page aujourd'hui. */
  shown: PageGame[]
  /** La sortie d'exercice précédente a montré une page. */
  last: boolean
}

export interface PageCtx {
  day: string
  /** Cœurs au moment de la sortie (après les cœurs éventuellement rendus). */
  count: number
  jeuAvailable: boolean
  /** Mode « sans écoute ni oral » : le Marché remplace la vendange. */
  silent?: boolean
}

export const freshMemory = (day: string): PageMemory => ({ day, shown: [], last: false })

/** Décide de la page à montrer à cette sortie d'exercice, et renvoie la mémoire mise à jour. */
export function choisirPage(ctx: PageCtx, memory: PageMemory | undefined): { game: PageGame | null; memory: PageMemory } {
  const m = memory && memory.day === ctx.day ? memory : freshMemory(ctx.day)
  const none = { game: null, memory: { ...m, last: false } }
  if (ctx.count > PAGE_MAX_COEURS) return none
  if (m.last) return none
  const jeu = gameFor(ctx.day, ctx.silent === true)
  let game: PageGame | null = null
  if (ctx.jeuAvailable && !m.shown.includes(jeu)) game = jeu
  if (!game) return none
  return { game, memory: { day: ctx.day, shown: [...m.shown, game], last: true } }
}

/** Où mène « Jouer » : la page de présentation du jeu. */
export const routeOf = (g: PageGame): string => `jeu/${g}`

/** Les écrans qui sont des exercices (leur sortie peut déclencher une page) et ceux qui sont des jeux (jamais). */
export function sessionKind(tab: string, sub: string): 'exercice' | 'jeu' | null {
  if (tab === 'accueil' && /^(jeu|duel)(\/|$)/.test(sub)) return 'jeu'
  if (tab === 'accueil' && /^(jour|marche)(\/|$)/.test(sub)) return 'exercice'
  if (tab === 'reviser' && (sub === 'session' || sub === 'revoir' || sub === 'nouveaux' || sub === 'douce' || sub === 'quiz')) return 'exercice'
  if (tab === 'apprendre' && (sub.startsWith('grammaire/exercices/') || sub.startsWith('grammaire/rappel/') || /^grammaire\/boss\/[^/]+\/combat/.test(sub) || /^conjugaisons\/(session|boss)/.test(sub))) return 'exercice'
  return null
}
