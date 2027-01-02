// Petits assistants de formatage pour l'interface : sens d'une carte, locale des dates.
import { prenomJoueur } from '../ui/compte/etat.svelte'
import { getTargetLang, getUiLang, type LangCode } from '../engine/langs'
import { t, type MessageKey } from './index'
import { fr } from './fr'
import { nomAllie } from '../engine/noms-monde'
import { PERIOD_IDS, type Period } from '../engine/progress'

/** « RO → FR » (comprendre) ou « FR → RO » (produire), selon la langue d'interface. */
export function sens(direction: 'rec' | 'prod'): string {
  return t(direction === 'rec' ? 'commun.sensRec' : 'commun.sensProd', { source: getUiLang().toUpperCase(), cible: getTargetLang().toUpperCase() })
}

const LOCALES: Record<LangCode, string> = {
  fr: 'fr-FR', en: 'en-GB', es: 'es-ES', de: 'de-DE', it: 'it-IT', ro: 'ro-RO', ru: 'ru-RU', pl: 'pl-PL', el: 'el-GR', uk: 'uk-UA', sw: 'sw-TZ', ja: 'ja-JP', zh: 'zh-CN', ko: 'ko-KR',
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

/** Un morceau d'un message riche : du texte, ou la valeur d'une variable à mettre en valeur (gras…). */
export interface Part { text: string; slot?: string }

/**
 * Message où plusieurs variables sont mises en valeur (ex. deux nombres en gras dans une phrase) :
 * `tParts('goalSheet.converti', { cartes: '12 cartes', xp: '120 XP' })` → morceaux dans l'ordre de la traduction.
 */
export function tParts(key: MessageKey, slots: Record<string, string | number>, vars: Record<string, string | number> = {}): Part[] {
  const marks = Object.fromEntries(Object.keys(slots).map((k) => [k, `\u0001${k}\u0001`]))
  const raw = t(key, { ...vars, ...marks }).split('\u0001')
  const out: Part[] = []
  raw.forEach((piece, i) => {
    if (i % 2 === 1 && piece in slots) out.push({ text: String(slots[piece]), slot: piece })
    else if (piece) out.push({ text: piece })
  })
  return out
}

/** Périodes des statistiques et du journal d'erreurs, avec leur libellé dans la langue d'interface. */
export function periodOptions(): { id: Period; label: string }[] {
  return PERIOD_IDS.map((id) => ({ id, label: t(`periodes.${id}` as MessageKey) }))
}

/** Identifiant écrit comme un prénom (« olly » → « Olly »), pour les alliés absents du catalogue. */
const prenomDeId = (id: string) => id.charAt(0).toUpperCase() + id.slice(1)

/** Prénom court d'un allié (son identifiant avec une majuscule s'il n'est pas dans le catalogue). */
export function allyShort(id: string): string {
  return id in fr.alliesCourt ? t(`alliesCourt.${id}` as MessageKey) : nomAllie(id, prenomDeId(id))
}

/** Nom complet d'un personnage (répétition à voix haute) ; « leo » devient le nom du joueur. */
export function allyFull(id: string): string {
  if (id === 'leo') return prenomJoueur() ?? t('profil.nom')
  return id in fr.alliesNom ? t(`alliesNom.${id}` as MessageKey) : nomAllie(id, prenomDeId(id))
}
