// Boss de grammaire du monde anglais : les 8 boss d'Apprendre de la quête anglaise (content/quete/quete.en.json),
// un par ville, rattachés aux leçons d'anglais les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteEn from '../../content/quete/quete.en.json'
import voyageEn from '../../content/voyage/voyage.en.json'
import type { GramBoss } from './boss'

interface Line { text: string; fr: string }
interface EnCity { stage: string; apprendreBoss: { id: string; name: string; lines: Record<'defi' | 'vaincu', Line>; topic: { fr: string; en: string } } }

/** Leçons (`gram.en.<slug>`) qui nourrissent chaque boss, et leur résumé affiché à l'intro. */
const LESSONS: Record<string, { slugs: string[]; label: string }> = {
  kelpie: { slugs: ['past-simple', 'simple-past-vs-perfect', 'present-perfect-experience'], label: 'past simple · present perfect · irregular verbs' },
  afanc: { slugs: ['going-to', 'future-perfect', 'future-past'], label: 'be going to · future perfect · future in the past' },
  brownie: { slugs: ['possessives', 'have-present', 'adjectives-place', 'to-be-present'], label: 'possessives · have · adjectives' },
  knocker: { slugs: ['telling-time', 'by-transport', 'where-is'], label: 'at, on, in · by · where is' },
  selkie: { slugs: ['reported-speech', 'could-requests'], label: 'said that · asked if · could' },
  greenman: { slugs: ['some-any', 'much-many', 'quantifiers'], label: 'some, any · much, many · a number of' },
  boggart: { slugs: ['phrasal-verbs', 'causative-verbs'], label: 'phrasal verbs · make, let, have, get' },
  grendel: { slugs: ['past-perfect', 'third-conditional', 'modal-perfect', 'past-continuous'], label: 'past perfect · third conditional · modals in the past' },
}

const stageName = (id: string) => (voyageEn.stages as { id: string; name: string }[]).find((s) => s.id === id)?.name ?? id

export const EN_GRAM_BOSSES: GramBoss[] = (queteEn.cities as unknown as EnCity[]).map(({ stage, apprendreBoss: b }) => ({
  id: b.id,
  name: b.name,
  stage,
  stageName: stageName(stage),
  title: `${b.name} · ${b.topic.en.replace(/^[^·]*·\s*/, '')}`,
  lessons: LESSONS[b.id].slugs.map((s) => `gram.en.${s}`),
  lessonsLabel: LESSONS[b.id].label,
  intro: { ro: b.lines.defi.text, fr: b.lines.defi.fr },
  win: { ro: b.lines.vaincu.text, fr: b.lines.vaincu.fr },
}))
