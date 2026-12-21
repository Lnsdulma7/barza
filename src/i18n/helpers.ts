// Petits assistants de formatage pour l'interface : sens d'une carte, locale des dates.
import { getUiLang, type LangCode } from '../engine/langs'
import { t, type MessageKey } from './index'
import { fr } from './fr'
import { PERIOD_IDS, type Period } from '../engine/progress'

/** Langue apprise affichée (en attendant le profil par langue : roumain). */
const TARGET_LABEL = 'RO'

/** « RO → FR » (comprendre) ou « FR → RO » (produire), selon la langue d'interface. */
export function sens(direction: 'rec' | 'prod'): string {
  return t(direction === 'rec' ? 'commun.sensRec' : 'commun.sensProd', { source: getUiLang().toUpperCase(), cible: TARGET_LABEL })
}

const LOCALES: Record<LangCode, string> = {
  fr: 'fr-FR', en: 'en-GB', es: 'es-ES', de: 'de-DE', it: 'it-IT', ro: 'ro-RO', ru: 'ru-RU',
}

/** Locale `Intl` de la langue d'interface (dates, nombres). */
export function localeOf(lang: LangCode = getUiLang()): string {
  return LOCALES[lang]
}

/** Étiquette d'une forme de mot (`sg`, `plDef`…) ; une forme inconnue reste telle quelle. */
export function formLabel(key: string): string {
  return key in fr.formes ? t(`formes.${key}` as MessageKey) : key
}

/**
 * Message coupé autour d'une variable qu'on veut habiller (ex. un mot dans une balise `lang`) :
 * `tSplit('fiche.reinitTitre', 'mot')` → `['Réinitialiser « ', ' » ?']`. L'ordre des mots reste celui de la traduction.
 */
export function tSplit(key: MessageKey, name: string, vars: Record<string, string | number> = {}): [string, string] {
  const mark = '\u0000'
  const [before = '', ...rest] = t(key, { ...vars, [name]: mark }).split(mark)
  return [before, rest.join(mark)]
}

/** Périodes des statistiques et du journal d'erreurs, avec leur libellé dans la langue d'interface. */
export function periodOptions(): { id: Period; label: string }[] {
  return PERIOD_IDS.map((id) => ({ id, label: t(`periodes.${id}` as MessageKey) }))
}

/** Prénom court d'un allié (ou son identifiant s'il n'est pas dans le catalogue). */
export function allyShort(id: string): string {
  return id in fr.alliesCourt ? t(`alliesCourt.${id}` as MessageKey) : id
}

/** Nom complet d'un personnage (répétition à voix haute) ; « leo » devient le nom du joueur. */
export function allyFull(id: string): string {
  if (id === 'leo') return t('profil.nom')
  return id in fr.alliesNom ? t(`alliesNom.${id}` as MessageKey) : id
}
