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
import { lazyFields, msg } from '../i18n/lazy'
import { BOOT_TARGET_LANG } from './langs'
import { FETE_CHEST_PREFIX, useSkin, type SkinsState } from './skins'

export type ObjetId = 'potion' | 'plume' | 'bouclier' | 'lanterne' | 'fer'
  | 'potion-verte' | 'epee' | 'sablier' | 'ardei' | 'clochette' | 'aiguille' | 'miroir'
export const OBJET_IDS: ObjetId[] = ['potion-verte', 'potion', 'plume', 'bouclier', 'lanterne', 'fer', 'epee', 'sablier', 'ardei', 'clochette', 'aiguille', 'miroir']

/** Clé du catalogue d'un objet : `potion-verte` → `potionVerte`. */
// Monde anglais : le piment (ardei) devient le pot de moutarde anglaise, même effet.
const objetKey = (id: string) => (id === 'ardei' && BOOT_TARGET_LANG === 'en' ? 'moutarde' : id === 'ardei' && BOOT_TARGET_LANG === 'es' ? 'pimenton' : id === 'ardei' && BOOT_TARGET_LANG === 'de' ? 'raifort' : id === 'ardei' && BOOT_TARGET_LANG === 'it' ? 'huile' : id === 'ardei' && BOOT_TARGET_LANG === 'ru' ? 'sbiten' : id === 'ardei' && BOOT_TARGET_LANG === 'pl' ? 'cwikla' : id === 'ardei' && BOOT_TARGET_LANG === 'uk' ? 'ail' : id === 'ardei' && BOOT_TARGET_LANG === 'el' ? 'tyrokafteri' : id === 'ardei' && BOOT_TARGET_LANG === 'sw' ? 'achari' : id === 'ardei' && BOOT_TARGET_LANG === 'ja' ? 'yuzukosho' : id === 'ardei' && BOOT_TARGET_LANG === 'zh' ? 'lajiaoyou' : id === 'ardei' && BOOT_TARGET_LANG === 'ko' ? 'gochujang' : id.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()))

const PIMENT_OBJETS = new Set<ObjetId>(['sablier', 'ardei', 'clochette', 'aiguille', 'miroir'])

/** Nom et effet de chaque objet, lus dans la langue d'interface à chaque accès. */
export const OBJETS = Object.fromEntries(
  OBJET_IDS.map((id) => [id, lazyFields({}, {
    nom: () => msg(`objets.${objetKey(id)}.nom`),
    effet: () => msg(`objets.${objetKey(id)}.effet`),
    // Objets piment : l'effet sans le bonus d'XP, que l'écran « Pimenter » affiche à part.
    effetCourt: () => (PIMENT_OBJETS.has(id) ? msg(`objets.${objetKey(id)}.court`) : msg(`objets.${objetKey(id)}.effet`)),
  })]),
) as Record<ObjetId, { nom: string; effet: string; effetCourt: string }>

/** Familles de la page Objets (maquette N7). */
export const OBJET_FAMILLES: { titre: string; ids: ObjetId[] }[] = [
  lazyFields({ ids: ['potion-verte', 'potion', 'plume'] as ObjetId[] }, { titre: () => msg('objets.familleCoeurs') }),
  lazyFields({ ids: ['bouclier', 'lanterne', 'fer', 'epee'] as ObjetId[] }, { titre: () => msg('objets.familleAider') }),
  lazyFields({ ids: ['sablier', 'ardei', 'clochette', 'aiguille', 'miroir'] as ObjetId[] }, { titre: () => msg('objets.famillePimenter') }),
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

/** Les trois objets rares (pages de célébration, 2026-12-16) : sortent rarement des coffres du jour, à coup sûr au coffre 5. */
export const RARES: ObjetId[] = ['plume', 'potion', 'bouclier']

/** Du moins fort au plus fort : l'ordre de révélation des rares dans la liste des gains. */
const RARE_RANK: ObjetId[] = ['plume', 'bouclier', 'potion']

/** Un coffre fait-il sortir un objet rare ? Le coffre de fête (skins) n'a jamais de mise en scène spéciale. */
export function isRareLoot(c: ChestContent | undefined): boolean {
  return !!c && !c.skins?.length && [c.objet, c.extra].some((k) => k !== undefined && RARES.includes(k))
}

/** Objets d'un coffre dans l'ordre de révélation : les ordinaires d'abord, les rares en dernier (le moins fort d'abord). */
export function lootOrder(c: ChestContent): ObjetId[] {
  const all = [c.objet, ...(c.extra ? [c.extra] : [])]
  const rares = all.filter((k) => RARES.includes(k)).sort((a, b) => RARE_RANK.indexOf(a) - RARE_RANK.indexOf(b))
  return [...all.filter((k) => !RARES.includes(k)), ...rares]
}

/** Tirage pondéré parmi `ids` (même poids que partout : plus l'objet est fort, plus il est rare). */
export function rollObjetIn(rng: Rng, ids: ObjetId[]): ObjetId {
  const total = ids.reduce((n, k) => n + WEIGHTS[k], 0)
  let r = rng() * total
  for (const k of ids) {
    r -= WEIGHTS[k]
    if (r < 0) return k
  }
  return ids[0]
}

export function rollObjet(rng: Rng): ObjetId {
  return rollObjetIn(rng, OBJET_IDS)
}

export interface ChestContent {
  objet: ObjetId
  lei: number
  /** Id d'un objet du catalogue de la boutique (accessoire de la cigogne). */
  accessoire?: string
  gel?: boolean
  /** Coffre de boss : un 2e objet en plus du rare garanti. */
  extra?: ObjetId
  /** Coffre de fête (v0.37) : les 3 skins gagnés (ids « fête:objet »). */
  skins?: string[]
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

/**
 * Coffre de boss « Fer du Zmeu » (choisi par Léo le 2026-12-16) : plus précieux que les autres. Un objet rare garanti
 * (plume, super potion ou bouclier) et un 2e objet au hasard, plus les lei, l'accessoire ou le gel des autres coffres.
 */
export function rollBossChest(rng: Rng, accessoires: string[], gelOk: boolean): ChestContent {
  const base = rollChest(rng, accessoires, gelOk)
  return { ...base, objet: rollObjetIn(rng, RARES), extra: base.objet }
}

/** Contenu d'un coffre selon son origine : coffre du jour (petit), coffre de boss, ou coffre ordinaire. */
export function rollChestFor(key: string, daily: number | undefined, rng: Rng, accessoires: string[], gelOk: boolean): ChestContent {
  if (key.startsWith(JOUR_PREFIX)) return rollDailyChest(rng, daily ?? 1)
  if (key.startsWith('boss:')) return rollBossChest(rng, accessoires, gelOk)
  return rollChest(rng, accessoires, gelOk)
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

/** Ce qui sert à écrire le libellé d'un coffre dans la langue d'interface (noms propres et nombres, pas de phrase). */
export interface ChestMeta {
  kind: 'boss' | 'etape' | 'serie' | 'jour' | 'fete'
  /** Ville de l'étape ou du boss. */
  ville?: string
  boss?: string
  /** Jours de série. */
  n?: number
  /** Nom (roumain) de la fête. */
  fete?: string
}

export interface ChestRef {
  key: string
  /** Libellé français écrit à l'attribution : repli pour les coffres reçus avant la v0.120 (sans `meta`). */
  label: string
  /** Origine en français, même repli. */
  origin: string
  /** Texte du libellé et de l'origine, recomposé dans la langue d'interface (v0.120). */
  meta?: ChestMeta
  /** Coffre du jour (1 à 5) : rang dans la semaine de série, pour le fil d'Ariane et le taux de rare. */
  daily?: number
  at: number
}

export interface Inventory {
  stock: Partial<Record<ObjetId, number>>
  /** Coffres pas encore ouverts. */
  coffres: ChestRef[]
  /** Dernier jour où un boss déjà vaincu a lâché un objet, par boss. */
  loot?: Record<string, string>
  /** Skins de fête (v0.37) : portés, en attente, album. */
  skins?: SkinsState
}

export const EMPTY_INVENTORY: Inventory = { stock: {}, coffres: [] }

export function count(inv: Inventory, k: ObjetId): number {
  return inv.stock[k] ?? 0
}

export function addObjet(inv: Inventory, k: ObjetId, n = 1): Inventory {
  return { ...inv, stock: { ...inv.stock, [k]: Math.max(0, count(inv, k) + n) } }
}

/** Retire un objet utilisé ; s'il porte un skin de fête, le skin perd une utilisation (v0.37). */
export function takeObjet(inv: Inventory, k: ObjetId, now = Date.now()): Inventory | undefined {
  if (count(inv, k) <= 0) return undefined
  const next = addObjet(inv, k, -1)
  return inv.skins?.worn?.[k] ? { ...next, skins: useSkin(inv.skins, k, now) } : next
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
export const JOUR_PREFIX = 'jour:'
export function chestKeyJour(day: string): string { return `${JOUR_PREFIX}${day}` }

/** Aspect d'un coffre d'après sa clé : « fer du Zmeu » pour les boss, brodé pour les fêtes (v0.37), bois pour le reste. */
export type ChestLook = 'boss' | 'jour' | 'serie' | 'etape' | 'fete'
export function chestLook(key: string): ChestLook {
  return key.startsWith('boss:') ? 'boss' : key.startsWith(FETE_CHEST_PREFIX) ? 'fete' : key.startsWith(JOUR_PREFIX) ? 'jour' : key.startsWith('serie:') ? 'serie' : 'etape'
}

// ————— Coffre du jour (pages de célébration, VALIDÉ par Léo le 2026-12-16) —————
// Une semaine de série : jour 1 rien, jours 2 à 6 un petit coffre (n°1 à 5), jour 7 le grand coffre de série (déjà
// existant), jour 8 rien, puis le fil reprend au coffre 1 le jour 9. Un jour raté remet la série à zéro, donc le fil aussi ;
// un gel garde la série, donc le fil.
export const SEMAINE = 7
/** Chance qu'un objet rare sorte, par coffre du jour (1 à 5) : 5 / 5 / 10 / 25 %, puis garanti au coffre 5. */
export const JOUR_RARE_CHANCE = [0.05, 0.05, 0.1, 0.25, 1] as const
export const JOUR_LEI = [5, 10, 15, 20] as const

/** Place dans la semaine (1 à 7) du jour de série `streak` (1 = premier jour). */
export function semainePos(streak: number): number {
  return streak > 0 ? ((streak - 1) % SEMAINE) + 1 : 0
}

export type JourCoffre = { kind: 'aucun' } | { kind: 'petit'; n: number } | { kind: 'grand' }
/** Coffre que donne la série du jour `streak` une fois la journée validée. */
export function coffreDuJour(streak: number): JourCoffre {
  const p = semainePos(streak)
  if (p >= 2 && p <= 6) return { kind: 'petit', n: p - 1 }
  if (p === 7) return { kind: 'grand' }
  return { kind: 'aucun' }
}

/** Petit coffre du jour n° `n` (1 à 5) : 1 objet (rare selon le tableau) et 5 à 20 lei. Ni accessoire ni gel. */
export function rollDailyChest(rng: Rng, n: number): ChestContent {
  const i = Math.max(1, Math.min(5, n)) - 1
  const rare = rng() < JOUR_RARE_CHANCE[i]
  const ids = rare ? RARES : OBJET_IDS.filter((k) => !RARES.includes(k))
  return { objet: rollObjetIn(rng, ids), lei: JOUR_LEI[Math.floor(rng() * JOUR_LEI.length)] }
}

/** « Coffre de Soroca », « Coffre du jour »… dans la langue d'interface ; le libellé enregistré si le coffre n'a pas de `meta`. */
export function chestLabel(c: Pick<ChestRef, 'label' | 'meta'>): string {
  const m = c.meta
  if (!m) return c.label
  return msg(`coffre.ref.label.${m.kind}`, { ville: m.ville ?? '' })
}

/** « Gagné contre Zmeul », « 7 jours de série »… dans la langue d'interface. */
export function chestOrigin(c: Pick<ChestRef, 'origin' | 'meta'>): string {
  const m = c.meta
  if (!m) return c.origin
  return msg(`coffre.ref.origin.${m.kind}`, { ville: m.ville ?? '', boss: m.boss ?? '', n: m.n ?? 0, fete: m.fete ?? '' })
}
