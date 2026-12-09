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
  examples: Example[]
}

export interface PhraseItem extends ItemBase {
  type: 'phrase'
  ro: string
  register?: 'familier' | 'courant' | 'soutenu'
  literal?: string
  examples: Example[]
}

export interface ExerciseItem extends ItemBase {
  type: 'exercise'
  kind: 'cloze' | 'order' | 'transform' | 'error-spot' | 'minimal-pair' | 'choice'
  prompt: string
  accept: Record<string, string[]>
  explain?: string
  /** Choix proposés (bonne réponse comprise), pour kind « choice ». */
  options?: string[]
}

export interface LessonItem extends ItemBase {
  type: 'lesson'
  title: string
  body: string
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
