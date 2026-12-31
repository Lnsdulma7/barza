// Tous les dessins d'accessoires d'un coup : réservé aux tests et aux outils.
// L'appli ne l'importe jamais (elle charge un dessin à la fois, voir chargerCalque dans ../accessoires.ts).
export { ZONES } from './zones'
const fichiers = import.meta.glob<string>('./calques/*.ts', { eager: true, import: 'default' })
export const CALQUES: Record<string, string> = Object.fromEntries(
  Object.entries(fichiers).map(([chemin, dessin]) => [chemin.replace('./calques/', '').replace('.ts', ''), dessin]),
)
