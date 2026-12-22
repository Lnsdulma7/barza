// Jeu de révision du début de la session du jour (demande de Léo, 2026-12-16) : un mini-jeu sur les mots DÉJÀ VUS
// qui sont dus aujourd'hui, à la place de l'échauffement en cartes retournées. Deux jeux en alternance :
// « Rejouer la scène » (réplique à trou) et « La vendange de Barza » (mot entendu → grappe de sa traduction).
// Le jeu note lui-même les cartes : 0 erreur = Bien, 1 = Difficile, 2 ou plus = Encore. Jamais « Facile »
// (choisir parmi des propositions est plus facile que se rappeler). Logique pure, testée dans tests/jeu.test.ts.
import type { AllyId } from './journey'
import { clozeRound, shortFr, type Scene } from './jour'
import { revealsAnswer } from './leak'
import type { CardItem } from './packs'
import { normalize, shuffle, type Rng } from './quiz'
import type { StoredCard } from './srs'

/** Mots du jeu : 6 au plus (les autres restent dus pour Réviser), 3 au minimum (sinon le jeu est sauté). */
export const JEU_MAX = 6
export const JEU_MIN = 3
/** La vendange montre 5 grappes au plus. */
export const VENDANGE_MAX = 5

export type JeuKind = 'trous' | 'vendange'

export interface TrousRound {
  itemId: string
  /** Allié qui parle (réplique de la scène) ; absent pour une phrase d'exemple (c'est Barza). */
  who?: AllyId
  mode: 'phrase' | 'qcm'
  before: string
  after: string
  fr: string
  /** Mot à retrouver, tel qu'il s'écrit dans la phrase. */
  answer: string
  choices: string[]
  answerIndex: number
}
export interface VendangeRound { itemId: string; ro: string; fr: string }

/** Mots à jouer : les éléments des cartes dues (RO → FR ou FR → RO), sans doublon, non suspendus, 6 au plus. */
export function selectJeuItems(due: StoredCard[], items: Map<string, CardItem>): string[] {
  const ids: string[] = []
  for (const c of due) {
    if (c.suspended || !items.has(c.itemId) || ids.includes(c.itemId)) continue
    ids.push(c.itemId)
    if (ids.length === JEU_MAX) break
  }
  return ids
}

const FORM_KEYS = ['sgDef', 'pl', 'plDef'] as const

/** Quelle forme du mot est écrite dans la phrase d'exemple ? (« ro » = la forme de base). */
function formKey(item: CardItem, token: string): 'ro' | (typeof FORM_KEYS)[number] | undefined {
  const t = normalize(token)
  if (normalize(item.text) === t) return 'ro'
  if (item.type !== 'vocab') return undefined
  return FORM_KEYS.find((k) => item.forms?.[k] && normalize(item.forms[k]) === t)
}
function formOf(item: CardItem, key: 'ro' | (typeof FORM_KEYS)[number]): string | undefined {
  if (key === 'ro') return item.text
  return item.type === 'vocab' ? item.forms?.[key] : undefined
}

/** Réplique à trou tirée d'une phrase d'exemple du mot (mot isolé, forme reconnue, assez de propositions de même forme). */
function exampleRound(item: CardItem, pool: CardItem[], rng: Rng): TrousRound | undefined {
  if (/\s/.test(item.text)) return undefined
  for (const ex of item.examples) {
    for (const m of ex.text.matchAll(/[\p{L}'’-]+/gu)) {
      const token = m[0]
      const key = formKey(item, token)
      if (!key || revealsAnswer(ex.fr, token)) continue
      const i = m.index ?? 0
      const before = ex.text.slice(0, i)
      const after = ex.text.slice(i + token.length)
      const start = !before.trim() || /[.!?…]\s*$/.test(before)
      const cased = (f: string) => (start ? f.charAt(0).toLocaleUpperCase('ro') + f.slice(1) : f.toLocaleLowerCase('ro'))
      const pos = item.type === 'vocab' ? item.pos : undefined
      const gender = item.type === 'vocab' ? item.gender : undefined
      const others = shuffle(
        pool.filter((c) => c.id !== item.id && c.type === item.type && (c.type !== 'vocab' || (c.pos === pos && c.gender === gender))),
        rng,
      )
      const forms: string[] = []
      for (const c of others) {
        const f = formOf(c, key)
        if (!f || /\s/.test(f) || normalize(f) === normalize(token) || forms.some((x) => normalize(x) === normalize(f))) continue
        forms.push(cased(f))
        if (forms.length === 2) break
      }
      if (forms.length < 2) continue
      const choices = shuffle([token, ...forms], rng)
      return { itemId: item.id, mode: 'phrase', before, after, fr: ex.fr, answer: token, choices, answerIndex: choices.indexOf(token) }
    }
  }
  return undefined
}

/** Dernier recours : question « comment dit-on … ? » à 3 propositions. */
function qcmRound(item: CardItem, pool: CardItem[], rng: Rng): TrousRound {
  const others = shuffle(pool.filter((c) => c.id !== item.id && c.type === item.type && normalize(c.text) !== normalize(item.text)), rng)
  const choices = shuffle([item.text, ...others.slice(0, 2).map((c) => c.text)], rng)
  return { itemId: item.id, mode: 'qcm', before: '', after: '', fr: shortFr(item.fr), answer: item.text, choices, answerIndex: choices.indexOf(item.text) }
}

/** « Rejouer la scène » : pour chaque mot, sa réplique dans la scène où il est apparu, sinon une phrase d'exemple, sinon un QCM. */
export function buildTrous(itemIds: string[], items: Map<string, CardItem>, pool: CardItem[], scenes: Scene[], rng: Rng): TrousRound[] {
  const out: TrousRound[] = []
  for (const id of itemIds) {
    const item = items.get(id)
    if (!item) continue
    let round: TrousRound | undefined
    const scene = scenes.find((s) => s.words.includes(id))
    const c = scene ? clozeRound(scene, id, rng) : undefined
    if (c) round = { itemId: id, who: c.who, mode: 'phrase', before: c.before, after: c.after, fr: c.fr, answer: c.choices[c.answerIndex], choices: c.choices, answerIndex: c.answerIndex }
    round ??= exampleRound(item, pool, rng)
    out.push(round ?? qcmRound(item, pool, rng))
  }
  return out
}

/** « La vendange » : mots à traductions toutes différentes (pas deux grappes identiques), 5 au plus, dans le désordre. */
export function buildVendange(itemIds: string[], items: Map<string, CardItem>, rng: Rng): VendangeRound[] {
  const seen = new Set<string>()
  const out: VendangeRound[] = []
  for (const id of shuffle(itemIds, rng)) {
    const item = items.get(id)
    if (!item) continue
    const fr = shortFr(item.fr)
    const key = normalize(fr)
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ itemId: id, ro: item.text, fr })
    if (out.length === VENDANGE_MAX) break
  }
  return out
}

/** Jeu du jour : en alternance (un jour sur deux), la vendange seulement si elle a au moins 3 grappes. */
export function pickJeu(day: string, vendangeOk: boolean): JeuKind {
  let h = 0
  for (const ch of day) h += ch.charCodeAt(0)
  return h % 2 === 0 && vendangeOk ? 'vendange' : 'trous'
}

export type JeuNote = 'good' | 'hard' | 'again'

/** Note de la carte d'après le nombre d'erreurs sur le mot. */
export function jeuNote(misses: number): JeuNote {
  return misses <= 0 ? 'good' : misses === 1 ? 'hard' : 'again'
}
