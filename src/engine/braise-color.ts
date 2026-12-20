// Flamme de la Braise à la couleur du bouton (v0.58, choix de Léo le 2026-12-20, « F1 Flamme de la teinte ») :
// un bouton vert s'embrase en vert clair lumineux, un violet en lilas, un ocre en or. Les rouges gardent
// la Braise d'origine (orange). Pur, sans DOM : ui/fx/press.ts lit la couleur du bouton et appelle ceci.

export type Rgb = readonly [number, number, number]

export interface BraisePalette {
  /** Vrai quand le bouton est rouge : la Braise d'origine est gardée telle quelle. */
  red: boolean
  /** Lueur sous le doigt : cœur, milieu, bord. */
  core: string; mid: string; edge: string
  /** Anneau au relâché. */
  ring: string
  /** Halos : au toucher (g1, g2) et à l'éclat (g3, g4). */
  g1: string; g2: string; g3: string; g4: string
  /** Petite lueur des lettres (inchangée). */
  soft: readonly [string, string]
  /** Trois couleurs de braises. */
  sparks: readonly [string, string, string]
}

/** Braise d'origine (orange) : rouges, et repli quand la couleur du bouton est inconnue. */
export const BRAISE_ORIGINE: BraisePalette = {
  red: true,
  core: '#ffe0b0', mid: '#ff9a4a', edge: '#ff5a2a', ring: '#ff7a3c',
  g1: 'rgba(255,110,50,.75)', g2: 'rgba(255,60,20,.35)', g3: 'rgba(255,120,50,.9)', g4: 'rgba(255,80,30,.45)',
  soft: ['rgba(255,150,80,.55)', 'rgba(255,90,40,.25)'],
  sparks: ['#ffd27a', '#ff8a3c', '#ff4d2a'],
}

/** Teinte (0-360), saturation et clarté (0-1). */
export function toHsl([r, g, b]: Rgb): [number, number, number] {
  const R = r / 255, G = g / 255, B = b / 255
  const mx = Math.max(R, G, B), mn = Math.min(R, G, B), l = (mx + mn) / 2
  if (mx === mn) return [0, 0, l]
  const d = mx - mn
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
  const h = mx === R ? (G - B) / d + (G < B ? 6 : 0) : mx === G ? (B - R) / d + 2 : (R - G) / d + 4
  return [h * 60, s, l]
}

/** Un bouton est « rouge » quand sa teinte est rouge et assez saturée (le corail #c4402f, le rouge #d63a2c). */
export function isRed(rgb: Rgb): boolean {
  const [h, s] = toHsl(rgb)
  return s > 0.3 && (h <= 22 || h >= 338)
}

/** Une couleur est « vive » assez pour donner sa teinte : sinon (gris, blanc, noir) on regarde ailleurs. */
export function hasHue(rgb: Rgb): boolean {
  // L'écart entre canaux (et non la saturation HSL, qui s'envole près du blanc : #fffdf8 y vaut 1,1).
  return (Math.max(...rgb) - Math.min(...rgb)) / 255 > 0.1
}

export function braisePalette(rgb: Rgb | null | undefined): BraisePalette {
  if (!rgb || isRed(rgb)) return BRAISE_ORIGINE
  const [h, s] = toHsl(rgb)
  const H = Math.round(h)
  const S = s < 0.12 ? 10 : 85
  const c = (L: number, a = 1) => `hsla(${H},${S}%,${L}%,${a})`
  return {
    red: false,
    core: c(93), mid: c(70), edge: c(55), ring: c(62),
    g1: c(62, 0.8), g2: c(50, 0.4), g3: c(68, 0.95), g4: c(55, 0.5),
    soft: BRAISE_ORIGINE.soft,
    sparks: [c(88), c(68), c(52)],
  }
}

/** Lit « rgb(…)», « rgba(…) » ou « #rrggbb » ; null si autre chose. */
export function parseRgb(str: string): { rgb: Rgb; a: number } | null {
  const m = str.match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/i)
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4])
    return { rgb: [+m[1], +m[2], +m[3]], a }
  }
  const h = str.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!h) return null
  const x = h[1].length === 3 ? h[1].split('').map((ch) => ch + ch).join('') : h[1]
  return { rgb: [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)], a: 1 }
}
