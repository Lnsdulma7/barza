// La scène d'intro ne se joue qu'une fois par téléphone. L'appli se recharge quand on change la langue de l'interface
// au milieu du parcours : sans cette marque, la scène recommencerait.
const CLE = 'storklang.introVue'

export function introDejaVue(): boolean {
  try { return localStorage.getItem(CLE) === '1' } catch { return true }
}

export function marquerIntroVue(): void {
  try { localStorage.setItem(CLE, '1') } catch { /* stockage indisponible : introDejaVue répond déjà oui */ }
}
