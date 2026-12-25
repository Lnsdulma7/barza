// « Visites » de Lire & parler : une histoire, une conversation avec le même personnage et un texte à écrire,
// sur le même sujet. Logique pure : quelles étapes, lesquelles sont faites, laquelle vient ensuite.
import type { Story, StoryProgress } from './histoires'
import type { ConvProgress } from './conversation'

export type StepKind = 'lire' | 'parler' | 'ecrire'

export interface VisitInput {
  story: Story
  progress: StoryProgress | undefined
  /** Identifiant de la conversation liée à l'histoire, s'il y en a une. */
  convId: string | undefined
  conv: Record<string, ConvProgress>
  /** Sujets du journal déjà écrits (champ `prompt` des textes). */
  written: ReadonlySet<string>
}

export interface VisitStep { kind: StepKind; done: boolean }
export interface Visit {
  story: Story
  topic: string
  steps: VisitStep[]
  /** Première étape à faire ; -1 si la visite est terminée. */
  next: number
  started: boolean
}

/** Conversation liée à chaque histoire (une conversation par visite). */
export const CONV_OF_STORY: Record<string, string> = {
  'hist.b1.placintele-bunicii': 'conv.bunica.visite',
  'hist.b1.sambata-la-piata': 'conv.lilia.piata',
  'hist.b1.rutiera-de-dimineata': 'conv.nicu.rutiera',
  'hist.b1.petitul': 'conv.nanas.petitul',
  'hist.b1.drumul-spre-soroca': 'conv.nicu.soroca',
  'hist.b1.la-cumatra-la-cafea': 'conv.cumatra.cafea',
  'hist.b1.nunta-lui-andrei': 'conv.nanas.nunta',
  'hist.b1.culesul-viei': 'conv.andrei.vie',
  // Anglais
  'hist.a1.en-new-friend': 'conv.olly.friend',
  'hist.a1.en-nan-peggy': 'conv.peggy.lunch',
  'hist.a1.en-bakery': 'conv.rosie.bakery',
  'hist.a2.en-train': 'conv.dev.train',
  'hist.a2.en-lost': 'conv.hamish.lost',
  'hist.a2.en-weekend': 'conv.morwenna.weekend',
  'hist.b1.en-doctor': 'conv.rosie.doctor',
  'hist.b1.en-debate': 'conv.dev.debate',
  'hist.b1.en-green': 'conv.rosie.green',
  'hist.b1.en-adventure': 'conv.hamish.woods',
}

/** Sujet du journal lié à chaque histoire ; les autres histoires utilisent le sujet générique. */
export const TOPIC_OF_STORY: Record<string, string> = {
  'hist.b1.placintele-bunicii': 'vPlacintele',
  'hist.b1.sambata-la-piata': 'vPiata',
  'hist.b1.rutiera-de-dimineata': 'vRutiera',
  'hist.b1.petitul': 'vPetitul',
  'hist.b1.drumul-spre-soroca': 'vSoroca',
  'hist.b1.la-cumatra-la-cafea': 'vCumatra',
  'hist.b1.nunta-lui-andrei': 'vNunta',
  'hist.b1.culesul-viei': 'vVendange',
}
export const GENERIC_TOPIC = 'vHistoire'

/** Sujet propre à l'histoire ; sans sujet dédié : « vHistoire:<id> », unique par histoire (le titre vient de `topicKey`). */
export const topicOfStory = (id: string): string => TOPIC_OF_STORY[id] ?? `${GENERIC_TOPIC}:${id}`
/** Clé du catalogue `journal.sujets` pour un sujet. */
export const topicKey = (topic: string): string => topic.split(':')[0]

export function buildVisit(i: VisitInput): Visit {
  const topic = topicOfStory(i.story.id)
  const read = !!i.progress?.doneAt
  const steps: VisitStep[] = [{ kind: 'lire', done: read }]
  if (i.convId) steps.push({ kind: 'parler', done: (i.conv[i.convId]?.done ?? 0) > 0 })
  steps.push({ kind: 'ecrire', done: i.written.has(topic) })
  const next = steps.findIndex((s) => !s.done)
  const started = read || !!i.progress && (i.progress.pos > 0 || i.progress.touched.length > 0)
  return { story: i.story, topic, steps, next, started }
}

/** La visite à proposer : la première pas terminée (et déjà commencée ou, à défaut, la première). */
export function currentVisit(visits: Visit[]): Visit | undefined {
  return visits.find((v) => v.next >= 0 && v.started) ?? visits.find((v) => v.next >= 0)
}
