// Objets bonus, coffres et butin des boss (v0.14). Logique pure, testée dans tests/objets.test.ts.
// VALIDÉ par Léo (2026-12-10 et 2026-12-11, lot 15) :
// - 5 objets : potion violette (+3, s'il reste au moins 1 cœur), plume de résurrection (+5 à 0 cœur, à la place
//   de la récupération), bouclier (aucun cœur perdu jusqu'à la fin de l'exercice), lanterne (indice, pas de cœur
//   perdu sur la question, note plafonnée à A), fer à cheval (annule la prochaine erreur, note plafonnée à S) ;
// - jamais en vente ; viennent des boss et des coffres ;
// - coffre = 1 objet bonus + parfois des lei (20 à 60) + 1 chance sur 4 d'accessoire + parfois un gel ;
// - sources des coffres : 1re victoire contre chaque boss, chaque étape du voyage, tous les 7 jours de série ;
// - boss : 1re victoire = coffre + 40 lei ; ensuite 1 chance sur 3 d'un objet, au plus 1 fois par jour et par boss.
// v0.16.3 (VALIDÉ par Léo le 2026-12-12) : la potion violette devient « Super potion » (même id 'potion', réserve
// gardée) ; nouveaux objets : potion verte (+1 cœur, s'il en reste au moins 1), épée (saute une question : ni XP, ni
// cœur, ni effet sur la note ; partout sauf en boss), sablier et objets piment (voir engine/piment.ts).
import type { Rng } from './quiz'
import type { Grade } from './lei'

export type ObjetId = 'potion' | 'plume' | 'bouclier' | 'lanterne' | 'fer'
  | 'potion-verte' | 'epee' | 'sablier' | 'ardei' | 'clochette' | 'aiguille' | 'miroir'
export const OBJET_IDS: ObjetId[] = ['potion-verte', 'potion', 'plume', 'bouclier', 'lanterne', 'fer', 'epee', 'sablier', 'ardei', 'clochette', 'aiguille', 'miroir']

export const OBJETS: Record<ObjetId, { nom: string; effet: string }> = {
  'potion-verte': { nom: 'Potion', effet: '+1 cœur, si tu en as au moins 1.' },
  potion: { nom: 'Super potion', effet: '+3 cœurs, si tu en as au moins 1.' },
  plume: { nom: 'Plume de résurrection', effet: 'Proposée quand tu n’as plus de cœurs : +5, à la place de la récupération.' },
  bouclier: { nom: 'Bouclier', effet: 'Se lève en début d’exercice : aucun cœur perdu jusqu’à la fin.' },
  lanterne: { nom: 'Lanterne', effet: 'Pendant une question : 2 propositions écartées (ou le début de la réponse). Pas de cœur perdu sur cette question ; note plafonnée à A.' },
  fer: { nom: 'Fer à cheval', effet: 'À armer pendant un exercice : annule ta prochaine erreur. Note plafonnée à S.' },
  epee: { nom: 'Épée', effet: 'Saute une question : elle ne revient pas, ni XP, ni cœur. Pas en boss.' },
  sablier: { nom: 'Sablier', effet: 'Un chrono par question (9 s en QCM, 22 s à taper). Temps écoulé = erreur. +50 % d’XP.' },
  ardei: { nom: 'Ardei iute', effet: 'Tout à taper, aucun choix proposé. +50 % d’XP.' },
  clochette: { nom: 'Clochette', effet: 'Voix seule : le mot roumain n’est pas écrit. +30 % d’XP.' },
  aiguille: { nom: 'Aiguille', effet: 'Diacritiques exigés : « presque juste » compte faux. +30 % d’XP.' },
  miroir: { nom: 'Miroir', effet: 'Tout dans le sens français → roumain. +30 % d’XP.' },
}

/** Familles de la page Objets (maquette N7). */
export const OBJET_FAMILLES: { titre: string; ids: ObjetId[] }[] = [
  { titre: 'Pour les cœurs', ids: ['potion-verte', 'potion', 'plume'] },
  { titre: 'Pour t’aider', ids: ['bouclier', 'lanterne', 'fer', 'epee'] },
  { titre: 'Pour pimenter (+XP)', ids: ['sablier', 'ardei', 'clochette', 'aiguille', 'miroir'] },
]

export const POTION_GAIN = 3
export const POTION_VERTE_GAIN = 1
export const PLUME_GAIN = 5
export const BOSS_LEI = 40
export const REPLAY_LOOT_CHANCE = 1 / 3
export const CHEST_ACC_CHANCE = 1 / 4
export const CHEST_LEI_CHANCE = 0.6
export const CHEST_GEL_CHANCE = 0.15

/** Plus l'objet est fort, plus il est rare. */
const WEIGHTS: Record<ObjetId, number> = {
  'potion-verte': 30, fer: 20, lanterne: 18, epee: 18, potion: 16, sablier: 14, bouclier: 12,
  ardei: 9, clochette: 9, aiguille: 9, miroir: 9, plume: 8,
}

export function rollObjet(rng: Rng): ObjetId {
  const total = OBJET_IDS.reduce((n, k) => n + WEIGHTS[k], 0)
  let r = rng() * total
  for (const k of OBJET_IDS) {
    r -= WEIGHTS[k]
    if (r < 0) return k
  }
  return 'potion'
}

export interface ChestContent {
  objet: ObjetId
  lei: number
  /** Id d'un objet du catalogue de la boutique (accessoire de la cigogne). */
  accessoire?: string
  gel?: boolean
}

/**
 * Contenu d'un coffre. `accessoires` : accessoires du catalogue pas encore possédés ;
 * `gelOk` : un gel peut être rangé (réserve vide).
 */
export function rollChest(rng: Rng, accessoires: string[], gelOk: boolean): ChestContent {
  const objet = rollObjet(rng)
  const lei = rng() < CHEST_LEI_CHANCE ? 20 + 5 * Math.floor(rng() * 9) : 0
  const out: ChestContent = { objet, lei }
  if (accessoires.length && rng() < CHEST_ACC_CHANCE) out.accessoire = accessoires[Math.floor(rng() * accessoires.length)]
  else if (gelOk && rng() < CHEST_GEL_CHANCE) out.gel = true
  return out
}

export interface BossReward {
  first: boolean
  chest: boolean
  lei: number
  objet?: ObjetId
}

/** Butin d'une victoire. `lootDay` : dernier jour où ce boss a lâché un objet au rejeu. */
export function bossReward(first: boolean, today: string, lootDay: string | undefined, rng: Rng): BossReward {
  if (first) return { first, chest: true, lei: BOSS_LEI }
  if (lootDay === today) return { first, chest: false, lei: 0 }
  return rng() < REPLAY_LOOT_CHANCE ? { first, chest: false, lei: 0, objet: rollObjet(rng) } : { first, chest: false, lei: 0 }
}

// ————— Inventaire (profil) —————

export interface ChestRef {
  key: string
  /** « Coffre de Soroca », « Coffre de série (7 jours) »… */
  label: string
  /** D'où il vient : « Gagné contre Zmeul ». */
  origin: string
  at: number
}

export interface Inventory {
  stock: Partial<Record<ObjetId, number>>
  /** Coffres pas encore ouverts. */
  coffres: ChestRef[]
  /** Dernier jour où un boss déjà vaincu a lâché un objet, par boss. */
  loot?: Record<string, string>
}

export const EMPTY_INVENTORY: Inventory = { stock: {}, coffres: [] }

export function count(inv: Inventory, k: ObjetId): number {
  return inv.stock[k] ?? 0
}

export function addObjet(inv: Inventory, k: ObjetId, n = 1): Inventory {
  return { ...inv, stock: { ...inv.stock, [k]: Math.max(0, count(inv, k) + n) } }
}

export function takeObjet(inv: Inventory, k: ObjetId): Inventory | undefined {
  return count(inv, k) > 0 ? addObjet(inv, k, -1) : undefined
}

// ————— Objets pendant un exercice —————

/** Ce qui protège une erreur, par ordre de priorité (le fer n'est pas dépensé sous bouclier ou lanterne). */
export type Protection = 'bouclier' | 'lanterne' | 'fer'

export interface SessionObjets {
  shield: boolean
  ferArmed: boolean
  /** Clé de la question éclairée par la lanterne. */
  lantern?: string
  usedLantern: boolean
  usedFer: boolean
}

export const NO_OBJETS: SessionObjets = { shield: false, ferArmed: false, usedLantern: false, usedFer: false }

/** Une erreur sur la question `key` : qu'est-ce qui la protège, et l'état après. */
export function protect(s: SessionObjets, key: string): { by?: Protection; next: SessionObjets } {
  if (s.shield) return { by: 'bouclier', next: s }
  if (s.lantern === key) return { by: 'lanterne', next: s }
  if (s.ferArmed) return { by: 'fer', next: { ...s, ferArmed: false, usedFer: true } }
  return { next: s }
}

/** Plafond de la note de fin : A avec la lanterne, S avec une erreur annulée par le fer (VALIDÉ). */
export function gradeCap(s: Pick<SessionObjets, 'usedLantern' | 'usedFer'>): Grade | undefined {
  if (s.usedLantern) return 'A'
  if (s.usedFer) return 'S'
  return undefined
}

/** Lanterne sur une question à choix : garde la bonne réponse et une seule autre, au hasard. */
export function lanternKeep<T>(choices: T[], correct: (c: T) => boolean, rng: Rng): Set<number> {
  const good = choices.findIndex(correct)
  const others = choices.map((_, i) => i).filter((i) => i !== good)
  const keep = new Set<number>([good])
  if (others.length) keep.add(others[Math.floor(rng() * others.length)])
  return keep
}

/** Lanterne sur une réponse à taper : le début (un tiers des lettres, au moins 2). */
export function lanternStart(answer: string): string {
  const n = Math.max(2, Math.ceil(answer.length / 3))
  return answer.slice(0, Math.min(n, Math.max(1, answer.length - 1)))
}

// ————— Coffres : sources —————

export function chestKeyBoss(bossId: string): string { return `boss:${bossId}` }
export function chestKeyEtape(stageId: string): string { return `etape:${stageId}` }
export function chestKeySerie(day: string): string { return `serie:${day}` }
