// Palette de Barza (charte origami) et mélange de couleurs.
export const C = {
  cream: '#f6eee2',
  coque: '#f3eadc',
  jabot: ['#efe4d4', '#fbf4e9'],
  slate: ['#5d5772', '#6f6988', '#544e68', '#6a6482'],
  tuft: ['#a898c6', '#b7a8d3', '#9b8cba'],
  /** Foulard rouge dans toutes les postures et dans toutes les langues (choix de Léo, 2026-12-23). */
  foulard: '#ca4c46',
  beakU: '#ea8346',
  beakL: '#f09460',
  bouche: '#7a2a2e',
  leg: '#f0905a',
  cheek: '#f08f8c',
  ink: '#2e2738',
}
const LUMIERE = '#fffdf8'
const OMBRE = '#33242f'

const versRvb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const versHex = (rvb) =>
  '#' +
  rvb
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
const mix = (a, b, t) => {
  const [A, B] = [versRvb(a), versRvb(b)]
  return versHex(A.map((v, i) => v + (B[i] - v) * t))
}

/** Couleur éclairée : 1 = telle quelle, moins = vers l'ombre, plus = vers la lumière. */
export const shade = (couleur, f) => (f >= 1 ? mix(couleur, LUMIERE, Math.min(1, (f - 1) * 1.5)) : mix(couleur, OMBRE, Math.min(1, 1 - f)))
export const assombrir = (couleur, t) => mix(couleur, OMBRE, t)
export const eclaircir = (couleur, t) => mix(couleur, LUMIERE, t)
