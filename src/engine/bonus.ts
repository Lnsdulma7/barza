// Jeux bonus (lot 19, VALIDÉS par Léo le 2026-12-12) : après les 3 étapes du jour, un jeu par jour en rotation
// (La drum, Plăcintele Bunicii, Coșurile Tanei, Hora perechilor), animé par un allié. Victoire = +1 cœur, une fois par jour,
// en plus de celui du Jeu du jour. Rejouable sans limite ; jamais de cœur perdu ; ni XP ni lei.
// Logique pure, testée dans tests/bonus.test.ts.
import type { AllyId } from './journey'
import type { CardItem } from './packs'
import { dayIndex } from './minijeu'
import { shuffle, type Rng } from './quiz'
import type { Palier } from './palier'


export type BonusGame = 'drum' | 'placinte' | 'cosuri' | 'hora'
export const BONUS_GAMES: BonusGame[] = ['drum', 'placinte', 'cosuri', 'hora']

export interface BonusInfo {
  id: BonusGame
  title: string
  host: AllyId
  /** Ligne de présentation (écran d'accueil du jeu et fil du jour). */
  sub: string
  /** Ce que le jeu fait travailler. */
  learns: string
  /** Réplique d'accueil de l'allié. */
  ro: string
  fr: string
}

export const BONUS: Record<BonusGame, BonusInfo> = {
  drum: { id: 'drum', title: 'La drum', host: 'nicu', sub: 'Guide Nea Nicu dans Chișinău', learns: 'les directions et les lieux de la ville', ro: 'Hai, te duc eu! Ascultă drumul.', fr: 'Allez, je t’emmène ! Écoute le chemin.' },
  placinte: { id: 'placinte', title: 'Plăcintele Bunicii', host: 'bunica', sub: 'Prépare les plăcinte avec Bunica', learns: 'les nombres, le genre et l’impératif', ro: 'Pune, puiule, ce-ți spun eu!', fr: 'Mets, mon petit, ce que je te dis !' },
  cosuri: { id: 'cosuri', title: 'Coșurile Tanei', host: 'cumatra', sub: 'Trie vite avec Tania', learns: 'les pluriels (-e ou -uri)', ro: 'Repede, repede, în coșul potrivit!', fr: 'Vite, vite, dans le bon panier !' },
  hora: { id: 'hora', title: 'Hora perechilor', host: 'andrei', sub: 'Retrouve les paires avec Andrei', learns: 'le vocabulaire, à l’oreille', ro: 'Hai la horă! Găsește perechile.', fr: 'Allez, à la ronde ! Trouve les paires.' },
}

/** Jeu bonus du jour : un par jour, en rotation. */
export function bonusOfDay(day: string): BonusGame {
  return BONUS_GAMES[((dayIndex(day) % 4) + 4) % 4]
}

// ————— La drum —————

export type Dir = 'N' | 'E' | 'S' | 'O'
export const GRID = 5
export const DRUM_ROUNDS = 5
export const DRUM_GOAL = 3
const VEC: Record<Dir, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], O: [-1, 0] }
const ORDER: Dir[] = ['N', 'E', 'S', 'O']

export interface Leg { dir: Dir; n: number }
export interface Route {
  /** Départ (colonne, ligne). */
  start: [number, number]
  legs: Leg[]
  /** Arrivée (colonne, ligne), calculée. */
  end: [number, number]
  /** Texte roumain de l'itinéraire et traduction. */
  ro: string
  fr: string
  place: string
}

const PLACES: [string, string][] = [['farmacia', 'la pharmacie'], ['poșta', 'la poste'], ['piața', 'le marché'], ['gara', 'la gare'], ['școala', 'l’école'], ['biserica', 'l’église'], ['banca', 'la banque'], ['parcul', 'le parc']]
export const PLACE_NAMES = ['Farmacia', 'Poșta', 'Piața', 'Gara', 'Școala', 'Biserica', 'Banca', 'Parcul']
const STREET: Record<number, [string, string]> = { 1: ['o stradă', 'une rue'], 2: ['două străzi', 'deux rues'], 3: ['trei străzi', 'trois rues'], 4: ['patru străzi', 'quatre rues'] }

/** Tourne par rapport à la direction courante : 'stânga' / 'dreapta' (demi-tour exclu). */
export function turn(from: Dir, to: Dir): 'dreapta' | 'stânga' | undefined {
  const d = (ORDER.indexOf(to) - ORDER.indexOf(from) + 4) % 4
  return d === 1 ? 'dreapta' : d === 3 ? 'stânga' : undefined
}

/** Itinéraire en roumain : « Mergi drept înainte două străzi, apoi la dreapta o stradă. » */
export function routeText(legs: Leg[], place: [string, string]): { ro: string; fr: string } {
  let facing: Dir = 'N'
  const ro: string[] = []
  const fr: string[] = []
  legs.forEach((l, i) => {
    const t = i === 0 ? undefined : turn(facing, l.dir)
    const [sro, sfr] = STREET[l.n]
    if (i === 0) { ro.push(`Mergi drept înainte ${sro}`); fr.push(`Va tout droit ${sfr}`) }
    else { ro.push(`apoi la ${t} ${sro}`); fr.push(`puis à ${t === 'dreapta' ? 'droite' : 'gauche'} ${sfr}`) }
    facing = l.dir
  })
  return { ro: `${ro.join(', ')}. ${cap(place[0])} e acolo.`, fr: `${fr.join(', ')}. ${cap(place[1])} est là.` }
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

/** Suit un itinéraire sur la grille : renvoie l'arrivée, ou undefined si on sort de la grille. */
export function walk(start: [number, number], legs: Leg[]): [number, number] | undefined {
  let [x, y] = start
  for (const l of legs) {
    for (let k = 0; k < l.n; k++) {
      x += VEC[l.dir][0]
      y += VEC[l.dir][1]
      if (x < 0 || y < 0 || x >= GRID || y >= GRID) return undefined
    }
  }
  return [x, y]
}

/** Tire un itinéraire de 1 à 3 tronçons qui reste dans la grille (jamais de demi-tour). */
export function buildRoute(rng: Rng, legsCount: number): Route {
  for (let tries = 0; tries < 800; tries++) {
    const start: [number, number] = [0, GRID - 1]
    const legs: Leg[] = []
    let facing: Dir = 'N'
    for (let i = 0; i < legsCount; i++) {
      const choices: Dir[] = i === 0 ? ['N'] : ORDER.filter((d) => turn(facing, d))
      const dir = choices[Math.floor(rng() * choices.length)]
      legs.push({ dir, n: 1 + Math.floor(rng() * 3) })
      facing = dir
    }
    const end = walk(start, legs)
    if (!end || (end[0] === start[0] && end[1] === start[1])) continue
    const place = PLACES[Math.floor(rng() * PLACES.length)]
    return { start, legs, end, place: place[0], ...routeText(legs, place) }
  }
  if (legsCount > 1) return buildRoute(rng, legsCount - 1)
  throw new Error('itinéraire introuvable')
}

/** Tronçons par itinéraire selon le palier (2 = barème d'origine). */
export const DRUM_LEGS: Record<Palier, number[]> = { 1: [1, 1, 1, 2, 2], 2: [1, 1, 2, 2, 3], 3: [2, 2, 3, 3, 4], 4: [3, 3, 4, 4, 4] }
/** 5 itinéraires de plus en plus longs, selon le palier. */
export function buildDrum(rng: Rng, palier: Palier = 2): Route[] {
  return DRUM_LEGS[palier].map((n) => buildRoute(rng, n))
}
export const drumWon = (right: number) => right >= DRUM_GOAL

// ————— Plăcintele Bunicii —————

export interface Ingredient { id: string; sg: string; pl: string; g: 'm' | 'f' | 'n'; icon: string }
export const INGREDIENTS: Ingredient[] = [
  { id: 'ou', sg: 'ou', pl: 'ouă', g: 'n', icon: '🥚' },
  { id: 'cartof', sg: 'cartof', pl: 'cartofi', g: 'm', icon: '🥔' },
  { id: 'mar', sg: 'măr', pl: 'mere', g: 'n', icon: '🍎' },
  { id: 'morcov', sg: 'morcov', pl: 'morcovi', g: 'm', icon: '🥕' },
  { id: 'rosie', sg: 'roșie', pl: 'roșii', g: 'f', icon: '🍅' },
  { id: 'ceapa', sg: 'ceapă', pl: 'cepe', g: 'f', icon: '🧅' },
]
export const PLACINTE_ROUNDS = 6
export const PLACINTE_GOAL = 4

const NUM: Record<number, [string, string]> = { 1: ['un', 'o'], 2: ['doi', 'două'], 3: ['trei', 'trei'], 4: ['patru', 'patru'], 5: ['cinci', 'cinci'] }
const NUM_FR = ['', 'un', 'deux', 'trois', 'quatre', 'cinq']

/** « doi cartofi », « două mere », « un ou », « o roșie » (neutre : un au singulier, două au pluriel). */
export function quantityRo(n: number, ing: Ingredient): string {
  const [masc, fem] = NUM[n]
  if (n === 1) return `${ing.g === 'f' ? fem : masc} ${ing.sg}`
  return `${ing.g === 'm' ? masc : fem} ${ing.pl}`
}
export function quantityFr(n: number, ing: Ingredient, fr: Record<string, [string, string]>): string {
  const [s, p] = fr[ing.id]
  return `${NUM_FR[n]} ${n === 1 ? s : p}`
}
export const INGREDIENTS_FR: Record<string, [string, string]> = {
  ou: ['œuf', 'œufs'], cartof: ['pomme de terre', 'pommes de terre'], mar: ['pomme', 'pommes'], morcov: ['carotte', 'carottes'], rosie: ['tomate', 'tomates'], ceapa: ['oignon', 'oignons'],
}

export interface Recette { wants: { ing: Ingredient; n: number }[]; ro: string; fr: string }

/** Recette du tour : 1 ingrédient au début, 2 ensuite ; quantités de 1 à 5. */
export function buildRecette(rng: Rng, round: number, palier: Palier = 2): Recette {
  const count = palier === 1 ? 1 : palier === 2 ? (round < 2 ? 1 : 2) : palier === 3 ? (round < 2 ? 2 : 3) : 3
  const max = palier === 1 ? 3 : 5
  const picks = shuffle(INGREDIENTS, rng).slice(0, count)
  const wants = picks.map((ing) => ({ ing, n: 1 + Math.floor(rng() * max) }))
  const verb = round % 2 === 0 ? 'Pune' : 'Adaugă'
  const ro = `${verb} ${wants.map((w) => quantityRo(w.n, w.ing)).join(' și ')}.`
  const fr = `${verb === 'Pune' ? 'Mets' : 'Ajoute'} ${wants.map((w) => quantityFr(w.n, w.ing, INGREDIENTS_FR)).join(' et ')}.`
  return { wants, ro, fr }
}
export function recetteOk(r: Recette, got: Record<string, number>): boolean {
  const ids = new Set([...r.wants.map((w) => w.ing.id), ...Object.keys(got)])
  return [...ids].every((id) => (got[id] ?? 0) === (r.wants.find((w) => w.ing.id === id)?.n ?? 0))
}
export const placinteWon = (right: number) => right >= PLACINTE_GOAL

// ————— Coșurile Tanei —————

export interface PluralWord { sg: string; pl: string; fr: string; end: 'e' | 'uri' }
/** Neutres au pluriel en -e ou en -uri (formes standard vérifiées). */
export const PLURALS: PluralWord[] = [
  { sg: 'scaun', pl: 'scaune', fr: 'la chaise', end: 'e' },
  { sg: 'oraș', pl: 'orașe', fr: 'la ville', end: 'e' },
  { sg: 'pahar', pl: 'pahare', fr: 'le verre', end: 'e' },
  { sg: 'cuțit', pl: 'cuțite', fr: 'le couteau', end: 'e' },
  { sg: 'telefon', pl: 'telefoane', fr: 'le téléphone', end: 'e' },
  { sg: 'caiet', pl: 'caiete', fr: 'le cahier', end: 'e' },
  { sg: 'deget', pl: 'degete', fr: 'le doigt', end: 'e' },
  { sg: 'aparat', pl: 'aparate', fr: 'l’appareil', end: 'e' },
  { sg: 'tren', pl: 'trenuri', fr: 'le train', end: 'uri' },
  { sg: 'drum', pl: 'drumuri', fr: 'le chemin', end: 'uri' },
  { sg: 'ceai', pl: 'ceaiuri', fr: 'le thé', end: 'uri' },
  { sg: 'loc', pl: 'locuri', fr: 'la place', end: 'uri' },
  { sg: 'pod', pl: 'poduri', fr: 'le pont', end: 'uri' },
  { sg: 'vin', pl: 'vinuri', fr: 'le vin', end: 'uri' },
  { sg: 'lucru', pl: 'lucruri', fr: 'la chose', end: 'uri' },
  { sg: 'ceas', pl: 'ceasuri', fr: 'la montre', end: 'uri' },
]
export const COSURI_CARDS = 10
export const COSURI_GOAL = 7
/** Nombre de mots à ranger selon le palier. */
export const COSURI_BY_PALIER = [8, 10, 12, 14]
export function buildCosuri(rng: Rng, palier: Palier = 2): PluralWord[] {
  const half = COSURI_BY_PALIER[palier - 1] / 2
  const e = shuffle(PLURALS.filter((p) => p.end === 'e'), rng).slice(0, half)
  const u = shuffle(PLURALS.filter((p) => p.end === 'uri'), rng).slice(0, half)
  return shuffle([...e, ...u], rng)
}
/** Victoire : 70 % de mots bien rangés (7 sur 10 au palier d'origine). */
export const cosuriWon = (right: number, total = COSURI_CARDS) => right >= Math.ceil(total * 0.7)

// ————— Hora perechilor —————

export const HORA_PAIRS = 6
/** Paires selon le palier ; essais ratés permis = paires + 4 (palier 4 : paires + 2). */
export const HORA_PAIRS_BY_PALIER = [4, 6, 8, 10]
export const horaMaxMisses = (palier: Palier) => HORA_PAIRS_BY_PALIER[palier - 1] + (palier === 4 ? 2 : 4)
/** Essais ratés autorisés (un essai = deux cartes retournées). */
export const HORA_MAX_MISSES = 10
export interface HoraCard { id: number; itemId: string; side: 'ro' | 'fr'; text: string }

/** 6 paires tirées des mots vus (ou, à défaut, du pack), mots courts et sans ambiguïté. */
export function buildHora(pool: CardItem[], seen: Set<string>, rng: Rng, palier: Palier = 2): HoraCard[] {
  const ok = pool.filter((i): i is Extract<CardItem, { type: 'vocab' }> => i.type === 'vocab' && !i.deprecated && i.ro.length <= 12 && i.fr.length <= 22 && !i.fr.includes('/'))
  const frCount = new Map<string, number>()
  for (const i of ok) frCount.set(i.fr, (frCount.get(i.fr) ?? 0) + 1)
  const unique = ok.filter((i) => frCount.get(i.fr) === 1)
  const picks = [...shuffle(unique.filter((i) => seen.has(i.id)), rng), ...shuffle(unique.filter((i) => !seen.has(i.id)), rng)].slice(0, HORA_PAIRS_BY_PALIER[palier - 1])
  const cards = picks.flatMap((i): Omit<HoraCard, 'id'>[] => [
    { itemId: i.id, side: 'ro', text: i.ro },
    { itemId: i.id, side: 'fr', text: i.fr },
  ])
  return shuffle(cards, rng).map((c, id) => ({ ...c, id }))
}
export const horaWon = (misses: number, max = HORA_MAX_MISSES) => misses <= max
