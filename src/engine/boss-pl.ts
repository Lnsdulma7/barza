// Boss de grammaire du monde polonais : les 8 boss d'Apprendre de la quête (content/quete/quete.pl.json),
// un par ville, rattachés aux leçons de polonais les plus proches de leur notion. Répliques et villes lues dans le contenu.
import quetePl from '../../content/quete/quete.pl.json'
import voyagePl from '../../content/voyage/voyage.pl.json'
import { bossDuMonde, type LeconsBoss } from './boss-monde'

const LESSONS: LeconsBoss = {
  klobuk: { slugs: ['moj-moja', 'swoj'], label: 'mój · twój · swój' },
  kaczka: { slugs: ['trzeba-mozna'], label: 'trzeba · można · nie wolno' },
  krasnoludek: { slugs: ['stopniowanie', 'przymiotnik'], label: 'mniejszy · większy · niż' },
  goplana: { slugs: ['lubie-podoba', 'celownik', 'zaimki-krotkie'], label: 'mi · ci · podoba mi się' },
  flisak: { slugs: ['narzednik'], label: 'jestem flisakiem · z żabami' },
  planetnik: { slugs: ['przyimki-miejsca', 'w-na-gdzie'], label: 'na chmurze · nad górami · pod chmurą' },
  bebok: { slugs: ['sie'], label: 'chowam się · boję się' },
  licho: { slugs: ['zeby', 'mowa-zalezna'], label: 'że · żeby' },
}

export const PL_GRAM_BOSSES = bossDuMonde('pl', quetePl, voyagePl, LESSONS)
