// Ce que disent Barza et Cocor dans les films de « Ta route ». Les images sont les mêmes pour toutes les langues : seuls ces
// textes changent. Une langue apprise sans réplique retombe sur l'anglais ; une nouvelle langue ajoute sa clé ici.
// Relecture indépendante (non native) : roumain et anglais, 2026-12-25.
import { getTargetLang, getUiLang, tx, type Localized } from '../../engine/langs'

export const REPLIQUES = {
  ouEsTu: { ro: 'Unde ești, frate?', en: 'Where are you, brother?', fr: 'Où es-tu, mon\u00a0frère\u00a0?' },
  aPied: { ro: 'Merge pe jos!', en: 'He’s on foot!', fr: 'Il est à\u00a0pied\u00a0!' },
  biscuit: { ro: 'L-a mâncat fratele\u00a0meu!', en: 'My brother ate\u00a0it!', fr: 'C’est\u00a0mon\u00a0frère qui\u00a0l’a\u00a0mangé\u00a0!' },
  cocor: { ro: 'Cocor?', en: 'Cocor?', fr: 'Cocor\u00a0?' },
  pasLui: { ro: 'Ah… nu e el.', en: 'Oh… it’s not him.', fr: 'Ah… ce n’est pas lui.' },
  dessin: { ro: 'Ne-a desenat!', en: 'He drew us!', fr: 'Il nous a dessinés\u00a0!' },
  cigognes: { ro: 'Migrează berzele!', en: 'The storks are\u00a0migrating!', fr: 'Une migration de\u00a0cigognes\u00a0!' },
  pasSansLui: { ro: 'Nu plec fără el.', en: 'I’m not leaving without\u00a0him.', fr: 'Je ne pars pas sans\u00a0lui.' },
  appel: { ro: 'Cocor!', en: 'Cocor!', fr: 'Cocor\u00a0!' },
  reponse: { ro: 'Barza!', en: 'Barza!', fr: 'Barza\u00a0!' },
  attends: { ro: 'Așteaptă-\u2060mă!', en: 'Wait for me!', fr: 'Attends-\u2060moi\u00a0!' },
  jeTeVois: { ro: 'Te\u00a0văd!', en: 'I\u00a0can\u00a0see\u00a0you!', fr: 'Je\u00a0te\u00a0vois\u00a0!' },
  tuEsVenu: { ro: 'Ai\u00a0venit!', en: 'You\u00a0came!', fr: 'Tu\u00a0es\u00a0venu\u00a0!' },
  appris: { ro: 'Am\u00a0învățat și\u00a0eu\u00a0românește.', en: 'I\u00a0learned English\u00a0too.', fr: 'J’ai\u00a0appris\u00a0la\u00a0langue, moi\u00a0aussi.' },
  merci: { ro: 'Mulțumesc pentru\u00a0ajutor!', en: 'Thank\u00a0you for\u00a0your\u00a0help!', fr: 'Merci de\u00a0m’avoir\u00a0aidé\u00a0!' },
  ensemble: { ro: 'Împreună', en: 'Together', fr: 'Ensemble' },
} as const satisfies Record<string, Localized>

/** Traduction affichée, quand elle doit s'écarter de la réplique : l'anglais traduit aussi une autre langue que l'anglais. */
const TRADUCTIONS: Partial<Record<keyof typeof REPLIQUES, Localized>> = {
  appris: { en: 'I\u00a0learned the\u00a0language\u00a0too.', fr: REPLIQUES.appris.fr },
}

export type Replique = keyof typeof REPLIQUES

/** La réplique dans la langue apprise. */
export const dite = (r: Replique): string => tx(REPLIQUES[r], getTargetLang())
/** Sa traduction, dans la langue de l'interface ; rien à traduire quand c'est la langue apprise. */
export const traduite = (r: Replique): string => (getUiLang() === getTargetLang() ? '' : tx(TRADUCTIONS[r] ?? REPLIQUES[r]))
