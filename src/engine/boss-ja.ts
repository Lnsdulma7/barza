// Boss de grammaire du monde japonais : les 8 boss d'Apprendre de la quête (content/quete/quete.ja.json, chargé à la demande par db/world
// seulement quand le japonais est la langue apprise : pas d'import de contenu par langue, voir tests/performance-gardefous.test.ts),
// un par ville, rattachés aux leçons de japonais les plus proches de leur notion. Répliques et villes lues dans le contenu.
import { WORLD_QUETE, WORLD_VOYAGE } from '../db/world'
import { bossDuMonde, type LeconsBoss } from './boss-monde'
import { BOOT_TARGET_LANG } from './langs'

const LESSONS: LeconsBoss = {
  nurikabe: { slugs: ['wa-desu', 'ka-shitsumon', 'wo-mokutekigo', 'ni-he-de'], label: 'は · か · を · に · へ · で' },
  chochin: { slugs: ['i-keiyoushi', 'na-keiyoushi'], label: 'たかい やま · しずかな まち' },
  kasa: { slugs: ['te-kei', 'te-kudasai', 'te-imasu'], label: '〜て · 〜てください · 〜ています' },
  bakeneko: { slugs: ['nai-kei', 'ta-kei-futsu'], label: '〜ない · 〜た' },
  rokurokubi: { slugs: ['tara-conditionnel', 'ba-conditionnel', 'to-nara'], label: '〜たら · 〜ば · 〜と · 〜なら' },
  nopperabo: { slugs: ['ukemi', 'shieki'], label: '〜られる · 〜させる' },
  yamabiko: { slugs: ['rentaikei', 'koto-no'], label: 'きのう みた ゆめ · 〜こと · 〜の' },
  zashiki: { slugs: ['sonkeigo', 'kenjougo', 'teineigo-keigo'], label: 'いらっしゃる · うかがう · ございます' },
}

export const gramBossesJa = (quete: Parameters<typeof bossDuMonde>[1], voyage: Parameters<typeof bossDuMonde>[2]) => bossDuMonde('ja', quete, voyage, LESSONS)

/** Vide tant que le japonais n'est pas la langue apprise : le monde de cette langue n'est alors pas chargé. */
export const JA_GRAM_BOSSES = BOOT_TARGET_LANG === 'ja' ? gramBossesJa(WORLD_QUETE, WORLD_VOYAGE) : []
