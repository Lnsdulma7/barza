// Petits dessins en papier plié des scènes (SVG).

export type Point = readonly [number, number]

export const ligne = (points: readonly Point[]) => points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')
/** Un pan de papier. Le contour de la même couleur (épaisseur `trait`) referme les interstices entre deux pans. */
export const facette = (points: readonly Point[], couleur: string, trait = 0.15) =>
  `<path d="M${ligne(points)}z" fill="${couleur}" stroke="${couleur}" stroke-width="${trait}" stroke-linejoin="round"/>`
