// Accessoire porté par Barza dans la scène de l'accueil (origami, 2026-12-18).
// Le calque est dessiné dans le repère de Barza (viewBox -2 8 80 80), le même que ses images seules :
// la scène marque l'endroit avec <!--ACC--> à l'intérieur de la Barza de la scène (scripts/origami/src/scene2.js).

/** Insère le calque de l'accessoire dans la Barza de la scène (il suit donc ses sauts). */
export function dressScene(svg: string, calque?: string): string {
  if (!calque || !svg) return svg
  return svg.replace('<!--ACC-->', calque)
}
