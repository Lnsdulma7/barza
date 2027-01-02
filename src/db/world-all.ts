// Tous les mondes (voyage et quête de chaque langue) : réservé aux tests et aux outils.
// L'appli, elle, ne charge que le monde de la langue apprise (voir world.ts).
import voyageRo from '../../content/voyage/voyage.json'
import voyageEn from '../../content/voyage/voyage.en.json'
import voyageEs from '../../content/voyage/voyage.es.json'
import voyageDe from '../../content/voyage/voyage.de.json'
import voyageIt from '../../content/voyage/voyage.it.json'
import voyageRu from '../../content/voyage/voyage.ru.json'
import voyagePl from '../../content/voyage/voyage.pl.json'
import voyageUk from '../../content/voyage/voyage.uk.json'
import voyageEl from '../../content/voyage/voyage.el.json'
import voyageSw from '../../content/voyage/voyage.sw.json'
import voyageJa from '../../content/voyage/voyage.ja.json'
import voyageZh from '../../content/voyage/voyage.zh.json'
import voyageKo from '../../content/voyage/voyage.ko.json'
import { glossData } from '../engine/gloss'
import queteRo from '../../content/quete/quete.json'
import queteEn from '../../content/quete/quete.en.json'
import queteEs from '../../content/quete/quete.es.json'
import queteDe from '../../content/quete/quete.de.json'
import queteIt from '../../content/quete/quete.it.json'
import queteRu from '../../content/quete/quete.ru.json'
import quetePl from '../../content/quete/quete.pl.json'
import queteUk from '../../content/quete/quete.uk.json'
import queteEl from '../../content/quete/quete.el.json'
import queteSw from '../../content/quete/quete.sw.json'
import queteJa from '../../content/quete/quete.ja.json'
import queteZh from '../../content/quete/quete.zh.json'
import queteKo from '../../content/quete/quete.ko.json'
import { normalizeLearned, normalizeQuete, type QueteFile } from '../engine/quete'
import { queteAvecNoms, voyageAvecNoms } from '../engine/noms-monde'
import type { VoyageFile } from '../engine/journey'
import { BOOT_TARGET_LANG, type LangCode } from '../engine/langs'

export const VOYAGE_RO = voyageRo as unknown as VoyageFile
export const VOYAGE_EN = normalizeLearned(voyageEn) as VoyageFile
export const VOYAGE_ES = normalizeLearned(voyageEs) as VoyageFile
export const VOYAGE_DE = normalizeLearned(voyageDe) as VoyageFile
export const VOYAGE_IT = voyageAvecNoms(normalizeLearned(voyageIt) as VoyageFile)
export const VOYAGE_RU = voyageAvecNoms(normalizeLearned(voyageRu) as VoyageFile)
export const VOYAGE_PL = voyageAvecNoms(normalizeLearned(voyagePl) as VoyageFile)
export const VOYAGE_UK = voyageAvecNoms(normalizeLearned(voyageUk) as VoyageFile)
export const VOYAGE_EL = voyageAvecNoms(normalizeLearned(voyageEl) as VoyageFile)
export const VOYAGE_SW = voyageAvecNoms(normalizeLearned(voyageSw) as VoyageFile)
export const VOYAGE_JA = voyageAvecNoms(normalizeLearned(voyageJa) as VoyageFile)
export const VOYAGE_ZH = voyageAvecNoms(normalizeLearned(voyageZh) as VoyageFile)
export const VOYAGE_KO = voyageAvecNoms(normalizeLearned(voyageKo) as VoyageFile)
export const QUETE_RO = glossData(queteRo) as unknown as QueteFile
export const QUETE_EN = normalizeQuete(queteEn)
export const QUETE_ES = normalizeQuete(queteEs)
export const QUETE_DE = normalizeQuete(queteDe)
export const QUETE_IT = normalizeQuete(queteIt)
export const QUETE_RU = queteAvecNoms(normalizeQuete(queteRu))
export const QUETE_PL = queteAvecNoms(normalizeQuete(quetePl))
export const QUETE_UK = queteAvecNoms(normalizeQuete(queteUk))
export const QUETE_EL = queteAvecNoms(normalizeQuete(queteEl))
export const QUETE_SW = queteAvecNoms(normalizeQuete(queteSw))
export const QUETE_JA = queteAvecNoms(normalizeQuete(queteJa))
export const QUETE_ZH = queteAvecNoms(normalizeQuete(queteZh))
export const QUETE_KO = queteAvecNoms(normalizeQuete(queteKo))

export const voyageOf = (lang: LangCode): VoyageFile => (lang === 'en' ? VOYAGE_EN : lang === 'es' ? VOYAGE_ES : lang === 'de' ? VOYAGE_DE : lang === 'it' ? VOYAGE_IT : lang === 'ru' ? VOYAGE_RU : lang === 'pl' ? VOYAGE_PL : lang === 'uk' ? VOYAGE_UK : lang === 'sw' ? VOYAGE_SW : lang === 'ja' ? VOYAGE_JA : lang === 'zh' ? VOYAGE_ZH : lang === 'ko' ? VOYAGE_KO : lang === 'el' ? VOYAGE_EL : VOYAGE_RO)
export const queteOfLang = (lang: LangCode): QueteFile => (lang === 'en' ? QUETE_EN : lang === 'es' ? QUETE_ES : lang === 'de' ? QUETE_DE : lang === 'it' ? QUETE_IT : lang === 'ru' ? QUETE_RU : lang === 'pl' ? QUETE_PL : lang === 'uk' ? QUETE_UK : lang === 'sw' ? QUETE_SW : lang === 'ja' ? QUETE_JA : lang === 'zh' ? QUETE_ZH : lang === 'ko' ? QUETE_KO : lang === 'el' ? QUETE_EL : QUETE_RO)

/** Voyage et quête du monde actif. */
export const WORLD_VOYAGE = voyageOf(BOOT_TARGET_LANG)
export const WORLD_QUETE = queteOfLang(BOOT_TARGET_LANG)
