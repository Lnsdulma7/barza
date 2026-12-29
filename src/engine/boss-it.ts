// Boss de grammaire du monde italien : les 8 boss d'Apprendre de la quête (content/quete/quete.it.json),
// un par ville, rattachés aux leçons d’italien les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteIt from '../../content/quete/quete.it.json'
import voyageIt from '../../content/voyage/voyage.it.json'
import { bossDuMonde, type LeconsBoss } from './boss-monde'

const LESSONS: LeconsBoss = {
  linchetto: { slugs: ['che-ore-sono', 'essere-presente'], label: 'Numeri · che ore sono? · sono le tre' },
  salvadego: { slugs: ['verbi-modali', 'presente-are'], label: 'Verbi modali · posso · voglio · devo' },
  mbriana: { slugs: ['piacere-presente', 'pronomi-indiretti'], label: 'piacere · mi piace · mi piacciono' },
  gatto: { slugs: ['comparativi', 'colori-accordo'], label: 'Comparativi · più grande di · il più furbo' },
  giufa: { slugs: ['imperativo-tu', 'imperativo-lei'], label: 'Imperativo · vieni! · guarda! · prendi!' },
  marabbecca: { slugs: ['preposizioni-articolate', 'andare-presente'], label: 'Preposizioni articolate · nel · sul · dal' },
  anguana: { slugs: ['stare-gerundio', 'presente-are'], label: 'stare + gerundio · sto lavando' },
  badalisc: { slugs: ['discorso-indiretto', 'passato-prossimo-avere'], label: 'Discorso indiretto · ha detto che…' },
}

export const IT_GRAM_BOSSES = bossDuMonde('it', queteIt, voyageIt, LESSONS)
