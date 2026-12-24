// Choix de réponse côte à côte (retour de Léo, 2026-12-23) : dès qu'un libellé ne tient pas sur une ligne dans son
// bouton (« Conditionnel passé », « Présomptif »), tous les choix passent les uns sous les autres, à la même largeur.
// À poser sur TOUT conteneur de choix disposé en ligne (`use:choixAlignes`) ; tests/choix-alignes.test.ts le vérifie.
// Les classes `mesure` et `pile` sont définies dans app.css.

/** Vrai si au moins un choix déborde de son bouton quand on l'écrit sur une seule ligne. */
export function deborde(choix: Iterable<{ scrollWidth: number; clientWidth: number }>): boolean {
  return Array.from(choix).some((c) => c.scrollWidth > c.clientWidth)
}

export function choixAlignes(node: HTMLElement) {
  let largeur = -1
  const ajuster = () => {
    node.classList.remove('pile')
    node.classList.add('mesure')
    const pile = deborde(node.children as HTMLCollectionOf<HTMLElement>)
    node.classList.remove('mesure')
    node.classList.toggle('pile', pile)
  }
  // Nouvelle question (libellés différents), écran redimensionné, police arrivée après coup : on remesure.
  const textes = new MutationObserver(ajuster)
  textes.observe(node, { childList: true, characterData: true, subtree: true })
  const taille = new ResizeObserver(() => {
    if (node.clientWidth === largeur) return // seule la hauteur a changé (nos propres bascules)
    largeur = node.clientWidth
    ajuster()
  })
  taille.observe(node)
  void document.fonts?.ready.then(ajuster)
  ajuster()
  return {
    destroy() {
      textes.disconnect()
      taille.disconnect()
    },
  }
}
