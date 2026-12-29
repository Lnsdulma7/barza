// Boss de grammaire du monde russe : les 8 boss d'Apprendre de la quête (content/quete/quete.ru.json),
// un par ville, rattachés aux leçons de russe les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteRu from '../../content/quete/quete.ru.json'
import voyageRu from '../../content/voyage/voyage.ru.json'
import { bossDuMonde, type LeconsBoss } from './boss-monde'

const LESSONS: LeconsBoss = {
  leshi: { slugs: ['sravnenie', 'kakoy-tsvet'], label: 'выше · больше, чем' },
  domovoi: { slugs: ['moy-moya', 'u-menya-est'], label: 'мой · моя · у меня есть' },
  kikimora: { slugs: ['sya', 'glagoly-at'], label: 'смеяться · встречаться' },
  morozko: { slugs: ['kholodno', 'mne-grustno', 'nravitsya'], label: 'мне весело · холодно' },
  kolobok: { slugs: ['idti-khodit', 'idti-v-kuda', 'iz-genitif'], label: 'идти · ходить · из' },
  liagouchka: { slugs: ['budu', 'buduschee-sov'], label: 'я буду · я испеку' },
  emelia: { slugs: ['hotet-present', 'mozhno-nado'], label: 'хочу · могу · можно' },
  shurale: { slugs: ['odin-dva', 'net-genitif'], label: 'два часа · одна · две' },
}

export const RU_GRAM_BOSSES = bossDuMonde('ru', queteRu, voyageRu, LESSONS)
