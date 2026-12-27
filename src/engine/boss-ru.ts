// Boss de grammaire du monde russe : les 8 boss d'Apprendre de la quête (content/quete/quete.ru.json),
// un par ville, rattachés aux leçons de russe les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteRu from '../../content/quete/quete.ru.json'
import voyageRu from '../../content/voyage/voyage.ru.json'
import type { GramBoss } from './boss'

interface Line { text: string; fr: string }
interface RuCity { stage: string; apprendreBoss: { id: string; name: string; lines: Record<'defi' | 'vaincu', Line>; topic: { fr: string; en: string } } }

/** Leçons (`gram.ru.<slug>`) qui nourrissent chaque boss, et leur résumé affiché à l'intro. */
const LESSONS: Record<string, { slugs: string[]; label: string }> = {
  leshi: { slugs: ['sravnenie', 'kakoy-tsvet'], label: 'Comparatifs · выше · больше, чем' },
  domovoi: { slugs: ['moy-moya', 'u-menya-est'], label: 'Possessifs · мой · моя · у меня есть' },
  kikimora: { slugs: ['sya', 'glagoly-at'], label: 'Verbes en -ся · смеяться · встречаться' },
  morozko: { slugs: ['kholodno', 'mne-grustno', 'nravitsya'], label: 'Phrases sans sujet · мне весело · холодно' },
  kolobok: { slugs: ['idti-khodit', 'idti-v-kuda', 'iz-genitif'], label: 'Mouvement · идти · ходить · из' },
  liagouchka: { slugs: ['budu', 'buduschee-sov'], label: 'Le futur · я буду · я испеку' },
  emelia: { slugs: ['hotet-present', 'mozhno-nado'], label: 'Vouloir et pouvoir · хочу · могу · можно' },
  shurale: { slugs: ['odin-dva', 'net-genitif'], label: 'Nombres · два часа · une, deux' },
}

const stageName = (id: string) => (voyageRu.stages as { id: string; name: string }[]).find((s) => s.id === id)?.name ?? id

export const RU_GRAM_BOSSES: GramBoss[] = (queteRu.cities as unknown as RuCity[]).map(({ stage, apprendreBoss: b }) => ({
  id: b.id,
  name: b.name,
  stage,
  stageName: stageName(stage),
  title: `${b.name} · ${b.topic.fr.replace(/^[^·]*·\s*/, '')}`,
  lessons: LESSONS[b.id].slugs.map((s) => `gram.ru.${s}`),
  lessonsLabel: LESSONS[b.id].label,
  intro: { ro: b.lines.defi.text, fr: b.lines.defi.fr },
  win: { ro: b.lines.vaincu.text, fr: b.lines.vaincu.fr },
}))
