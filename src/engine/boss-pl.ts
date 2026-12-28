// Boss de grammaire du monde polonais : les 8 boss d'Apprendre de la quête (content/quete/quete.pl.json),
// un par ville, rattachés aux leçons de polonais les plus proches de leur notion. Répliques et villes lues dans le contenu.
import quetePl from '../../content/quete/quete.pl.json'
import voyagePl from '../../content/voyage/voyage.pl.json'
import type { GramBoss } from './boss'

interface Line { text: string; fr: string }
interface PlCity { stage: string; apprendreBoss: { id: string; name: string; lines: Record<'defi' | 'vaincu', Line>; topic: { fr: string; en: string } } }

/** Leçons (`gram.pl.<slug>`) qui nourrissent chaque boss, et leur résumé affiché à l'intro. */
const LESSONS: Record<string, { slugs: string[]; label: string }> = {
  klobuk: { slugs: ['moj-moja', 'swoj'], label: 'Possessifs · mój · twój · swój' },
  kaczka: { slugs: ['trzeba-mozna', 'nie-dopelniacz'], label: 'Devoir et pouvoir · trzeba · można · nie wolno' },
  krasnoludek: { slugs: ['stopniowanie', 'przymiotnik'], label: 'Comparatifs · mniejszy · większy · niż' },
  goplana: { slugs: ['lubie-podoba', 'celownik', 'zaimki-krotkie'], label: 'Datif et goûts · mi · ci · podoba mi się' },
  flisak: { slugs: ['narzednik', 'byc-present'], label: 'Instrumental · jestem flisakiem · z żabami' },
  planetnik: { slugs: ['przyimki-miejsca', 'w-na-gdzie'], label: 'Lieu · na chmurze · nad górami · pod chmurą' },
  bebok: { slugs: ['sie', 'sie-bezosobowe'], label: 'Verbes avec się · chowam się · boję się' },
  licho: { slugs: ['zeby', 'mowa-zalezna'], label: 'Subordonnées · że · żeby' },
}

const stageName = (id: string) => (voyagePl.stages as { id: string; name: string }[]).find((s) => s.id === id)?.name ?? id

export const PL_GRAM_BOSSES: GramBoss[] = (quetePl.cities as unknown as PlCity[]).map(({ stage, apprendreBoss: b }) => ({
  id: b.id,
  name: b.name,
  stage,
  stageName: stageName(stage),
  title: `${b.name} · ${b.topic.fr.replace(/^[^·]*·\s*/, '')}`,
  lessons: LESSONS[b.id].slugs.map((s) => `gram.pl.${s}`),
  lessonsLabel: LESSONS[b.id].label,
  intro: { ro: b.lines.defi.text, fr: b.lines.defi.fr },
  win: { ro: b.lines.vaincu.text, fr: b.lines.vaincu.fr },
}))
