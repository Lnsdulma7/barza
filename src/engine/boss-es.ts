// Boss de grammaire du monde espagnol : les 8 boss d'Apprendre de la quête anglaise (content/quete/quete.es.json),
// un par ville, rattachés aux leçons d’espagnol les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteEs from '../../content/quete/quete.es.json'
import voyageEs from '../../content/voyage/voyage.es.json'
import type { GramBoss } from './boss'

interface Line { text: string; fr: string }
interface EsCity { stage: string; apprendreBoss: { id: string; name: string; lines: Record<'defi' | 'vaincu', Line>; topic: { fr: string; en: string } } }

/** Leçons (`gram.es.<slug>`) qui nourrissent chaque boss, et leur résumé affiché à l'intro. */
const LESSONS: Record<string, { slugs: string[]; label: string }> = {
  trasgu: { slugs: ['gustar-present', 'gustar-verbos'], label: 'gustar · encantar · interesar' },
  encantada: { slugs: ['reflexivos', 'doler-present'], label: 'verbos reflexivos · me levanto · me llamo' },
  cuelebre: { slugs: ['posesivos', 'tener-present'], label: 'posesivos · mi, tu, su · mío, tuyo' },
  nassos: { slugs: ['hora-ser', 'ir-presente'], label: 'la hora · números · fechas' },
  serrana: { slugs: ['por-para', 'estar-lugar'], label: 'por y para' },
  gamusino: { slugs: ['negacion', 'hay-present'], label: 'nada · nadie · nunca · ningún' },
  garoe: { slugs: ['perifrasis', 'ir-a-infinitivo'], label: 'estar + gerundio · perífrasis' },
  meiga: { slugs: ['perfecto-compuesto', 'pluscuamperfecto', 'hay-present'], label: 'haber · pretérito perfecto · pluscuamperfecto' },
}

const stageName = (id: string) => (voyageEs.stages as { id: string; name: string }[]).find((s) => s.id === id)?.name ?? id

export const ES_GRAM_BOSSES: GramBoss[] = (queteEs.cities as unknown as EsCity[]).map(({ stage, apprendreBoss: b }) => ({
  id: b.id,
  name: b.name,
  stage,
  stageName: stageName(stage),
  title: `${b.name} · ${b.topic.fr.replace(/^[^·]*·\s*/, '')}`,
  lessons: LESSONS[b.id].slugs.map((s) => `gram.es.${s}`),
  lessonsLabel: LESSONS[b.id].label,
  intro: { ro: b.lines.defi.text, fr: b.lines.defi.fr },
  win: { ro: b.lines.vaincu.text, fr: b.lines.vaincu.fr },
}))
