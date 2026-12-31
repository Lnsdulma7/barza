// Boss de grammaire du monde grec : les 8 boss d'Apprendre de la quête (content/quete/quete.el.json, chargé à la demande par db/world
// seulement quand le grec est la langue apprise : pas d'import de contenu par langue, voir tests/performance-gardefous.test.ts),
// un par ville, rattachés aux leçons de grec les plus proches de leur notion. Répliques et villes lues dans le contenu.
import { WORLD_QUETE, WORLD_VOYAGE } from '../db/world'
import { bossDuMonde, type LeconsBoss } from './boss-monde'
import { BOOT_TARGET_LANG } from './langs'

const LESSONS: LeconsBoss = {
  karagiozis: { slugs: ['mou-aresei', 'antonymies'], label: 'μου αρέσει · σου αρέσουν' },
  chelona: { slugs: ['sygkritika', 'ypertatiko'], label: 'πιο αργή από · ο πιο…' },
  martis: { slugs: ['imerominia-kairos', 'ora-meres'], label: 'στις δύο · χιονίζει' },
  koukouvagia: { slugs: ['ktitika', 'antonymies'], label: 'μου · σου · του · της' },
  tzitzikas: { slugs: ['theloboro-na', 'ypotaktiki-na'], label: 'θέλω · μπορώ · πρέπει + να' },
  kavouras: { slugs: ['prothesis-topou', 'epirrimata'], label: 'πάνω · κάτω · δίπλα' },
  meltemi: { slugs: ['rimata-omai', 'rimata-o'], label: 'χτενίζομαι · σηκώνομαι' },
  moira: { slugs: ['oti-pos', 'synthiki-an'], label: 'ότι · αν · για να' },
}

export const gramBossesEl = (quete: Parameters<typeof bossDuMonde>[1], voyage: Parameters<typeof bossDuMonde>[2]) => bossDuMonde('el', quete, voyage, LESSONS)

/** Vide tant que le grec n'est pas la langue apprise : le monde de cette langue n'est alors pas chargé. */
export const EL_GRAM_BOSSES = BOOT_TARGET_LANG === 'el' ? gramBossesEl(WORLD_QUETE, WORLD_VOYAGE) : []
