// Succès (v0.15, lot 16 VALIDÉ le 2026-12-11) : 16 succès, chacun en bronze, argent et or.
// Un niveau atteint = un badge brodé et 10, 25 ou 50 lei (VALIDÉ : pas d'XP, pour ne pas récompenser la répétition).
// Trois succès donnent aussi un accessoire d'exploit (planche du 2026-12-09, déblocages VALIDÉS tels quels).
// Logique pure, testée dans tests/succes.test.ts.

export type Famille = 'serie' | 'memoire' | 'grammaire' | 'conj' | 'voyage' | 'exploit'
export type Niveau = 0 | 1 | 2
export const NIVEAUX = ['bronze', 'argent', 'or'] as const
export const NIVEAU_FR = ['Bronze', 'Argent', 'Or'] as const
export const LEI_NIVEAU = [10, 25, 50] as const

export const FAMILLES: { id: Famille; nom: string }[] = [
  { id: 'serie', nom: 'Régularité' },
  { id: 'memoire', nom: 'Mémoire' },
  { id: 'grammaire', nom: 'Grammaire' },
  { id: 'conj', nom: 'Conjugaison' },
  { id: 'voyage', nom: 'Voyage' },
  { id: 'exploit', nom: 'Exploits' },
]

/** Ce que l'app mesure pour les succès (calculé depuis l'historique, voir db/succes-data.ts). */
export interface SuccesStats {
  bestStreak: number
  goals: number
  masteredWords: number
  leechesTamed: number
  catchUps: number
  lessons: number
  perfectLessons: number
  verbs: number
  sprint: number
  stages: number
  bosses: number
  allies: number
  splus: number
  combo: number
  records: number
  minigames: number
}

export interface Succes {
  id: string
  famille: Famille
  nom: string
  /** Ce que compte la jauge, au pluriel. */
  mesure: string
  /** Une phrase d'explication (fiche U2). */
  aide: string
  stat: keyof SuccesStats
  seuils: [number, number, number]
  /** Mesure au singulier (0 ou 1). */
  mesure1: string
  /** Accessoire d'exploit donné à un niveau. */
  accessoire?: { niveau: Niveau; value: string }
}

/** Mesure accordée au nombre (audit UX/UI : « 0 / 1 boss vaincu », « 3 boss vaincus »). */
export function mesure(s: Succes, n: number): string {
  return n > 1 ? s.mesure : s.mesure1
}

export const SUCCES: Succes[] = [
  { id: 'fidele', famille: 'serie', nom: 'Fidèle', mesure1: 'jour de série', mesure: 'jours de série', aide: 'Ta plus longue série de jours validés (100 XP ou plus).', stat: 'bestStreak', seuils: [7, 30, 100], accessoire: { niveau: 1, value: 'caciula' } },
  { id: 'objectif', famille: 'serie', nom: 'Objectif tenu', mesure1: 'objectif du jour atteint', mesure: 'objectifs du jour atteints', aide: 'Chaque jour où tu atteins ton objectif d’XP.', stat: 'goals', seuils: [10, 50, 200] },
  { id: 'mots', famille: 'memoire', nom: 'Mots en poche', mesure1: 'mot maîtrisé', mesure: 'mots maîtrisés', aide: 'Un mot est maîtrisé quand sa carte revient à 21 jours ou plus.', stat: 'masteredWords', seuils: [30, 100, 300], accessoire: { niveau: 1, value: 'couronne' } },
  { id: 'sangsues', famille: 'memoire', nom: 'Sangsues domptées', mesure1: 'carte difficile devenue maîtrisée', mesure: 'cartes difficiles devenues maîtrisées', aide: 'Une carte souvent ratée (point faible) qui finit maîtrisée.', stat: 'leechesTamed', seuils: [1, 5, 20] },
  { id: 'rattrapage', famille: 'memoire', nom: 'Rattrapage', mesure1: 'ancienne erreur réussie', mesure: 'anciennes erreurs réussies', aide: 'Une réponse juste sur un élément raté un jour précédent.', stat: 'catchUps', seuils: [10, 50, 200] },
  { id: 'lecons', famille: 'grammaire', nom: 'Leçons acquises', mesure1: 'leçon de grammaire acquise', mesure: 'leçons de grammaire acquises', aide: 'Une leçon est acquise quand 80 % de ses exercices sont réussis au dernier essai.', stat: 'lessons', seuils: [3, 8, 15] },
  { id: 'sans-faute', famille: 'grammaire', nom: 'Sans faute', mesure1: 'leçon ou rappel sans erreur', mesure: 'leçons ou rappels sans erreur', aide: 'Des exercices de grammaire terminés sans aucune erreur au premier essai.', stat: 'perfectLessons', seuils: [1, 10, 30] },
  { id: 'verbes', famille: 'conj', nom: 'Verbes domptés', mesure1: 'verbe avec un temps maîtrisé', mesure: 'verbes avec un temps maîtrisé', aide: 'Un verbe compte dès qu’un de ses temps revient à 21 jours ou plus.', stat: 'verbs', seuils: [10, 30, 80] },
  { id: 'sprint', famille: 'conj', nom: 'Sprinteur', mesure1: 'bonne réponse au sprint (record)', mesure: 'bonnes réponses au sprint (record)', aide: 'Ton record de bonnes réponses en 60 secondes.', stat: 'sprint', seuils: [15, 25, 35] },
  { id: 'route', famille: 'voyage', nom: 'Route moldave', mesure1: 'étape atteinte', mesure: 'étapes atteintes', aide: 'Les étapes du voyage, de Chișinău à Ungheni.', stat: 'stages', seuils: [2, 4, 8] },
  { id: 'boss', famille: 'voyage', nom: 'Chasseur de boss', mesure1: 'boss vaincu', mesure: 'boss vaincus', aide: 'Chaque boss battu au moins une fois.', stat: 'bosses', seuils: [1, 3, 6], accessoire: { niveau: 0, value: 'raisin' } },
  { id: 'carnet', famille: 'voyage', nom: 'Carnet d’adresses', mesure1: 'allié rencontré', mesure: 'alliés rencontrés', aide: 'Les alliés rencontrés en route (carnet de famille).', stat: 'allies', seuils: [2, 4, 6] },
  { id: 'parfait', famille: 'exploit', nom: 'Note parfaite', mesure1: 'note S+', mesure: 'notes S+', aide: 'Une fin d’exercice notée S+ : sans faute et au bon rythme.', stat: 'splus', seuils: [1, 10, 50] },
  { id: 'combo', famille: 'exploit', nom: 'Enchaînement', mesure1: 'bonne réponse d’affilée (record)', mesure: 'bonnes réponses d’affilée (record)', aide: 'Ton meilleur combo de bonnes réponses.', stat: 'combo', seuils: [10, 20, 30] },
  { id: 'fantome', famille: 'exploit', nom: 'Plus fort que le fantôme', mesure1: 'record battu', mesure: 'records battus', aide: 'Chaque fois que tu bats ton fantôme (ton record sur ce type d’exercice).', stat: 'records', seuils: [1, 10, 30] },
  { id: 'vulpita', famille: 'exploit', nom: 'Amie de Vulpița', mesure1: 'jeu du jour gagné', mesure: 'jeux du jour gagnés', aide: 'Les jours où tu gagnes le jeu du jour.', stat: 'minigames', seuils: [5, 30, 100] },
]

export const SUCCES_BY_ID = new Map(SUCCES.map((s) => [s.id, s]))
export const TOTAL_BADGES = SUCCES.length * 3

/** Niveau atteint (-1 : pas encore de badge). */
export function niveauOf(s: Succes, v: number): -1 | Niveau {
  let n = -1
  s.seuils.forEach((x, i) => { if (v >= x) n = i })
  return n as -1 | Niveau
}

export const achievementId = (id: string, n: Niveau) => `succes:${id}:${NIVEAUX[n]}`

export interface Badge { succes: Succes; niveau: Niveau }

/** Badges dus d'après les mesures et pas encore donnés (dans l'ordre de la liste, du bronze à l'or). */
export function newBadges(stats: SuccesStats, owned: Set<string>): Badge[] {
  const out: Badge[] = []
  for (const s of SUCCES) {
    const top = niveauOf(s, stats[s.stat])
    for (let n = 0; n <= top; n++) if (!owned.has(achievementId(s.id, n as Niveau))) out.push({ succes: s, niveau: n as Niveau })
  }
  return out
}

/** Ligne de la liste U1 : niveau, prochain seuil, jauge. */
export function progressOf(s: Succes, v: number): { niveau: -1 | Niveau; next?: number; ratio: number } {
  const niveau = niveauOf(s, v)
  const next = niveau < 2 ? s.seuils[niveau + 1] : undefined
  return { niveau, next, ratio: next ? Math.min(1, v / next) : 1 }
}

// ————— Statistiques dérivées de l'historique —————

/** Plus longue suite de jours consécutifs validés (jours au format AAAA-MM-JJ). */
export function longestRun(days: string[]): number {
  const set = [...new Set(days)].sort()
  let best = 0
  let run = 0
  let prev: number | undefined
  for (const d of set) {
    const t = Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10))
    run = prev !== undefined && t - prev === 86_400_000 ? run + 1 : 1
    best = Math.max(best, run)
    prev = t
  }
  return best
}

/** Réponses justes sur un élément raté un jour précédent (chaque erreur ne se rattrape qu'une fois). */
export function countCatchUps(events: { at: Date; item?: string; key: string; outcome: string }[], day: (d: Date) => string): number {
  const missed = new Map<string, string>()
  let n = 0
  for (const e of [...events].sort((a, b) => a.at.getTime() - b.at.getTime())) {
    const item = e.item ?? e.key
    const d = day(e.at)
    if (e.outcome === 'faux') {
      if (!missed.has(item)) missed.set(item, d)
    } else if (e.outcome === 'juste') {
      const m = missed.get(item)
      if (m !== undefined && m < d) {
        n++
        missed.delete(item)
      }
    }
  }
  return n
}

// ————— Mărțișor (1er mars, porté tout le mois) —————

export const isMartie = (now: Date) => now.getMonth() === 2
