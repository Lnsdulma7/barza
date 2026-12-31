// Boss de grammaire du monde swahili : les 8 boss d'Apprendre de la quête (content/quete/quete.sw.json, déjà chargé par db/world : pas de nouvel import de contenu par langue),
// un par ville, rattachés aux leçons de swahili les plus proches de leur notion. Répliques et villes lues dans le contenu.
import { QUETE_SW, VOYAGE_SW } from '../db/world'
import { bossDuMonde, type LeconsBoss } from './boss-monde'

const LESSONS: LeconsBoss = {
  kenge: { slugs: ['m-wa', 'ki-vi', 'm-mi', 'ji-ma', 'n-n'], label: 'mtu → watu · kitabu → vitabu' },
  kibwengo: { slugs: ['kiambishi-nafsi', 'kiambishi-tendwa', 'viwakilishi'], label: 'ninakuona · unaniona' },
  kima: { slugs: ['mahali-ni', 'po-ko-mo', 'pa-ku-mu'], label: 'nyumbani · sokoni · mjini' },
  kobe: { slugs: ['na-sasa', 'li-zamani', 'ta-baadaye', 'me-timilifu'], label: '-na- · -li- · -ta- · -me-' },
  fisi: { slugs: ['kukanusha-sasa', 'kukanusha-zamani', 'kukanusha-baadaye', 'ja-bado'], label: 'si- · ha- · -ku- · -ta- · -ja-' },
  kinyonga: { slugs: ['kivumishi', 'vimiliki', 'a-unganifu', 'viashiria'], label: 'kitabu kizuri changu' },
  kanga: { slugs: ['tendea', 'tendwa'], label: '-ea · -wa' },
  kakakuona: { slugs: ['amba', 'ye-o'], label: 'ambaye · -ye- · -o-' },
}

export const SW_GRAM_BOSSES = bossDuMonde('sw', QUETE_SW, VOYAGE_SW, LESSONS)
