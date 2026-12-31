// Boss de grammaire du monde grec : les 8 boss d'Apprendre de la quête (content/quete/quete.el.json),
// un par ville, rattachés aux leçons de grec les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteEl from '../../content/quete/quete.el.json'
import voyageEl from '../../content/voyage/voyage.el.json'
import { bossDuMonde, type LeconsBoss } from './boss-monde'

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

export const EL_GRAM_BOSSES = bossDuMonde('el', queteEl, voyageEl, LESSONS)
