// Boss de grammaire du monde allemand : les 8 boss d'Apprendre de la quête (content/quete/quete.de.json),
// un par ville, rattachés aux leçons d’allemand les plus proches de leur notion. Répliques et villes lues dans le contenu.
import queteDe from '../../content/quete/quete.de.json'
import voyageDe from '../../content/voyage/voyage.de.json'
import { bossDuMonde, type LeconsBoss } from './boss-monde'

const LESSONS: LeconsBoss = {
  igel: { slugs: ['uhrzeit', 'sein-present'], label: 'Zahlen · Uhrzeit · es ist halb vier' },
  till: { slugs: ['imperativ', 'trennbare-verben'], label: 'Imperativ · komm! · nimm! · mach zu!' },
  heinzel: { slugs: ['praeteritum', 'perfekt-haben'], label: 'Präteritum · war · hatte · schlief' },
  loreley: { slugs: ['possessiv', 'haben-present'], label: 'Possessiv · mein · dein · unser' },
  mittag: { slugs: ['w-fragen', 'sein-present'], label: 'W-Fragen · wer · wo · wann · warum' },
  krapp: { slugs: ['negation', 'haben-present'], label: 'nicht und kein' },
  klabauter: { slugs: ['mit-dativ', 'wechselpraepositionen'], label: 'Präpositionen · mit · ohne · in · auf' },
  butt: { slugs: ['reflexiv', 'trennbare-verben'], label: 'reflexive Verben · ich wünsche mir' },
}

export const DE_GRAM_BOSSES = bossDuMonde('de', queteDe, voyageDe, LESSONS)
