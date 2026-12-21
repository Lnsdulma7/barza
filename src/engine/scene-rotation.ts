// Rotation des scènes de l'accueil (demande de Léo, 2026-12-21).
// À chaque ouverture de l'app, on passe à la scène suivante parmi celles valables pour la saison et le moment
// de la journée. Tout est calculé hors-ligne (date et heure du téléphone, aucun appel réseau).
// Pour ajouter une scène : une ligne dans SCENES (saisons et moments où elle apparaît) et, si elle a des variantes,
// une ligne dans VARIANTES. Le fichier de la scène va dans src/ui/home/scenes-home/ (SVG) ou src/ui/home/feu3q/ (feu, lavandes, chasse et école, en calques WebP).
import type { Moment } from './moment'
import type { Saison } from './saison'

export type SceneId = 'feu' | 'renard' | 'etang-gele' | 'etang-pluie' | 'plage' | 'etang-automne' | 'lavandes' | 'chasse' | 'ecole'

export interface SceneDef {
  id: SceneId
  saisons: Saison[]
  moments: Moment[]
}

const TOUS: Moment[] = ['aube', 'jour', 'soir', 'nuit']
const JOURNEE: Moment[] = ['aube', 'jour', 'soir']

/** Ordre de la table = ordre de la rotation. */
export const SCENES: SceneDef[] = [
  // Le feu existe dans toutes les saisons (4 saisons, 4 moments en hiver, un seul habillage ailleurs).
  { id: 'feu', saisons: ['printemps', 'ete', 'automne', 'hiver'], moments: TOUS },
  { id: 'renard', saisons: ['hiver'], moments: JOURNEE },
  { id: 'etang-gele', saisons: ['hiver'], moments: TOUS },
  // Étang sous la pluie : la météo du téléphone n'est pas lisible hors-ligne (voir le journal), donc simplement dans la rotation du printemps.
  { id: 'etang-pluie', saisons: ['printemps'], moments: JOURNEE },
  { id: 'plage', saisons: ['ete'], moments: TOUS },
  // Étang d'automne : feuilles qui tombent et flottent, canard colvert ; version de nuit avec la lune pliée.
  { id: 'etang-automne', saisons: ['automne'], moments: TOUS },
  // Champ de lavandes (calques WebP comme le feu) : plein soleil, donc seulement de jour en été.
  { id: 'lavandes', saisons: ['ete'], moments: ['jour'] },
  // Chasse des cigognes dans un étang rose au coucher du soleil (calques WebP) : crépuscule du printemps et de l'été.
  { id: 'chasse', saisons: ['printemps', 'ete'], moments: ['soir'] },
  // École des cigognes en forêt (calques WebP) : leçon au tableau, Barza distrait par un papillon ; journée de printemps.
  { id: 'ecole', saisons: ['printemps'], moments: ['jour'] },
]

/** Fichier de la scène pour un moment donné (sans extension). Une scène sans entrée garde un seul fichier. */
const VARIANTES: Partial<Record<SceneId, (s: Saison, m: Moment) => string>> = {
  // Feu : quatre moments en hiver ; un seul habillage pour les autres saisons (comme avant la rotation).
  feu: (s, m) => (s === 'hiver' ? `hiver-${m}` : { printemps: 'printemps-aube', ete: 'ete-jour', automne: 'automne-soir' }[s]),
  'etang-gele': (_s, m) => (m === 'nuit' ? 'etang-gele-nuit' : 'etang-gele'),
  plage: (_s, m) => (m === 'nuit' ? 'plage-nuit' : 'plage'),
  'etang-automne': (_s, m) => (m === 'nuit' ? 'etang-automne-nuit' : 'etang-automne'),
}

export function fichierScene(id: SceneId, s: Saison, m: Moment): string {
  return VARIANTES[id]?.(s, m) ?? id
}

export function scenesValables(s: Saison, m: Moment): SceneId[] {
  return SCENES.filter((d) => d.saisons.includes(s) && d.moments.includes(m)).map((d) => d.id)
}

/** Scène suivante : la première valable après la dernière montrée (dans l'ordre de la table), sinon la première. */
export function sceneSuivante(s: Saison, m: Moment, derniere: string | null): SceneId {
  const liste = scenesValables(s, m)
  // Toujours au moins le feu : aucune saison ni moment ne laisse la liste vide.
  if (liste.length === 0) return 'feu'
  const rang = SCENES.findIndex((d) => d.id === derniere)
  if (rang < 0) return liste[0]
  for (let i = 1; i <= SCENES.length; i++) {
    const d = SCENES[(rang + i) % SCENES.length]
    if (liste.includes(d.id)) return d.id
  }
  return liste[0]
}
