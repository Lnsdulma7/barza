// Boss de grammaire du monde italien : les 8 boss d'Apprendre de la quête (content/quete/quete.it.json),
// un par ville, rattachés aux leçons d’italien les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteIt from '../../content/quete/quete.it.json'
import voyageIt from '../../content/voyage/voyage.it.json'
import type { GramBoss } from './boss'

interface Line { text: string; fr: string }
interface ItCity { stage: string; apprendreBoss: { id: string; name: string; lines: Record<'defi' | 'vaincu', Line>; topic: { fr: string; en: string } } }

/** Leçons (`gram.it.<slug>`) qui nourrissent chaque boss, et leur résumé affiché à l'intro. */
const LESSONS: Record<string, { slugs: string[]; label: string }> = {
  linchetto: { slugs: ['che-ore-sono', 'essere-presente'], label: 'Numeri · che ore sono? · sono le tre' },
  salvadego: { slugs: ['verbi-modali', 'presente-are'], label: 'Verbi modali · posso · voglio · devo' },
  mbriana: { slugs: ['piacere-presente', 'pronomi-indiretti'], label: 'piacere · mi piace · mi piacciono' },
  gatto: { slugs: ['comparativi', 'colori-accordo'], label: 'Comparativi · più grande di · il più furbo' },
  giufa: { slugs: ['imperativo-tu', 'imperativo-lei'], label: 'Imperativo · vieni! · guarda! · prendi!' },
  marabbecca: { slugs: ['preposizioni-articolate', 'andare-presente'], label: 'Preposizioni articolate · nel · sul · dal' },
  anguana: { slugs: ['stare-gerundio', 'presente-are'], label: 'stare + gerundio · sto lavando' },
  badalisc: { slugs: ['discorso-indiretto', 'passato-prossimo-avere'], label: 'Discorso indiretto · ha detto che…' },
}

const stageName = (id: string) => (voyageIt.stages as { id: string; name: string }[]).find((s) => s.id === id)?.name ?? id

export const IT_GRAM_BOSSES: GramBoss[] = (queteIt.cities as unknown as ItCity[]).map(({ stage, apprendreBoss: b }) => ({
  id: b.id,
  name: b.name,
  stage,
  stageName: stageName(stage),
  title: `${b.name} · ${b.topic.fr.replace(/^[^·]*·\s*/, '')}`,
  lessons: LESSONS[b.id].slugs.map((s) => `gram.it.${s}`),
  lessonsLabel: LESSONS[b.id].label,
  intro: { ro: b.lines.defi.text, fr: b.lines.defi.fr },
  win: { ro: b.lines.vaincu.text, fr: b.lines.vaincu.fr },
}))
