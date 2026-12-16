// Feuille « Le gel » : s'ouvre quand on touche un élément marqué data-gel, n'importe où dans l'app.
export const gelSheet = $state({ open: false })
export const openGel = () => { gelSheet.open = true }
export const closeGel = () => { gelSheet.open = false }
