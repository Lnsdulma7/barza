// Boss de grammaire du monde espagnol : les 8 boss d'Apprendre de la quête anglaise (content/quete/quete.es.json),
// un par ville, rattachés aux leçons d’espagnol les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteEs from '../../content/quete/quete.es.json'
import voyageEs from '../../content/voyage/voyage.es.json'
import { bossDuMonde, type LeconsBoss } from './boss-monde'

const LESSONS: LeconsBoss = {
  trasgu: { slugs: ['gustar-present', 'gustar-verbos'], label: 'gustar · encantar · interesar' },
  encantada: { slugs: ['reflexivos', 'doler-present'], label: 'verbos reflexivos · me levanto · me llamo' },
  cuelebre: { slugs: ['posesivos', 'tener-present'], label: 'posesivos · mi, tu, su · mío, tuyo' },
  nassos: { slugs: ['hora-ser', 'ir-presente'], label: 'la hora · números · fechas' },
  serrana: { slugs: ['por-para', 'estar-lugar'], label: 'por y para' },
  gamusino: { slugs: ['negacion', 'hay-present'], label: 'nada · nadie · nunca · ningún' },
  garoe: { slugs: ['perifrasis', 'ir-a-infinitivo'], label: 'estar + gerundio · perífrasis' },
  meiga: { slugs: ['perfecto-compuesto', 'pluscuamperfecto', 'hay-present'], label: 'haber · pretérito perfecto · pluscuamperfecto' },
}

export const ES_GRAM_BOSSES = bossDuMonde('es', queteEs, voyageEs, LESSONS)
