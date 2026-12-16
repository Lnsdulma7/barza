// Nouvelles récompenses de la boutique (lot 20, 8 rayons VALIDÉS par Léo le 2026-12-12) : dessins et réglages.
// Tout est cosmétique : jamais de contenu d'apprentissage. Les accessoires de Barza sont dans accessoires.ts.

const K = '#24160f'

/** Calque pixel à partir d'une carte de caractères (une ligne par rangée, `.` = vide) posée en (x0, y0). */
export function calque(map: string, pal: Record<string, string>, x0: number, y0: number): string {
  let s = '<g class="acc">'
  map.trim().split('\n').forEach((row, y) => {
    ;[...row.trim()].forEach((c, x) => {
      if (pal[c]) s += `<rect x="${x0 + x}" y="${y0 + y}" width="1.04" height="1.04" fill="${pal[c]}"/>`
    })
  })
  return s + '</g>'
}

// ————— Accessoires de Barza (grille 32 × 33) —————
export const NOUVEAUX_ACCESSOIRES = {
  fluier: {
    nom: 'Fluier',
    avec: 'son fluier',
    // Flûte de berger tenue en travers devant le corps, trous ocre.
    calque: calque(`
k.........
bk........
kbk.......
.kbk......
..kok.....
...kbk....
....kok...
.....kbk..
......kok.
.......kbk
........kk`, { k: K, b: '#9a6338', o: '#E9B872' }, 21, 15),
  },
  batista: {
    nom: 'Batistă brodée',
    avec: 'sa batistă brodée',
    // Mouchoir brodé glissé sous l'aile, croix rouge au point de croix.
    calque: calque(`
kkkkkk
kwwwwk
kwrwrk
kwwrwk
kwrwrk
kwwwwk
.kwwk.
..kk..`, { k: K, w: '#F6EEE4', r: '#C4402F' }, 3, 20),
  },
  spice: {
    nom: 'Coroniță d’épis',
    avec: 'sa coroniță d’épis',
    // Couronne d'épis de blé, à la moisson.
    calque: calque(`
..k..k...k..
.kok.kok.kok
kooookooookk
kcocococococ
.kkkkkkkkkkk`, { k: K, o: '#E9B872', c: '#b8863a' }, 9, 0),
  },
} as const

// ————— Tenues des alliés : recoloriage du sprite —————
export type TenueId = 'lilia' | 'nicu' | 'bunica'
interface Recolor { from: string; to: string; alt?: string; rows?: [number, number]; motif?: (x: number, y: number) => boolean }
export const TENUES: Record<TenueId, { nom: string; desc: string; regles: Recolor[] }> = {
  lilia: { nom: 'Ie de fête de Lilia', desc: 'Jupe rouge brodée d’ocre pour les jours de fête.', regles: [
    { from: '#e2512f', to: '#a8202b', alt: '#E9B872', motif: (x, y) => (y === 21 || y === 24) && (x + y) % 2 === 0 },
  ] },
  nicu: { nom: 'Căciulă de Nicu', desc: 'Bonnet d’agneau noir à la place de sa casquette grise.', regles: [
    { from: '#6e6668', to: '#3a3433', alt: '#55494a', rows: [0, 8], motif: (x, y) => (x + y) % 2 === 0 },
    { from: '#5e5552', to: '#55494a', rows: [0, 8] },
    { from: '#4a4446', to: '#2a2223', rows: [0, 9] },
  ] },
  bunica: { nom: 'Tablier de fête de bunica', desc: 'Tablier rouge brodé, celui du dimanche.', regles: [
    { from: '#f7f0e2', to: '#c8202e', alt: '#E9B872', rows: [18, 25], motif: (x, y) => (y === 20 || y === 22) && x % 2 === 1 },
  ] },
}

/** Applique une tenue au SVG brut d'un allié (mêmes couleurs dans les 4 humeurs). */
export function dressAlly(svg: string, tenue: TenueId): string {
  const regles = TENUES[tenue].regles
  return svg.replace(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)"([^>]*?)fill="(#\w+)"/g, (m, xs, ys, mid, fill) => {
    const x = Math.round(+xs), y = Math.round(+ys)
    for (const r of regles) {
      if (fill.toLowerCase() !== r.from || (r.rows && (y < r.rows[0] || y > r.rows[1]))) continue
      const c = r.alt && r.motif?.(x, y) ? r.alt : r.to
      return `<rect x="${xs}" y="${ys}"${mid}fill="${c}"`
    }
    return m
  })
}

// ————— Décors d'accueil (derrière Barza, dans l'anneau) —————
export type DecorId = 'cricova' | 'soroca' | 'orhei'
export const DECORS: Record<DecorId, { nom: string; desc: string }> = {
  cricova: { nom: 'Vignes de Cricova', desc: 'Rangs de vigne et grappes au soleil couchant.' },
  soroca: { nom: 'Toits de Soroca', desc: 'La forteresse ronde et les toits rouges au bord du Nistru.' },
  orhei: { nom: 'Nuit d’hiver à Orhei', desc: 'Neige, étoiles et la lune sur le vieil Orhei.' },
}

/** Scène pixel 24 × 24, posée en fond rond derrière Barza. */
export function decorSvg(id: DecorId): string {
  const r: string[] = []
  const px = (x: number, y: number, w: number, h: number, c: string) => r.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`)
  if (id === 'cricova') {
    px(0, 0, 24, 9, '#e98f5a'); px(0, 5, 24, 4, '#f2b36b'); px(15, 3, 4, 4, '#f6d38a')
    px(0, 9, 24, 15, '#3d5a2f')
    for (let row = 0; row < 4; row++) for (let x = (row % 2) * 2; x < 24; x += 4) { px(x, 10 + row * 3, 3, 2, '#5f8a45'); if ((x + row) % 3 === 0) px(x + 1, 12 + row * 3, 1, 1, '#6b2d7a') }
  } else if (id === 'soroca') {
    px(0, 0, 24, 14, '#9fc6de'); px(0, 14, 24, 10, '#5a7a3a'); px(0, 20, 24, 4, '#4f7fa0')
    px(3, 6, 8, 9, '#b8a58a'); px(3, 6, 8, 1, K); for (let x = 3; x < 11; x += 2) px(x, 5, 1, 1, '#b8a58a')
    px(6, 10, 2, 5, '#5a4632')
    for (const [x, y] of [[13, 10], [17, 11], [20, 9]]) { px(x, y + 2, 4, 3, '#efe6d6'); px(x - 1, y, 6, 2, '#c4402f'); px(x, y - 1, 4, 1, '#c4402f') }
  } else {
    px(0, 0, 24, 24, '#16233a'); px(0, 17, 24, 7, '#e8eef4')
    px(17, 3, 3, 3, '#f6eee4'); px(18, 3, 2, 1, '#16233a')
    for (const [x, y] of [[3, 2], [8, 5], [12, 1], [22, 8], [5, 10], [14, 7]]) px(x, y, 1, 1, '#f6eee4')
    px(4, 12, 6, 6, '#2c3a55'); px(3, 11, 8, 1, '#e8eef4'); px(6, 15, 2, 3, '#e9b872')
    px(14, 13, 5, 5, '#2c3a55'); px(13, 12, 7, 1, '#e8eef4'); px(16, 15, 1, 1, '#e9b872')
  }
  return `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${r.join('')}</svg>`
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
