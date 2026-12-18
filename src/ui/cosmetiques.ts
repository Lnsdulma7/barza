// Nouvelles récompenses de la boutique (lot 20, 8 rayons VALIDÉS par Léo le 2026-12-12) : dessins et réglages.
// Tout est cosmétique : jamais de contenu d'apprentissage. Les accessoires de Barza sont dans accessoires.ts.

// ————— Accessoires de Barza (dessins origami : accessoires-origami.ts) —————
export const NOUVEAUX_ACCESSOIRES = {
  fluier: {
    nom: 'Fluier',
    avec: 'son fluier',
    // Flûte de berger tenue en travers devant le corps, trous ocre.
  },
  batista: {
    nom: 'Batistă brodée',
    avec: 'sa batistă brodée',
    // Mouchoir brodé glissé sous l'aile, croix rouge au point de croix.
  },
  spice: {
    nom: 'Coroniță d’épis',
    avec: 'sa coroniță d’épis',
    // Couronne d'épis de blé, à la moisson.
  },
} as const

// ————— Tenues des alliés : dessins habillés (assets/allies/tenues, scripts/origami/gen.mjs) —————
export type TenueId = 'lilia' | 'nicu' | 'bunica'
export const TENUES: Record<TenueId, { nom: string; desc: string }> = {
  lilia: { nom: 'Ie de fête de Lilia', desc: 'Manches sombres brodées de rouge et d’ocre, pour les jours de fête.' },
  nicu: { nom: 'Căciulă de Nicu', desc: 'Bonnet d’agneau noir à la place de sa casquette grise.' },
  bunica: { nom: 'Tablier de fête de bunica', desc: 'Tablier rouge brodé, celui du dimanche.' },
}

// ————— Cadres (pastille de l'accueil, Barza du Profil) et bulles de Barza : classes CSS dans app.css —————
export type CadreId = 'brode' | 'dore' | 'vigne'
export const CADRES: Record<CadreId, { nom: string; desc: string }> = {
  brode: { nom: 'Cadre brodé', desc: 'Point de croix rouge et ocre autour de ta pastille.' },
  dore: { nom: 'Cadre doré', desc: 'Un anneau d’or, comme une médaille.' },
  vigne: { nom: 'Cadre vigne', desc: 'Un cercle vert vigne, piqué de grains de raisin.' },
}
export type BulleId = 'papier' | 'brodee' | 'bois'
export const BULLES: Record<BulleId, { nom: string; desc: string }> = {
  papier: { nom: 'Bulle papier', desc: 'Les mots de Barza sur un papier crème.' },
  brodee: { nom: 'Bulle brodée', desc: 'Un liseré en point de croix rouge.' },
  bois: { nom: 'Bulle bois peint', desc: 'Bois brun peint, fleur ocre dans le coin.' },
}

// ————— Confettis —————
export type ConfettisId = 'pommier' | 'raisin' | 'flocons'
export const CONFETTIS: Record<ConfettisId, { nom: string; desc: string; couleurs: string[]; rond: boolean }> = {
  pommier: { nom: 'Pétales de pommier', desc: 'Des pétales roses et blancs, au printemps des vergers.', couleurs: ['#f6c6cf', '#fbe6ea', '#f6eee4', '#e79aa8'], rond: true },
  raisin: { nom: 'Grains de raisin', desc: 'Une pluie de grains violets et verts.', couleurs: ['#6b2d7a', '#9a5bb0', '#7fbf5a', '#4f8a3a'], rond: true },
  flocons: { nom: 'Flocons', desc: 'De la neige qui tombe en douceur.', couleurs: ['#f6eee4', '#e8eef4', '#8fcbea', '#cfe6f3'], rond: true },
}
export const CONFETTIS_BASE = ['#ef6a5c', '#e9b872', '#f6eee4', '#8fcbea', '#c4402f']

// ————— Cris de Barza (quand on la touche) : voir sfx.ts —————
export type CriId = 'rafale' | 'fluier' | 'trille'
export const CRIS_BOUTIQUE: Record<CriId, { nom: string; desc: string }> = {
  rafale: { nom: 'Grande rafale', desc: 'Un long claquement de bec, avec son écho.' },
  fluier: { nom: 'Petit fluier', desc: 'Trois notes de flûte de berger.' },
  trille: { nom: 'Trille joyeux', desc: 'Un trille d’oiseau, vif et gai.' },
}
/** Notes (midi, début s, durée s) des cris sifflés. */
export const CRIS_NOTES: Record<'fluier' | 'trille', [number, number, number][]> = {
  fluier: [[81, 0, 0.16], [84, 0.17, 0.16], [88, 0.34, 0.34]],
  trille: Array.from({ length: 10 }, (_, i) => [i % 2 ? 93 : 91, i * 0.055, 0.05] as [number, number, number]).concat([[96, 0.58, 0.18]]),
}

// ————— Thème Vară —————
export const THEME_VARA = { nom: 'Vară', desc: 'L’été moldave : tournesol, blé mûr et ciel chaud. Toute l’interface change de couleurs.', nuancier: ['#1c160c', '#4a3a16', '#f2c230'] }
