// Packs de contenu → cartes de révision. Logique pure, testée dans tests/packs.test.ts.
import type { CefrLevel, ContentItem, Pack, PhraseItem, VocabItem } from './content-types'
import { needsGloss, swapFrForGloss } from './gloss'
import { getTargetLang, getUiLang, type LangCode } from './langs'
import { cardId, newCard, type StoredCard } from './srs'
import { nommerThemes } from './themes'

export type CardItem = VocabItem | PhraseItem

/** Les éléments qui donnent des cartes de révision en v0.2 : vocabulaire et expressions. */
export function isCardItem(item: ContentItem): item is CardItem {
  return (item.type === 'vocab' || item.type === 'phrase') && !item.deprecated
}

/** Niveaux écrits mais pas encore en ligne : Léo décide de leur publication. Vider la liste d'une langue suffit à les ouvrir. */
const NIVEAUX_RETENUS: Partial<Record<LangCode, CefrLevel[]>> = { pl: ['C1', 'C2'], sw: ['C1', 'C2'] }

/** Pack retenu : il peut être installé, mais ne donne ni carte ni affichage. */
export function estRetenu(pack: Pack): boolean {
  return NIVEAUX_RETENUS[pack.lang]?.includes(pack.pack.level) ?? false
}

/**
 * Les packs de la langue apprise (par défaut celle des réglages). Tout ce qui s'affiche ou se révise vient de ces
 * packs-là : les packs d'une autre langue restent installés mais n'apparaissent ni dans les cartes, ni dans les quiz.
 */
export function packsOfLang(packs: Pack[], lang: LangCode = getTargetLang()): Pack[] {
  const own = packs.filter((p) => p.lang === lang && !estRetenu(p))
  // Les écrans nomment ensuite les thèmes d'après ces paquets ; les packs d'examen n'ont pas de thème et ne doivent rien effacer.
  if (lang === getTargetLang() && own.some((p) => p.items.some((it) => it.tags?.some((t) => t.startsWith('theme:'))))) nommerThemes(own)
  return needsGloss(getUiLang(), lang) ? own.map((p) => withGlosses(p)) : own
}

/**
 * Pack dont les traductions `fr` sont remplacées par la glose de la langue d'interface (`en`, `es`, `de`…, l'anglais en secours) quand elle existe : une interface en anglais
 * montre alors des réponses, des consignes et des exemples en anglais, sans que le moteur ait à choisir une langue
 * (la saisie, les choix et les recherches lisent les mêmes champs). Un pack sans `en` est rendu tel quel.
 */
const glossed = new Map<string, WeakMap<Pack, Pack>>()
export function withGlosses(pack: Pack, ui: string = getUiLang()): Pack {
  let byPack = glossed.get(ui)
  if (!byPack) glossed.set(ui, (byPack = new WeakMap()))
  let out = byPack.get(pack)
  if (!out) {
    out = swapFrForGloss(pack, ui) as Pack
    byPack.set(pack, out)
  }
  return out
}
/** Le pack avec ses traductions dans la langue d'interface, quelle que soit la langue apprise. */
export const enLangueInterface = (pack: Pack): Pack => (needsGloss(getUiLang(), pack.lang) ? withGlosses(pack) : pack)

/** Ancien nom (interface anglaise). */
export const withEnglishGlosses = (pack: Pack): Pack => withGlosses(pack, 'en')

/** Compare deux versions semver simples (x.y.z). */
export function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (d !== 0) return d
  }
  return 0
}

/**
 * Cartes RO→FR à créer pour un pack : une par élément qui n'en a pas encore.
 * Les cartes existantes (et donc la progression) ne sont jamais touchées.
 * Pack « à la demande » (`optIn`) : aucune carte, elles naissent quand l'apprenant ajoute un mot.
 * Les `createdAt` sont espacés d'1 ms pour garder l'ordre du pack dans la file des nouvelles.
 */
export function cardsToCreate(pack: Pack, existingIds: Set<string>, now: Date): StoredCard[] {
  const out: StoredCard[] = []
  if (pack.pack.optIn || estRetenu(pack)) return out
  let i = 0
  for (const item of pack.items) {
    if (!isCardItem(item)) continue
    if (existingIds.has(cardId(item.id, 'rec'))) continue
    out.push(newCard(item.id, 'rec', new Date(now.getTime() + i++)))
  }
  return out
}

/**
 * Index id → élément pour tous les packs installés. Avec `carded` (éléments qui ont une carte), les mots
 * d'un pack « à la demande » sans carte sont laissés de côté : ils n'entrent ni dans le quiz, ni dans
 * Mes cartes, ni dans les statistiques tant que l'apprenant ne les a pas ajoutés.
 */
export function indexItems(packs: Pack[], carded?: Set<string>): Map<string, CardItem> {
  const m = new Map<string, CardItem>()
  for (const p of packs)
    for (const it of p.items)
      if (isCardItem(it) && (!carded || !p.pack.optIn || carded.has(it.id))) m.set(it.id, it)
  return m
}

/** Thème lisible d'un élément, d'après son tag `theme:*`. */
export function themeOf(item: { tags: string[] }): string | undefined {
  return item.tags.find((t) => t.startsWith('theme:'))?.slice(6).replace(/-/g, ' ')
}
