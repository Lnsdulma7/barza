// Boss de grammaire du monde allemand : les 8 boss d'Apprendre de la quête (content/quete/quete.de.json),
// un par ville, rattachés aux leçons d’allemand les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteDe from '../../content/quete/quete.de.json'
import voyageDe from '../../content/voyage/voyage.de.json'
import type { GramBoss } from './boss'

interface Line { text: string; fr: string }
interface DeCity { stage: string; apprendreBoss: { id: string; name: string; lines: Record<'defi' | 'vaincu', Line>; topic: { fr: string; en: string } } }

/** Leçons (`gram.de.<slug>`) qui nourrissent chaque boss, et leur résumé affiché à l'intro. */
const LESSONS: Record<string, { slugs: string[]; label: string }> = {
  igel: { slugs: ['uhrzeit', 'sein-present'], label: 'Zahlen · Uhrzeit · es ist halb vier' },
  till: { slugs: ['imperativ', 'trennbare-verben'], label: 'Imperativ · komm! · nimm! · mach zu!' },
  heinzel: { slugs: ['praeteritum', 'perfekt-haben'], label: 'Präteritum · war · hatte · schlief' },
  loreley: { slugs: ['possessiv', 'haben-present'], label: 'Possessiv · mein · dein · unser' },
  mittag: { slugs: ['w-fragen', 'sein-present'], label: 'W-Fragen · wer · wo · wann · warum' },
  krapp: { slugs: ['negation', 'haben-present'], label: 'nicht und kein' },
  klabauter: { slugs: ['mit-dativ', 'wechselpraepositionen'], label: 'Präpositionen · mit · ohne · in · auf' },
  butt: { slugs: ['reflexiv', 'trennbare-verben'], label: 'reflexive Verben · ich wünsche mir' },
}

const stageName = (id: string) => (voyageDe.stages as { id: string; name: string }[]).find((s) => s.id === id)?.name ?? id

export const DE_GRAM_BOSSES: GramBoss[] = (queteDe.cities as unknown as DeCity[]).map(({ stage, apprendreBoss: b }) => ({
  id: b.id,
  name: b.name,
  stage,
  stageName: stageName(stage),
  title: `${b.name} · ${b.topic.fr.replace(/^[^·]*·\s*/, '')}`,
  lessons: LESSONS[b.id].slugs.map((s) => `gram.de.${s}`),
  lessonsLabel: LESSONS[b.id].label,
  intro: { ro: b.lines.defi.text, fr: b.lines.defi.fr },
  win: { ro: b.lines.vaincu.text, fr: b.lines.vaincu.fr },
}))
