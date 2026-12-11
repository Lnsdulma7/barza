// Types du contenu : miroir TypeScript de content/schema/pack-1.schema.json.
// Référence : doc « Barza — Schéma du contenu et de la sauvegarde ».

export type CefrLevel = 'B1' | 'B1+' | 'B2' | 'B2+' | 'C1'
export type ReviewStatus = 'ok' | 'doute' | 'natif-requis'

export interface Example {
  ro: string
  fr: string
}

interface ItemBase {
  id: string
  level: CefrLevel
  tags: string[]
  fr: string
  md?: { note: string }
  review?: { status: ReviewStatus; note?: string }
  see?: string[]
  deprecated?: boolean
}

export interface VocabItem extends ItemBase {
  type: 'vocab'
  ro: string
  pos: 'nom' | 'verbe' | 'adjectif' | 'adverbe' | 'pronom' | 'préposition' | 'conjonction' | 'numéral' | 'interjection' | 'autre'
  gender?: 'm' | 'f' | 'n'
  forms?: Record<string, string>
  /** Variantes acceptées et affichées (ex. diminutifs courants : verișor pour văr). */
  alt?: { ro: string; note?: string }[]
  examples: Example[]
}

export interface PhraseItem extends ItemBase {
  type: 'phrase'
  ro: string
  register?: 'familier' | 'courant' | 'soutenu'
  literal?: string
  /** Variantes acceptées et affichées (ex. « Ieșiți la următoarea? »). */
  alt?: { ro: string; note?: string }[]
  examples: Example[]
}

export interface ExerciseItem extends ItemBase {
  type: 'exercise'
  kind: 'cloze' | 'order' | 'transform' | 'error-spot' | 'minimal-pair' | 'choice'
  /** Consigne en français (« Complète la phrase », « Touche le mot faux »…). */
  instruction?: string
  /**
   * cloze : texte avec {{réponse}} ; error-spot : phrase fautive ; transform : texte de départ ;
   * order : la phrase correcte (mélangée par l'app) ; choice : la question.
   */
  prompt: string
  /** Propositions (cloze à un trou, choice). Absent = réponse à taper. */
  options?: string[]
  /** cloze/transform/order/choice : { "1": [...] } ; error-spot : { faux: [mots fautifs], correct: [phrases corrigées] }. */
  accept: Record<string, string[]>
  explain?: string
}

export interface LessonScene {
  /** Lieu et personnages (« Chez bunica, à Orhei »). */
  where: string
  lines: { who?: string; ro: string; fr: string }[]
  /** Markdown : ce que la règle apporte dans cette scène. */
  note: string
}

export interface LessonStep {
  title: string
  /** Markdown (même syntaxe que body). */
  body: string
  /** Petit test à révéler : question, puis réponse (Markdown). */
  check?: { q: string; a: string }
}

export interface LessonItem extends ItemBase {
  type: 'lesson'
  title: string
  /** Extrait roumain affiché sous le titre (« casa vecinului · cartea Mariei »). */
  teaser?: string
  /**
   * « À retenir » : résumé court de la règle (Markdown : paragraphes, **gras**, *italique*, listes,
   * tableaux, [[terme|libellé]] pour un mot du glossaire). Ses tableaux alimentent le Mémo.
   */
  body: string
  /** « L'idée » : la règle en une ou deux phrases simples, en partant du français. */
  idea?: string
  /** Leçons à lire avant (IDs). */
  before?: string[]
  /** « Dans la vraie vie » : une petite scène où la règle sert, puis pourquoi elle sert. */
  scene?: LessonScene
  /** « Pas à pas » : la règle découpée en petites étapes, chacune avec un petit test facultatif. */
  steps?: LessonStep[]
  /** Exemples avec audio et mots touchables. */
  examples?: Example[]
  /** Piège à éviter (Markdown court). */
  pitfall?: string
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
  title: string
  sentences: { ro: string; fr: string; speaker?: string; tokens?: StoryToken[] }[]
}

export interface RoleplayChoice {
  ro: string
  fr: string
  next: string | null
  ok: boolean
  remark?: string
}

export interface RoleplayItem extends ItemBase {
  type: 'roleplay'
  title: string
  start: string
  nodes: Record<string, { speaker: string; ro: string; fr: string; choices: RoleplayChoice[] }>
}

export interface CultureItem extends ItemBase {
  type: 'culture'
  title: string
  body: string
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
  title: string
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
  formatVersion: 1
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
