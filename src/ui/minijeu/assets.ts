// Sprites de Vulpița (humeurs VALIDÉES le 2026-12-10) et icônes pixel du jeu du jour (lot 14).
const URLS = Object.fromEntries(
  Object.entries(import.meta.glob('../../assets/minijeu/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)
    .map(([k, v]) => [k.replace(/^.*\/|\.svg$/g, ''), v]),
)
export type Humeur = 'contente' | 'decue' | 'fiere' | 'surprise'
export const vulpita = (h: Humeur) => URLS[`vulpita-${h}`]
export const jeuIcon = (id: 'grappe' | 'panier' | 'billet' | 'piece') => URLS[id]

/** Ligne « À retenir » de l'écran de fin. */
export interface Retenir { ro: string; note: string }
