// Animations au toucher des boutons (v0.43, choix de Léo le 2026-12-18, style « Plat moderne ») :
// - Braise : boutons qui font entrer dans une activité ou ouvrent une récompense (classe `braise`), lueur rougeoyante
//   sous le doigt, éclat, halo et braises au relâché, son « Verre chantant » et vibration courte ;
// - Pli de papier : tous les autres `.btn`, le bouton s'incline vers le doigt puis se déplie, facettes qui s'envolent, sans son ;
// - Lueur : lettres (ă â î ș ț), mots à remettre et choix de réponse, petite lueur sous le doigt, sans halo ni son.
// Ce module ne touche pas au DOM : il classe un bouton et donne les notes du son, pour être testé.

export type PressKind = 'braise' | 'pli' | 'lueur'
export type BraiseSound = 'lecon' | 'recompense'

/** Ce que le module DOM sait d'un élément touché. */
export interface PressTarget {
  classes: readonly string[]
  tag: string
  disabled: boolean
  /** `data-fx` : « recompense » pour un coffre ou un gain, « aucun » pour couper l'effet. */
  fx?: string | null
}

const LUEUR = ['letter', 'choice']

export function pressKind(t: PressTarget): PressKind | null {
  if (t.disabled || t.fx === 'aucun') return null
  const has = (c: string) => t.classes.includes(c)
  if (has('braise')) return 'braise'
  if (LUEUR.some(has) || (t.tag === 'button' && has('tile'))) return 'lueur'
  if (has('btn')) return 'pli'
  return null
}

export function braiseSound(t: PressTarget): BraiseSound {
  return t.fx === 'recompense' ? 'recompense' : 'lecon'
}

/** Une voix du « Verre chantant » : note MIDI, départ (s), durée (s), volume relatif, attaque (s). */
export interface GlassVoice { midi: number; at: number; dur: number; v: number; attack: number; detune?: number }

/** Verre chantant : une note tenue (do5) doublée et un peu désaccordée, qui s'éteint lentement ;
 *  la récompense ajoute la quinte (sol5) qui entre en douceur. */
export function verreChantant(kind: BraiseSound): GlassVoice[] {
  const base: GlassVoice[] = [
    { midi: 72, at: 0, dur: 1.6, v: 1, attack: 0.12 },
    { midi: 72, at: 0, dur: 1.6, v: 0.5, attack: 0.14, detune: 7 },
  ]
  return kind === 'recompense' ? [...base, { midi: 79, at: 0.25, dur: 1.8, v: 0.62, attack: 0.2 }] : base
}

/** Montée de palier d'un trophée : do5, mi5, sol5 égrenés (une note par palier), l'or ajoute la quinte basse tenue. */
export function verreTrophee(palier: 1 | 2 | 3): GlassVoice[] {
  const notes = [72, 76, 79].slice(0, palier)
  const v: GlassVoice[] = notes.map((midi, i) => ({ midi, at: i * 0.14, dur: 1.5, v: 1 - i * 0.12, attack: 0.05 }))
  return palier === 3 ? [...v, { midi: 67, at: 0.4, dur: 2.2, v: 0.45, attack: 0.3 }] : v
}

/** Partiels du verre : fondamentale, octave légèrement haute, douzième très discrète. */
export const GLASS_PARTIALS: readonly (readonly [number, number])[] = [[1, 1], [2.01, 0.25], [3.02, 0.06]]

/** Vibration des boutons Braise (suit l'interrupteur « Vibrations »). Aucune vibration ailleurs. */
export const BRAISE_VIBRATION = [18]

/** Gamme pentatonique des paires trouvées (v0.58) : une note de verre de plus en plus haute à chaque paire, rien d'autre. */
export const PAIRE_NOTES: readonly number[] = [72, 74, 76, 79, 81, 84]

/** La voix de verre de la k-ième paire trouvée (0 = la première) : une seule note, douce et courte. */
export function pairVoice(k: number): GlassVoice[] {
  return [{ midi: PAIRE_NOTES[Math.max(0, k) % PAIRE_NOTES.length], at: 0, dur: 0.9, v: 1, attack: 0.06 }]
}
