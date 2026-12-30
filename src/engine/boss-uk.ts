// Boss de grammaire du monde ukrainien : les 8 boss d'Apprendre de la quête (content/quete/quete.uk.json),
// un par ville, rattachés aux leçons d'ukrainien les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteUk from '../../content/quete/quete.uk.json'
import voyageUk from '../../content/voyage/voyage.uk.json'
import { bossDuMonde, type LeconsBoss } from './boss-monde'

const LESSONS: LeconsBoss = {
  rukavychka: { slugs: ['miy-moya', 'svii'], label: 'мій · твій · наш' },
  lisovyk: { slugs: ['treba-mozhna'], label: 'треба · можна · не можна' },
  kotyhoroshko: { slugs: ['porivniannia', 'prykmetnyk'], label: 'менший · сильніший · ніж' },
  mykyta: { slugs: ['liubliu-podobaietsia', 'davalnyi', 'zaimennyky-vidminky'], label: 'мені подобається · тобі' },
  kotsky: { slugs: ['orudnyi'], label: 'я — пан · з хвостом' },
  ivasyk: { slugs: ['pryimennyky-mistsia', 'de-v-na'], label: 'на · над · під · біля' },
  shchedryk: { slugs: ['sia'], label: 'вмиваюся · одягаюся' },
  sova: { slugs: ['shchob', 'nepriama-mova'], label: 'що · щоб' },
}

export const UK_GRAM_BOSSES = bossDuMonde('uk', queteUk, voyageUk, LESSONS)
