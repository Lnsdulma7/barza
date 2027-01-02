// Suivi des packs embarqués déjà copiés sur le téléphone, gardé dans localStorage :
// - la marque (version de l'app + langue apprise + langue d'interface) : si elle n'a pas changé, rien à vérifier ;
// - l'empreinte de chaque pack installé : au changement de marque, seuls les packs dont l'empreinte a changé sont recopiés.
import { GLOSS_SLIM_VERSION } from '../content/gloss-slim'

export const PACKS_SYNC_KEY = 'barza.packs-sync'
export const PACKS_HASHES_KEY = 'barza.packs-hashes'

/** En dessous de ce nombre de packs à recopier, on travaille sans page « Je prépare tes mots… » (quelques dixièmes de seconde). */
export const SEUIL_PAGE_PREPARATION = 12

/**
 * Ce qui fait qu'un pack installé est à jour : le contenu du fichier, la langue d'interface (les traductions gardées en
 * dépendent) et la version de l'allègement. Changer l'une de ces trois choses fait recopier le pack.
 */
export function empreinteInstallee(hash: string, ui: string): string {
  return `${hash}|${ui}|s${GLOSS_SLIM_VERSION}`
}

export function lireEmpreintes(): Record<string, string> {
  try {
    const brut = JSON.parse(localStorage.getItem(PACKS_HASHES_KEY) ?? '{}') as unknown
    return brut && typeof brut === 'object' && !Array.isArray(brut) ? (brut as Record<string, string>) : {}
  } catch {
    return {}
  }
}

export function ecrireEmpreintes(empreintes: Record<string, string>): void {
  try { localStorage.setItem(PACKS_HASHES_KEY, JSON.stringify(empreintes)) } catch { /* stockage indisponible : tout sera recopié au prochain lancement */ }
}

/** Oublie les empreintes : la prochaine ouverture recopie tous les packs de la langue (importation d'une sauvegarde). */
export function oublierEmpreintes(): void {
  try { localStorage.removeItem(PACKS_HASHES_KEY) } catch { /* rien à oublier */ }
}
