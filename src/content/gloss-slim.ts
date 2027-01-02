// Allègement des packs installés : un mot ou un exemple embarque ses traductions dans toutes les langues d'interface,
// mais l'écran n'en montre qu'une (voir `gloss` dans engine/langs.ts : langue d'interface, puis anglais, puis français).
// À l'installation on ne garde donc que le français, l'anglais, la langue d'interface et la langue du pack :
// les mots installés pèsent environ deux fois moins, ce qui allège chaque lecture au démarrage.
// Les fichiers de content/ ne sont jamais modifiés : seule la copie installée sur le téléphone est allégée.
import type { Pack } from '../engine/content-types'
import { LANGS, type LangCode } from '../engine/langs'

const CODES = new Set<string>(LANGS)

/** À augmenter quand la façon d'alléger change : tous les packs installés sont alors recopiés une fois (voir db/packs-sync.ts). */
export const GLOSS_SLIM_VERSION = 1

/** Langues dont les traductions restent dans les mots et les exemples installés. */
export function glossesGardees(ui: LangCode, packLang: LangCode): Set<string> {
  return new Set<string>(['fr', 'en', ui, packLang])
}

function sansGlosses<T extends Record<string, unknown>>(objet: T, gardees: Set<string>): T {
  const sortie: Record<string, unknown> = {}
  for (const [cle, valeur] of Object.entries(objet)) {
    // Seule une chaîne sous un code de langue est une traduction : `forms.pl` (pluriel), `region`, etc. ne sont pas touchés.
    if (CODES.has(cle) && typeof valeur === 'string' && !gardees.has(cle)) continue
    sortie[cle] = valeur
  }
  return sortie as T
}

/** Copie du pack sans les traductions qu'on n'affiche pas ; les ids, textes, formes et réponses attendues sont intacts. */
export function allegerPack(pack: Pack, ui: LangCode): Pack {
  const gardees = glossesGardees(ui, pack.lang)
  return {
    ...pack,
    items: pack.items.map((item) => {
      const allege = sansGlosses(item as unknown as Record<string, unknown>, gardees)
      const exemples = (item as { examples?: unknown }).examples
      if (Array.isArray(exemples)) allege.examples = exemples.map((e) => (e && typeof e === 'object' ? sansGlosses(e as Record<string, unknown>, gardees) : e))
      return allege
    }) as unknown as Pack['items'],
  }
}
