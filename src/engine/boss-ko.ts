// Boss de grammaire du monde coréen : les 8 boss d'Apprendre de la quête (content/quete/quete.ko.json, chargé à la demande par db/world
// seulement quand le coréen est la langue apprise : pas d'import de contenu par langue, voir tests/performance-gardefous.test.ts),
// un par ville, rattachés aux leçons de coréen les plus proches de leur notion. Répliques et villes lues dans le contenu.
import { WORLD_QUETE, WORLD_VOYAGE } from '../db/world'
import { bossDuMonde, type LeconsBoss } from './boss-monde'
import { BOOT_TARGET_LANG } from './langs'

const LESSONS: LeconsBoss = {
  samjok: { slugs: ['particules-theme-sujet', 'eul-reul', 'e-eseo', 'wa-gwa-hago-do'], label: '은/는 · 이/가 · 을/를 · 에서' },
  dalgyal: { slugs: ['ida-yeyo', 'haeyoche-present', 'hapnida'], label: '-아요/어요 · -ㅂ니다' },
  bulgae: { slugs: ['chiffres-sino-natifs', 'compteurs', 'heure-date'], label: '하나 · 일 · 개 · 시' },
  cheonma: { slugs: ['passe-eot', 'an-ji-anta'], label: '-았/었- · 안 · -지 않다' },
  bonghwang: { slugs: ['go-enchainer', 'eoseo', 'eunikka'], label: '-고 · -아/어서 · -(으)니까' },
  hyeonmu: { slugs: ['myeon', 'eulkkayo'], label: '-(으)면 · -(으)ㄹ까요' },
  eoduksini: { slugs: ['passif', 'causatif'], label: '이/히/리/기' },
  seongju: { slugs: ['honorifique-si', 'niveaux-de-parole'], label: '-(으)시- · 합쇼체' },
}

export const gramBossesKo = (quete: Parameters<typeof bossDuMonde>[1], voyage: Parameters<typeof bossDuMonde>[2]) => bossDuMonde('ko', quete, voyage, LESSONS)

/** Vide tant que le coréen n'est pas la langue apprise : le monde de cette langue n'est alors pas chargé. */
export const KO_GRAM_BOSSES = BOOT_TARGET_LANG === 'ko' ? gramBossesKo(WORLD_QUETE, WORLD_VOYAGE) : []
