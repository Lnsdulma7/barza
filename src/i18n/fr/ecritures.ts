// Japonais : page « Écritures » (kana) d'Apprendre : ui/ecritures/Kana.svelte.
export const ecritures = {
  titre: 'Écritures',
  sous: 'Les deux syllabaires du japonais. Touche un signe pour l’entendre.',
  hiragana: 'Hiragana',
  katakana: 'Katakana',
  hiraganaSous: 'Pour les mots japonais et les terminaisons.',
  katakanaSous: 'Pour les mots venus d’ailleurs (コーヒー, café).',
  romaji: 'Romaji',
  furiganaAide: 'Montrer les furigana (la lecture au-dessus des kanji)',
  romajiAide: 'Montrer la lecture en lettres latines',
  base: 'Signes de base',
  voisés: 'Sons voisés (゛ ゜)',
  contractés: 'Sons contractés (ゃ ゅ ょ)',
  entrainer: 'S’entraîner',
  question: 'Quel est ce signe ?',
  suivant: 'Suivant',
  juste: 'Juste !',
  faux: 'C’était {bonne}.',
  fin: 'Entraînement terminé',
  score: '{n} sur {total}',
  rejouer: 'Rejouer',
  retour: 'Retour aux tableaux',
  ecouter: 'Écouter',
} as const

export type EcrituresTraduit = Record<keyof typeof ecritures, string>
