// Vulpita en papier plié (rendus de la maquette 3D, 2026-12-23) et icônes du jeu du jour (lot 14).
const URLS = Object.fromEntries(
  Object.entries(import.meta.glob('../../assets/minijeu/*.{svg,webp}', { eager: true, query: '?no-inline', import: 'default' }) as Record<string, string>)
    .map(([k, v]) => [k.replace(/^.*\/|\.(?:svg|webp)$/g, ''), v]),
)
export type Humeur = 'contente' | 'decue' | 'fiere' | 'surprise'
export const vulpita = (h: Humeur) => URLS[`vulpita-${h}`]
/** Pose pour la carte de l'accueil : cadrée au ras des pieds et de la queue. */
export const vulpitaCarte = (fait: boolean) => URLS[fait ? 'vulpita-carte-fiere' : 'vulpita-carte']
export const jeuIcon = (id: 'grappe' | 'panier' | 'billet' | 'piece') => URLS[id]

/** Ligne « À retenir » de l'écran de fin. */
export interface Retenir { ro: string; note: string }
