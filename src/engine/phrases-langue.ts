// Phrases courtes que Barza dit dans la langue APPRISE (salut, bulle de l'accueil, encouragements, saisons).
// Le roumain est la référence ; l'anglais les double. Une langue sans phrase retombe sur le roumain.
// Chaque phrase garde sa traduction dans la langue de l'interface (catalogue `t()`), sauf si l'interface est
// déjà la langue apprise : montrer la même phrase deux fois n'aiderait pas, voir `pair()`.
import { getTargetLang, getUiLang, type LangCode } from './langs'

export const PHRASE_IDS = [
  'salutMatin', 'salutJour', 'salutSoir',
  'bulleConjugaison', 'bulleGrammaire', 'bulleQuiz', 'bulleFini', 'bulleFlamme', 'bulleRetour', 'bulleEncore', 'bulleDebut',
  'encEffort', 'encPresque', 'encToutAinsi', 'encHai', 'defiEssais',
  'bravoLeo', 'bineLeo', 'nimicAzi',
  'saisonPrintemps', 'saisonEte', 'saisonAutomne', 'saisonHiver',
] as const
export type PhraseId = (typeof PHRASE_IDS)[number]

const RO: Record<PhraseId, string> = {
  salutMatin: 'Bună dimineața', salutJour: 'Bună ziua', salutSoir: 'Bună seara',
  bulleConjugaison: 'Bine! Conjugare?', bulleGrammaire: 'Bravo! Gramatică?', bulleQuiz: 'Un quiz scurt?', bulleFini: 'Gata pe azi!',
  bulleFlamme: 'Flacăra doarme.', bulleRetour: 'Bine ai revenit!', bulleEncore: 'Hai, încă puțin!', bulleDebut: 'Hai, începem!',
  encEffort: 'Hai, încă puțin!', encPresque: 'Ești aproape!', encToutAinsi: 'Ține-o tot așa!', encHai: 'HAI!',
  defiEssais: 'Hai, le prindem pe toate!',
  bravoLeo: 'Bravo, Léo!', bineLeo: 'Bine, Léo!', nimicAzi: 'Nimic azi',
  saisonPrintemps: 'A venit primăvara!', saisonEte: 'Vara e în toi!', saisonAutomne: 'A venit toamna.', saisonHiver: 'Iarna bate la ușă.',
}

const EN: Record<PhraseId, string> = {
  salutMatin: 'Good morning', salutJour: 'Good afternoon', salutSoir: 'Good evening',
  bulleConjugaison: 'Well done! Verbs?', bulleGrammaire: 'Nice! Grammar?', bulleQuiz: 'A quick quiz?', bulleFini: 'That’s it for today!',
  bulleFlamme: 'The fire is resting.', bulleRetour: 'Welcome back!', bulleEncore: 'Come on, a little more!', bulleDebut: 'Let’s begin!',
  encEffort: 'Come on, a little more!', encPresque: 'You’re almost there!', encToutAinsi: 'Keep it up!', encHai: 'COME ON!',
  defiEssais: 'Come on, let’s catch them all!',
  bravoLeo: 'Great job, Léo!', bineLeo: 'Good, Léo!', nimicAzi: 'Nothing today',
  saisonPrintemps: 'Spring has come!', saisonEte: 'Summer is in full swing!', saisonAutomne: 'Autumn has come.', saisonHiver: 'Winter is at the door.',
}

const PHRASES: Partial<Record<LangCode, Record<PhraseId, string>>> = { ro: RO, en: EN }

/** La phrase dans la langue apprise (roumain si cette langue n'a pas encore ses phrases). */
export function phrase(id: PhraseId, lang: LangCode = getTargetLang()): string {
  return (PHRASES[lang] ?? RO)[id]
}

/** [phrase apprise, traduction] pour la bulle ; sans traduction quand l'interface est déjà dans la langue apprise. */
export function pair(id: PhraseId, translation: string): string[] {
  return getUiLang() === getTargetLang() ? [phrase(id)] : [phrase(id), translation]
}
