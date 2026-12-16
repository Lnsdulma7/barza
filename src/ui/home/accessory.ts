// Accessoire porté par Barza dans la scène de l'accueil : le calque du sprite (32 × 33) est posé sur la cigogne de la scène.
/** Position de la cigogne dans les scènes (grille de 120 × 84 pixels), voir scripts/feu-scene (variante B, `sx`, `sy`). */
export const STORK_AT = { x: 42, y: 33 }

/** Insère le calque de l'accessoire juste après la cigogne de la scène (il suit donc sa respiration et ses sauts). */
export function dressScene(svg: string, calque?: string): string {
  if (!calque || !svg) return svg
  return svg.replace(/(<use href="#st-[cs]"[^>]*\/>)/, `$1<g transform="translate(${STORK_AT.x},${STORK_AT.y})">${calque}</g>`)
}
