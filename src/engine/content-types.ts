// Types du contenu (format 3) : miroir TypeScript de content/schema/pack-3.schema.json.
// Référence : doc « Barza — Schéma du contenu et de la sauvegarde ».

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B1+' | 'B2' | 'B2+' | 'C1' | 'C2'
export type ReviewStatus = 'ok' | 'doute' | 'natif-requis'

import type { LangCode, Localized } from './langs'

export interface Example {
  /** Texte dans la langue apprise du pack. */
  text: string
  fr: string
  /** Japonais : même phrase avec les lectures des kanji, `食[た]べる` (voir ecritures-ja.ts). */
  ruby?: string
  /** Traduction anglaise, affichée à la place du français quand l'interface est en anglais. */
  en?: string
}

interface ItemBase {
  id: string
  level: CefrLevel
  tags: string[]
  fr: string
  /** Japonais : texte avec les lectures des kanji, `食[た]べる` (voir ecritures-ja.ts). */
  ruby?: string
  /** Variante régionale (ex. moldave) : code et note d'usage. */
  region?: { code: string; note: Localized }
  review?: { status: ReviewStatus; note?: string }
  see?: string[]
  deprecated?: boolean
}

export interface VocabItem extends ItemBase {
  type: 'vocab'
  /** Texte dans la langue apprise du pack. */
  text: string
  pos: 'nom' | 'verbe' | 'adjectif' | 'adverbe' | 'pronom' | 'préposition' | 'conjonction' | 'numéral' | 'classificateur' | 'particule' | 'interjection' | 'autre'
  gender?: 'm' | 'f' | 'n'
  forms?: Record<string, string>
  /** Variantes acceptées et affichées (ex. diminutifs courants : verișor pour văr). */
  alt?: { text: string; note?: Localized }[]
  examples: Example[]
}

export interface PhraseItem extends ItemBase {
  type: 'phrase'
  text: string
  register?: 'familier' | 'courant' | 'soutenu'
  literal?: Localized
  /** Variantes acceptées et affichées (ex. « Ieșiți la următoarea? »). */
  alt?: { text: string; note?: Localized }[]
  examples: Example[]
}

export interface ExerciseItem extends ItemBase {
  type: 'exercise'
  kind: 'cloze' | 'order' | 'transform' | 'error-spot' | 'minimal-pair' | 'choice'
  /** Consigne en français (« Complète la phrase », « Touche le mot faux »…). */
  instruction?: Localized
  /**
   * cloze : texte avec {{réponse}} ; error-spot : phrase fautive ; transform : texte de départ ;
   * order : la phrase correcte (mélangée par l'app) ; choice : la question.
   */
  prompt: string
  /** Propositions (cloze à un trou, choice). Absent = réponse à taper. */
  options?: string[]
  /** cloze/transform/order/choice : { "1": [...] } ; error-spot : { faux: [mots fautifs], correct: [phrases corrigées] }. */
  accept: Record<string, string[]>
  explain?: Localized
}

export interface LessonScene {
  /** Lieu et personnages (« Chez bunica, à Orhei »). */
  where: Localized
  lines: { who?: string; ro: string; fr: string; en?: string }[]
  /** Markdown : ce que la règle apporte dans cette scène. */
  note: Localized
}

export interface LessonStep {
  title: Localized
  /** Markdown (même syntaxe que body). */
  body: Localized
  /** Petit test à révéler : question, puis réponse (Markdown). */
  check?: { q: Localized; a: Localized }
}

export interface LessonItem extends ItemBase {
  type: 'lesson'
  title: Localized
  /** Extrait roumain affiché sous le titre (« casa vecinului · cartea Mariei »). */
  teaser?: string
  /**
   * « À retenir » : résumé court de la règle (Markdown : paragraphes, **gras**, *italique*, listes,
   * tableaux, [[terme|libellé]] pour un mot du glossaire). Ses tableaux alimentent le Mémo.
   */
  body: Localized
  /** « L'idée » : la règle en une ou deux phrases simples, en partant du français. */
  idea?: Localized
  /** Leçons à lire avant (IDs). */
  before?: string[]
  /** « Dans la vraie vie » : une petite scène où la règle sert, puis pourquoi elle sert. */
  scene?: LessonScene
  /** « Pas à pas » : la règle découpée en petites étapes, chacune avec un petit test facultatif. */
  steps?: LessonStep[]
  /** Exemples avec audio et mots touchables. */
  examples?: Example[]
  /** Piège à éviter (Markdown court). */
  pitfall?: Localized
  exercises: string[]
  boss?: string
}

export interface VerbItem extends ItemBase {
  type: 'verb'
  inf: string
  group: 'a' | 'ea' | 'e' | 'i' | 'î'
  boss?: boolean
  forms: Record<string, string | string[]>
  alternations?: string[]
}

export interface StoryToken {
  t: string
  ref?: string
  gloss?: string
}

export interface StoryItem extends ItemBase {
  type: 'story'
  title: Localized
  sentences: { ro: string; fr: string; speaker?: string; tokens?: StoryToken[] }[]
}

export interface RoleplayChoice {
  ro: string
  fr: string
  next: string | null
  ok: boolean
  remark?: Localized
}

export interface RoleplayItem extends ItemBase {
  type: 'roleplay'
  title: Localized
  start: string
  nodes: Record<string, { speaker: string; ro: string; fr: string; choices: RoleplayChoice[] }>
}

export interface CultureItem extends ItemBase {
  type: 'culture'
  title: Localized
  body: Localized
  vocab?: string[]
}

export type ContentItem =
  | VocabItem
  | PhraseItem
  | ExerciseItem
  | LessonItem
  | VerbItem
  | StoryItem
  | RoleplayItem
  | CultureItem

export interface PackManifest {
  id: string
  version: string
  title: Localized
  level: CefrLevel
  tags: string[]
  requires?: string[]
  /** Pack « à la demande » (v0.16, mots des histoires) : une carte n'est créée que si l'apprenant ajoute le mot. */
  optIn?: boolean
  unlock?: { lieu?: string; rang?: CefrLevel }
  reviewedAt: string
  changelog: { version: string; date: string; note: string }[]
}

export interface Pack {
  $schema?: string
  formatVersion: 3
  /** Langue apprise du pack (celle des champs `text`, `inf`, `forms`…). */
  lang: LangCode
  /** Langues dans lesquelles les textes d'explication sont fournis (au moins une). */
  sources: LangCode[]
  pack: PackManifest
  items: ContentItem[]
}

export const ID_PREFIX: Record<ContentItem['type'], string> = {
  vocab: 'voc.',
  phrase: 'exp.',
  exercise: 'ex.',
  lesson: 'gram.',
  verb: 'verb.',
  story: 'hist.',
  roleplay: 'jdr.',
  culture: 'cult.',
}
