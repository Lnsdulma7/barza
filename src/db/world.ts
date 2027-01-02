// Monde de la langue apprise : voyage (étapes, alliés) et quête (villes, boss).
// Choisi UNE fois au démarrage, d'après la copie locale de la langue (BOOT_TARGET_LANG) : beaucoup de modules
// gardent les étapes et les boss dans des constantes, et changer de langue recharge l'appli.
import { glossData } from '../engine/gloss'
import { normalizeLearned, normalizeQuete, type QueteFile } from '../engine/quete'
import { queteAvecNoms, voyageAvecNoms } from '../engine/noms-monde'
import { annoterTout } from '../engine/ruby-lookup'
import type { VoyageFile } from '../engine/journey'
import { BOOT_TARGET_LANG, type LangCode } from '../engine/langs'

// Seul le monde de la langue apprise est chargé au démarrage (≈ 70 Ko au lieu de ≈ 800 Ko pour les huit mondes).
const voyages = import.meta.glob('../../content/voyage/voyage*.json', { import: 'default' })
const quetes = import.meta.glob('../../content/quete/quete*.json', { import: 'default' })
const suffixe = (lang: LangCode) => (lang === 'ro' ? '' : `.${lang}`)

async function chargerVoyage(lang: LangCode): Promise<VoyageFile> {
  const brut = await voyages[`../../content/voyage/voyage${suffixe(lang)}.json`]()
  if (lang === 'ro') return brut as unknown as VoyageFile
  if (lang === 'ja' || lang === 'zh') annoterTout(brut)
  const v = normalizeLearned(brut as Parameters<typeof normalizeLearned>[0]) as VoyageFile
  return lang === 'it' || lang === 'ru' || lang === 'pl' || lang === 'uk' || lang === 'el' || lang === 'sw' || lang === 'ja' || lang === 'zh' || lang === 'ko' ? voyageAvecNoms(v) : v
}

async function chargerQuete(lang: LangCode): Promise<QueteFile> {
  const brut = await quetes[`../../content/quete/quete${suffixe(lang)}.json`]()
  if (lang === 'ro') return glossData(brut) as unknown as QueteFile
  if (lang === 'ja' || lang === 'zh') annoterTout(brut)
  const q = normalizeQuete(brut as Parameters<typeof normalizeQuete>[0])
  return lang === 'ru' || lang === 'pl' || lang === 'uk' || lang === 'el' || lang === 'sw' || lang === 'ja' || lang === 'zh' || lang === 'ko' ? queteAvecNoms(q) : q
}

/** Voyage et quête du monde actif. */
export const WORLD_VOYAGE: VoyageFile = await chargerVoyage(BOOT_TARGET_LANG)
export const WORLD_QUETE: QueteFile = await chargerQuete(BOOT_TARGET_LANG)
