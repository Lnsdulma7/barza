// Boss de grammaire du monde anglais : les 8 boss d'Apprendre de la quête anglaise (content/quete/quete.en.json),
// un par ville, rattachés aux leçons d'anglais les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteEn from '../../content/quete/quete.en.json'
import voyageEn from '../../content/voyage/voyage.en.json'
import { bossDuMonde, type LeconsBoss } from './boss-monde'

const LESSONS: LeconsBoss = {
  kelpie: { slugs: ['past-simple', 'simple-past-vs-perfect', 'present-perfect-experience'], label: 'past simple · present perfect · irregular verbs' },
  afanc: { slugs: ['going-to', 'future-perfect', 'future-past'], label: 'be going to · future perfect · future in the past' },
  brownie: { slugs: ['possessives', 'have-present', 'adjectives-place', 'to-be-present'], label: 'possessives · have · adjectives' },
  knocker: { slugs: ['telling-time', 'by-transport', 'where-is'], label: 'at, on, in · by · where is' },
  selkie: { slugs: ['reported-speech', 'could-requests'], label: 'said that · asked if · could' },
  greenman: { slugs: ['some-any', 'much-many', 'quantifiers'], label: 'some, any · much, many · a number of' },
  boggart: { slugs: ['phrasal-verbs', 'causative-verbs'], label: 'phrasal verbs · make, let, have, get' },
  grendel: { slugs: ['past-perfect', 'third-conditional', 'modal-perfect', 'past-continuous'], label: 'past perfect · third conditional · modals in the past' },
}

export const EN_GRAM_BOSSES = bossDuMonde('en', queteEn, voyageEn, LESSONS)
