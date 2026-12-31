// Boss de grammaire du monde swahili : les 8 boss d'Apprendre de la quête (content/quete/quete.sw.json, chargé à la demande par db/world
// seulement quand le swahili est la langue apprise : pas d'import de contenu par langue, voir tests/performance-gardefous.test.ts),
// un par ville, rattachés aux leçons de swahili les plus proches de leur notion. Répliques et villes lues dans le contenu.
import { WORLD_QUETE, WORLD_VOYAGE } from '../db/world'
import { bossDuMonde, type LeconsBoss } from './boss-monde'
import { BOOT_TARGET_LANG } from './langs'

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

export const gramBossesSw = (quete: Parameters<typeof bossDuMonde>[1], voyage: Parameters<typeof bossDuMonde>[2]) => bossDuMonde('sw', quete, voyage, LESSONS)

/** Vide tant que le swahili n'est pas la langue apprise : le monde de cette langue n'est alors pas chargé. */
export const SW_GRAM_BOSSES = BOOT_TARGET_LANG === 'sw' ? gramBossesSw(WORLD_QUETE, WORLD_VOYAGE) : []
