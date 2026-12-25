// Habillage sonore (v0.11.1) : motifs et vibrations, données pures et testables.
// Sons originaux générés par synthèse (Web Audio), aucun fichier audio, aucune banque de sons.
// Validés sur la page d'écoute https://claude.ai/artifact/PQoJAN7PSnWzvukNPUT2wF .

export type SfxEvent =
  | 'juste' | 'faux' | 'presque' | 'combo' | 'objectif' | 'gel'
  // Branchés plus tard : voyage (v0.12), boss et coffres (v0.13).
  | 'etape' | 'victoire' | 'echec' | 'coffre'
  // v0.14 : scintillement doux, rejoué tant qu'un coffre est fermé.
  | 'coffre-boucle'
  // v0.12.1 : fin d'une session, d'un quiz, d'une leçon ou d'un exercice.
  | 'fin'
  // Musique d'ouverture, calée sur l'animation « Le pli » (ui/splash/Ouverture.svelte).
  | 'ouverture'
  // v0.16.3 (retours vivants) : bonne réponse en série « Excellent » (plus long), paire trouvée, cri de Vulpita.
  | 'excellent' | 'paire' | 'vulpita'
  // v0.27 : Barza surgit en plein écran aux trois quarts d'une session (« Claque et élan », choisi par Léo le 2026-12-16).
  | 'encouragement'
  // Même page, scène du 2026-12-23 : Barza arrive en roulé-boulé, sa bulle s'ouvre, il bondit, puis détale.
  | 'culbute' | 'bulle' | 'bond' | 'detale'
  // v0.29 : pages de célébration, une musique dédiée par page (demande de Léo, 2026-12-16).
  // serie = « Hora de la flamme » (țambal), butin = « Butin du jour » (cuivres), dragon = « Trésor du dragon » (coffre de boss),
  // plein = « Plein ! » (objectif d'XP atteint).
  | 'serie' | 'butin' | 'dragon' | 'plein'
  // v0.38 : ouverture d'un objet rare (« Montée de cuivres », choisie par Léo le 2026-12-17) : 2 s de montée, l'explosion tombe à 2,0 s.
  | 'rare'
  // « Étoile ! » : Barza fonce vers le ciel, brandit l'étoile (bruit magique) et la page d'objectif sonne la victoire (demande de Léo, 2026-12-23).
  | 'etoile'

export type Timbre = 'bois' | 'tambal' | 'cloche'

/** Une note : [note MIDI, départ en s, vélocité 0..1, durée relative]. */
export type Note = [midi: number, at: number, vel: number, len?: number]

export interface Motif {
  notes: Note[]
  /** Ajoute un voile de clochette une octave au-dessus (gel). */
  frost?: boolean
  /** Double chaque note à l'octave, à cette fraction de vélocité (présence sur un haut-parleur de téléphone). */
  octave?: number
  /** Notes jouées en clochette, quel que soit le timbre (son de fin « Clochettes »). */
  bells?: Note[]
  /** Gain du motif (1 = normal) : « Clochettes en fête » est jouée environ 4 dB plus fort (compresseur en aval). */
  gain?: number
  /** Rafales de claquements de bec, jouées avant les notes (voix de Barza). */
  rafales?: Rafale[]
  /** Notes jouées en țambal, quel que soit le timbre porté (« Hora de la flamme »). */
  tambal?: Note[]
  /** Notes de cuivres (petite fanfare), durée relative à BRASS_UNIT. */
  brass?: Note[]
  /** Froissements de papier : départs en s. */
  papier?: number[]
  /** Coups de tambour grave : [note MIDI (grave), départ, vélocité, durée en s]. */
  drums?: [midi: number, at: number, vel: number, len: number][]
  /** Souffles d'air (bruit filtré dont la hauteur glisse) : [départ, durée en s, Hz au début, Hz à la fin, vélocité]. */
  souffles?: [at: number, len: number, de: number, a: number, vel: number][]
  /** Souffle d'un réacteur : bruit qui ronfle, dont le filtre monte de `de` à `a` (Hz) pendant `len` s. */
  propulsion?: Propulsion[]
  /** Notes glissées (sifflement d'une chute, « pop », « boing ») : [départ, durée en s, note MIDI au début, à la fin, vélocité]. */
  glisses?: [at: number, len: number, de: number, a: number, vel: number][]
}

export interface Propulsion { at: number; len: number; de: number; a: number; vel: number }

/** Durée d'une note de cuivres de longueur relative 1, en s. */
export const BRASS_UNIT = 0.12

export const MOTIFS: Record<SfxEvent, Motif> = {
  // v0.12.1 (retour de Léo) : bonne réponse baissée d'environ 40 %, erreur plus audible.
  juste: { notes: [[76, 0, 0.42], [81, 0.085, 0.54]] },
  // Jamais de buzzer : deux notes graves et douces qui descendent. Remontées d'un cran et doublées à l'octave,
  // car un haut-parleur de téléphone ne rend presque rien sous 300 Hz.
  faux: { octave: 0.55, notes: [[62, 0, 0.95, 1.2], [57, 0.14, 0.9, 1.5]] },
  presque: { notes: [[76, 0, 0.6], [79, 0.1, 0.5], [76, 0.2, 0.45]] },
  combo: { notes: [[72, 0, 0.55], [76, 0.07, 0.65], [79, 0.14, 0.75], [84, 0.21, 0.9]] },
  objectif: { notes: [[72, 0, 0.55], [76, 0.09, 0.6], [79, 0.18, 0.65], [84, 0.27, 0.75], [88, 0.42, 0.9, 2], [79, 0.42, 0.4, 2], [84, 0.42, 0.5, 2]] },
  gel: { frost: true, notes: [[93, 0, 0.45], [88, 0.08, 0.4], [91, 0.16, 0.4], [96, 0.27, 0.5, 2]] },
  etape: { notes: [[74, 0, 0.55], [76, 0.12, 0.55], [77, 0.24, 0.6], [81, 0.36, 0.75], [79, 0.58, 0.6], [81, 0.7, 0.9, 2]] },
  victoire: { notes: [[67, 0, 0.6], [72, 0.1, 0.65], [76, 0.2, 0.7], [79, 0.3, 0.75], [84, 0.46, 1, 2.2], [76, 0.46, 0.5, 2.2], [79, 0.46, 0.55, 2.2]] },
  echec: { notes: [[76, 0, 0.45], [74, 0.18, 0.45], [72, 0.36, 0.5], [67, 0.6, 0.35, 1.8], [72, 0.6, 0.45, 1.8]] },
  // v0.16.3 : « Excellent » = la bonne réponse qui s'envole (quatre notes et une clochette tenue), un poil plus long.
  excellent: { notes: [[76, 0, 0.45], [81, 0.08, 0.52], [85, 0.16, 0.6], [88, 0.26, 0.72, 1.8]], bells: [[100, 0.26, 0.4, 1.6]] },
  // Paire trouvée : un seul petit pincement, discret, avant la voix roumaine.
  paire: { notes: [[84, 0, 0.32, 0.6]] },
  // Vulpita : petit glapissement joueur (clochettes qui sautillent), joué quand elle bondit.
  vulpita: { notes: [[69, 0, 0.35], [76, 0.27, 0.4]], bells: [[88, 0, 0.5, 0.5], [93, 0.09, 0.55, 0.5], [91, 0.18, 0.5, 0.5], [96, 0.27, 0.6, 1.2]] },
  // « Claque et élan » (S1, choisi par Léo le 2026-12-16) : deux petites rafales de claquements de bec, puis quatre notes de bois
  // qui montent et restent en suspens (« à suivre »), avec une clochette tenue. Aucun son existant ne lui ressemble.
  encouragement: {
    rafales: [{ at: 0, n: 3, rate: 18, f: 2000 }, { at: 0.28, n: 3, rate: 18, f: 2250 }],
    notes: [[67, 0.55, 0.5], [72, 0.66, 0.55], [76, 0.77, 0.62], [79, 0.9, 0.75, 1.5], [74, 0.9, 0.35, 1.5]],
    bells: [[91, 0.9, 0.4, 1.4]],
  },
  // Roulé-boulé : l'air qu'il déplace, papier froissé, deux chocs sourds en roulant et un troisième sur les fesses
  // (voir encourager/deroule.ts), puis un petit « ouille » qui retombe.
  culbute: {
    gain: 2.6,
    souffles: [[0, 0.5, 350, 1300, 0.45], [0.42, 0.45, 1100, 400, 0.35]],
    glisses: [[1.02, 0.22, 74, 62, 0.4]],
    papier: [0, 0.3, 0.62, 0.96],
    drums: [[43, 0.11, 0.55, 0.16], [40, 0.68, 0.6, 0.18], [36, 0.96, 0.85, 0.24]],
    notes: [[52, 0.11, 0.2, 0.4], [49, 0.68, 0.22, 0.4], [45, 0.96, 0.34, 0.5]],
  },
  // La bulle s'ouvre : un « pop » de papier.
  bulle: { gain: 4, notes: [[88, 0.06, 0.25, 0.4]], glisses: [[0, 0.09, 69, 88, 0.6]], papier: [0] },
  // Il bondit sur ses pattes : « boing » qui monte.
  bond: { gain: 2.8, notes: [[79, 0.2, 0.25, 0.4]], drums: [[48, 0, 0.45, 0.14]], glisses: [[0.04, 0.26, 57, 81, 0.55]] },
  // Il détale : petits pas de bois de plus en plus aigus, puis « fiou » et un froissement quand il file.
  detale: {
    gain: 2,
    souffles: [[0.4, 0.5, 500, 4200, 0.8]],
    glisses: [[0.42, 0.36, 67, 91, 0.25]],
    papier: [0.42],
    notes: Array.from({ length: 9 }, (_, i): Note => [64 + (i % 2) * 3 + i, i * 0.065, 0.22 + 0.02 * i, 0.25]),
  },
  // « Hora de la flamme » : țambal pincé, ré majeur syncopé, trille final et accord tenu. Page de série.
  serie: {
    tambal: [[62, 0, 0.5], [66, 0.12, 0.5], [69, 0.24, 0.5], [74, 0.36, 0.6], [73, 0.54, 0.45], [74, 0.6, 0.5], [76, 0.72, 0.55], [78, 0.84, 0.6], [76, 0.96, 0.4], [78, 1.02, 0.4], [76, 1.08, 0.4], [78, 1.14, 0.45], [81, 1.3, 0.7, 1.6], [74, 1.3, 0.45, 1.6], [66, 1.3, 0.4, 1.6]],
    notes: [[50, 1.3, 0.5, 1.6]],
    bells: [[93, 1.3, 0.3, 1.4]],
  },
  // « Butin du jour » : petite fanfare de cuivres en sol majeur, jouée quand l'objet du coffre jaillit.
  butin: {
    brass: [[67, 0, 0.45, 1.2], [67, 0.15, 0.45, 1.2], [71, 0.3, 0.5, 1.2], [74, 0.45, 0.55, 4], [72, 0.95, 0.45, 1.2], [74, 1.1, 0.5, 1.2], [79, 1.25, 0.6, 8], [71, 1.25, 0.4, 8], [62, 1.25, 0.4, 8]],
    notes: [[55, 1.25, 0.4, 2.2]],
    bells: [[98, 1.25, 0.2, 1.4]],
  },
  // « Trésor du dragon » : tambour grave, puis la gamme à seconde augmentée sur ré des musiques de boss, accord final et cloche.
  dragon: {
    drums: [[33, 0, 0.9, 0.5], [33, 0.3, 0.7, 0.4], [38, 0.6, 0.9, 0.5], [26, 2.1, 1, 1]],
    brass: [[62, 0.6, 0.5, 1.6], [63, 0.8, 0.5, 1.6], [66, 1, 0.5, 1.6], [67, 1.2, 0.55, 1.6], [69, 1.4, 0.6, 5], [74, 2.1, 0.7, 10], [66, 2.1, 0.5, 10], [57, 2.1, 0.5, 10]],
    notes: [[50, 2.1, 0.5, 2.4]],
    bells: [[98, 2.1, 0.3, 2], [105, 2.35, 0.25, 1.8]],
  },
  // « Montée de cuivres » : tambour qui accélère, cuivres qui montent par degrés pendant 2 s, puis fanfare en ré majeur et pluie de clochettes.
  rare: {
    drums: [[38, 0, 0.5, 0.3], [38, 0.55, 0.6, 0.3], [38, 1, 0.7, 0.3], [38, 1.35, 0.8, 0.3], [38, 1.62, 0.9, 0.3], [38, 1.82, 1, 0.3], [26, 2, 1, 0.9]],
    brass: [
      [50, 0, 0.3, 1.5], [52, 0.2, 0.3, 1.5], [54, 0.4, 0.32, 1.5], [55, 0.6, 0.34, 1.5], [57, 0.8, 0.36, 1.5], [59, 1, 0.38, 1.5], [61, 1.2, 0.4, 1.5], [62, 1.4, 0.42, 1.5], [64, 1.55, 0.45, 1.5], [66, 1.7, 0.48, 1.5], [69, 1.85, 0.5, 1.5],
      [62, 2, 0.6, 7], [66, 2.02, 0.6, 7], [69, 2.04, 0.6, 7], [74, 2.06, 0.65, 7], [50, 2, 0.5, 8],
    ],
    notes: [[50, 2, 0.5, 2.6]],
    bells: [[86, 2.05, 0.4, 1.4], [90, 2.18, 0.4, 1.4], [93, 2.31, 0.4, 1.4], [98, 2.44, 0.4, 1.4], [93, 2.57, 0.4, 1.4], [98, 2.7, 0.4, 1.4], [102, 2.83, 0.45, 1.8]],
  },
  // « Étoile ! » (jouée au décollage de Barza) : tambour et cuivres qui montent pendant l'envol (1,4 s), l'étoile est brandie à 1,42 s
  // (gerbe de clochettes qui monte, puis scintillements : le bruit magique), fanfare en ré majeur, phrase victorieuse, accord final tenu.
  etoile: {
    // Réacteur : une allumée courte, puis un ronflement qui s'aiguise et grossit jusqu'à l'étoile, coupé net par le choc.
    propulsion: [{ at: 0, len: 0.3, de: 1800, a: 500, vel: 0.5 }, { at: 0.2, len: 1.22, de: 300, a: 2600, vel: 0.75 }],
    drums: [[38, 0, 0.5, 0.3], [38, 0.45, 0.6, 0.3], [38, 0.8, 0.7, 0.3], [38, 1.05, 0.8, 0.3], [38, 1.25, 0.9, 0.3], [26, 1.42, 1, 1]],
    brass: [
      [50, 0.1, 0.3, 1.5], [54, 0.3, 0.33, 1.5], [57, 0.5, 0.36, 1.5], [59, 0.7, 0.4, 1.5], [62, 0.9, 0.44, 1.5], [66, 1.1, 0.48, 1.5], [69, 1.25, 0.5, 1.5],
      [62, 1.42, 0.65, 6], [66, 1.44, 0.65, 6], [69, 1.46, 0.65, 6], [74, 1.48, 0.7, 6],
      [69, 2.25, 0.5, 1.2], [69, 2.4, 0.5, 1.2], [74, 2.55, 0.55, 1.2], [78, 2.7, 0.6, 1.2], [81, 2.85, 0.65, 5],
      [78, 3.5, 0.55, 1.2], [81, 3.65, 0.6, 1.2], [86, 3.8, 0.7, 12], [74, 3.8, 0.6, 12], [66, 3.8, 0.55, 12], [62, 3.8, 0.55, 12],
    ],
    notes: [[50, 1.42, 0.55, 2.6], [50, 3.8, 0.55, 3]],
    bells: [
      [86, 1.42, 0.45, 1.6], [90, 1.47, 0.42, 1.5], [93, 1.52, 0.42, 1.5], [98, 1.57, 0.45, 1.5], [102, 1.62, 0.45, 1.5], [105, 1.67, 0.45, 1.6], [110, 1.72, 0.5, 2.2],
      [108, 1.95, 0.3, 1.4], [105, 2.02, 0.3, 1.4], [110, 2.1, 0.32, 1.6],
      [98, 3.8, 0.3, 1.8], [102, 3.9, 0.3, 1.8], [105, 4, 0.32, 1.8], [110, 4.1, 0.4, 2.4],
    ],
  },
  // « Plein ! » : un accord de bois qui monte, puis une pluie de clochettes. Page d'objectif d'XP.
  plein: {
    notes: [[72, 0, 0.5, 0.9], [76, 0, 0.45, 0.9], [79, 0.12, 0.5, 0.9], [83, 0.24, 0.6, 3], [76, 0.24, 0.45, 3], [72, 0.24, 0.45, 3]],
    bells: [[96, 0.4, 0.25], [100, 0.46, 0.25], [103, 0.52, 0.25], [107, 0.58, 0.3, 2.5]],
  },
  // « Clochettes » (V2, choisi par Léo le 2026-12-10) : trois clochettes qui montent, puis un accord Bois avec un voile cristallin.
  fin: {
    gain: 1.6,
    bells: [[79, 0, 0.72], [84, 0.12, 0.74], [88, 0.24, 0.78], [91, 0.36, 0.82], [84, 0.54, 0.74], [88, 0.66, 0.78], [91, 0.78, 0.82], [96, 0.9, 0.9], [96, 1.05, 0.72, 2], [100, 1.17, 0.62, 1.8], [103, 1.29, 0.58, 1.8], [108, 1.43, 0.55, 2], [103, 1.6, 0.45, 1.6], [108, 1.74, 0.4, 1.8]],
    notes: [[72, 1.05, 0.8, 2.8], [79, 1.05, 0.74, 2.8], [84, 1.05, 0.9, 3], [88, 1.05, 0.62, 3], [84, 1.05, 0.36, 2.2], [91, 1.05, 0.33, 2.2], [96, 1.05, 0.4, 2.4]],
  },
  // « Le bec de Barza » (choisi par Léo le 2026-12-25), calé sur « Le pli » : un froissement par coin, trois plis au țambal,
  // Barza claque du bec en apparaissant, puis un accord grave. Elle finit bas, à l'opposé du salut de l'accueil.
  ouverture: {
    notes: [],
    papier: [0.15, 0.35, 0.55, 0.75],
    tambal: [[62, 0.2, 0.5], [66, 0.4, 0.5], [69, 0.6, 0.55], [50, 1.55, 0.6, 1.8], [57, 1.55, 0.45, 1.8], [62, 1.57, 0.5, 1.8], [66, 1.58, 0.45, 1.8]],
    rafales: [{ at: 1.05, n: 3, rate: 17, f: 1900 }, { at: 1.3, n: 3, rate: 17, f: 2150 }],
  },
  // « Miroitement » (L1, choisi par Léo le 2026-12-11) : deux notes de bois voilées, trois clochettes au-dessus ; rejoué toutes les 1,8 s.
  'coffre-boucle': { frost: true, notes: [[84, 0, 0.12], [91, 0.5, 0.1]], bells: [[96, 0.1, 0.32], [103, 0.32, 0.26], [100, 0.78, 0.28], [108, 1.0, 0.22, 1.4]] },
  // « Trésor » (O2, choisi par Léo le 2026-12-11) : « toc » grave du couvercle, trois marches, accord chaud et étincelle.
  coffre: { notes: [[48, 0, 0.8, 0.8], [60, 0, 0.5, 0.8], [72, 0.2, 0.5], [76, 0.32, 0.55], [79, 0.44, 0.6], [76, 0.6, 0.5, 2.6], [79, 0.6, 0.5, 2.6], [84, 0.6, 0.75, 2.6]], bells: [[96, 0.6, 0.6, 1.4], [103, 0.82, 0.5, 1.6]] },
}

/** Vibrations (API Vibration), en ms. 0 = aucune.
 *  v0.16.3 (Léo : « trop discret ») : l'API ne règle pas l'intensité, seulement la durée ; les impulsions sont
 *  donc plus longues et plus franches (environ le double), et la bonne réponse a enfin un petit tap. */
export const VIBRATIONS: Record<SfxEvent, number | number[]> = {
  juste: 35,
  excellent: [45, 45, 110],
  faux: [110, 60, 170],
  presque: [40, 60, 40],
  combo: [70, 40, 70, 40, 70, 40, 220],
  objectif: [60, 60, 60, 60, 170],
  gel: [30, 40, 30, 40, 30],
  etape: [70, 60, 70, 60, 190],
  victoire: [60, 60, 60, 60, 210],
  echec: [90, 60, 140],
  coffre: [90, 50, 60, 50, 150],
  'coffre-boucle': 0,
  fin: [40, 50, 40, 50, 40, 50, 60, 60, 200],
  serie: [80, 50, 80, 50, 220],
  butin: [30, 40, 30, 40, 120],
  dragon: [100, 60, 100, 60, 230],
  plein: [60, 60, 60, 60, 200],
  // Pas de vibration dans l'événement : la page vibre à l'instant où l'étoile est brandie (haptic « tic »).
  etoile: 0,
  rare: [30, 60, 40, 60, 50, 50, 60, 40, 200],
  ouverture: 0,
  paire: 30,
  vulpita: [25, 40, 25, 40, 70],
  encouragement: [20, 30, 20, 30, 20, 90, 40, 40, 120],
  // Bruitages coupés si on ferme la page : pas de vibration, on ne pourrait pas l'arrêter avec eux.
  culbute: 0,
  bulle: 0,
  bond: 0,
  detale: 0,
}

/** Vibrations sans son (v0.16.3) : cœur perdu (remplace celle de l'erreur, en plus lourd), boss touché,
 *  dernières secondes d'un chrono, petit tic au toucher (option). */
export type Haptic = 'coeur' | 'touche' | 'chrono' | 'tic'
export const HAPTICS: Record<Haptic, number | number[]> = {
  coeur: [110, 60, 170, 80, 230],
  touche: [50, 30, 100],
  chrono: 30,
  tic: 10,
}

/** Durée de chaque timbre pour une note de longueur relative 1, en s. */
export const BASE_DECAY: Record<Timbre, number> = { bois: 0.32, tambal: 0.45, cloche: 0.55 }

export const midiToHz = (n: number) => 440 * 2 ** ((n - 69) / 12)

/** Durée totale d'un motif (dernière note + sa queue), en s. */
export function motifDuration(ev: SfxEvent, timbre: Timbre): number {
  const m = MOTIFS[ev]
  return Math.max(
    0,
    ...m.notes.map(([, at, , len = 1]) => at + BASE_DECAY[timbre] * len),
    ...(m.bells ?? []).map(([, at, , len = 1]) => at + BASE_DECAY.cloche * len),
    ...(m.rafales ?? []).map((r) => r.at + (r.n / r.rate) + 0.06),
    ...(m.tambal ?? []).map(([, at, , len = 1]) => at + Math.min(1.05, BASE_DECAY.tambal * len)),
    ...(m.brass ?? []).map(([, at, , len = 1]) => at + BRASS_UNIT * len + 0.05),
    ...(m.drums ?? []).map(([, at, , len]) => at + len),
    ...(m.souffles ?? []).map(([at, len]) => at + len),
    ...(m.propulsion ?? []).map((p) => p.at + p.len + 0.05),
    ...(m.glisses ?? []).map(([at, len]) => at + len),
  )
}

/** Volume (0..1) du réglage vers le gain maître : courbe douce, plafonné bas. */
export const masterGain = (volume: number) => Math.max(0, Math.min(1, volume)) ** 1.6 * 0.6

/** Rafale de claquements de bec : départ (s), nombre, cadence (Hz), fréquence du claquement,
 *  accélération (facteur de l'intervalle à chaque coup) et montée (facteur de fréquence à chaque coup). */
export interface Rafale { at: number; n: number; rate: number; f: number; accel?: number; rise?: number }

/** Cris de Barza (v0.12.1) : la cigogne blanche est presque muette et « parle » en claquant du bec.
 *  Cinq cris joués en boucle quand on la touche. Page d'écoute : https://claude.ai/artifact/8LSXhVvBXG7onQ5ovQvA76 */
export const CRIS: Rafale[][] = [
  [{ at: 0, n: 6, rate: 15, f: 1900 }],
  [{ at: 0, n: 14, rate: 10, f: 1700, accel: 0.94 }],
  [{ at: 0, n: 3, rate: 18, f: 2000 }, { at: 0.3, n: 3, rate: 18, f: 2200 }],
  [{ at: 0, n: 4, rate: 7, f: 1400 }],
  [{ at: 0, n: 10, rate: 16, f: 1500, rise: 1.05 }],
]

/** Instants (s) et fréquences de chaque claquement d'un cri. */
export function clacks(cri: Rafale[]): [at: number, f: number, vel: number][] {
  const out: [number, number, number][] = []
  for (const r of cri) {
    let t = r.at
    let per = 1 / r.rate
    for (let i = 0; i < r.n; i++) {
      out.push([t, r.f * (r.rise ?? 1) ** i, 0.75 + 0.25 * Math.sin(i)])
      t += per
      per *= r.accel ?? 1
    }
  }
  return out
}

/** Vibration d'un cri : petits tapotements, comme le bec. */
export const VIBRATION_CRI = [22, 30, 22, 30, 22]
