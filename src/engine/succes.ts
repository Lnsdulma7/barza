// Succès (v0.15, lot 16 VALIDÉ le 2026-12-11) : 16 succès, chacun en bronze, argent et or.
// Un niveau atteint = un badge brodé et 10, 25 ou 50 lei (VALIDÉ : pas d'XP, pour ne pas récompenser la répétition).
// Trois succès donnent aussi un accessoire d'exploit (planche du 2026-12-09, déblocages VALIDÉS tels quels).
// Logique pure, testée dans tests/succes.test.ts.
import { lazyFields, lazyList, msg } from '../i18n/lazy'

export type Famille = 'serie' | 'memoire' | 'grammaire' | 'conj' | 'voyage' | 'exploit'
export type Niveau = 0 | 1 | 2
export const NIVEAUX = ['bronze', 'argent', 'or'] as const
export const NIVEAU_FR = lazyList(['succesMoteur.niveauBronze', 'succesMoteur.niveauArgent', 'succesMoteur.niveauOr'])
export const LEI_NIVEAU = [10, 25, 50] as const

export const FAMILLES: { id: Famille; nom: string }[] = (['serie', 'memoire', 'grammaire', 'conj', 'voyage', 'exploit'] as const).map((id) => lazyFields({ id }, { nom: () => msg(`succesMoteur.famille${id[0].toUpperCase()}${id.slice(1)}`) }))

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

/** Un succès dont les textes (nom, mesure au singulier et au pluriel, aide) sont lus dans le catalogue `succesMoteur.<cle>`. */
const succes = (base: Omit<Succes, 'nom' | 'mesure1' | 'mesure' | 'aide'>, cle: string): Succes =>
  lazyFields(base, { nom: () => msg(`succesMoteur.${cle}.nom`), mesure1: () => msg(`succesMoteur.${cle}.mesure1`), mesure: () => msg(`succesMoteur.${cle}.mesure`), aide: () => msg(`succesMoteur.${cle}.aide`) }) as Succes

export const SUCCES: Succes[] = [
  succes({ id: 'fidele', famille: 'serie', stat: 'bestStreak', seuils: [7, 30, 100], accessoire: { niveau: 1, value: 'caciula' } }, 'fidele'),
  succes({ id: 'objectif', famille: 'serie', stat: 'goals', seuils: [10, 50, 200] }, 'objectif'),
  succes({ id: 'mots', famille: 'memoire', stat: 'masteredWords', seuils: [30, 100, 300], accessoire: { niveau: 1, value: 'couronne' } }, 'mots'),
  succes({ id: 'sangsues', famille: 'memoire', stat: 'leechesTamed', seuils: [1, 5, 20] }, 'sangsues'),
  succes({ id: 'rattrapage', famille: 'memoire', stat: 'catchUps', seuils: [10, 50, 200] }, 'rattrapage'),
  succes({ id: 'lecons', famille: 'grammaire', stat: 'lessons', seuils: [3, 8, 15] }, 'lecons'),
  succes({ id: 'sans-faute', famille: 'grammaire', stat: 'perfectLessons', seuils: [1, 10, 30] }, 'sansFaute'),
  succes({ id: 'verbes', famille: 'conj', stat: 'verbs', seuils: [10, 30, 80] }, 'verbes'),
  succes({ id: 'sprint', famille: 'conj', stat: 'sprint', seuils: [15, 25, 35] }, 'sprint'),
  succes({ id: 'route', famille: 'voyage', stat: 'stages', seuils: [2, 4, 8] }, 'route'),
  succes({ id: 'boss', famille: 'voyage', stat: 'bosses', seuils: [1, 3, 6], accessoire: { niveau: 0, value: 'raisin' } }, 'boss'),
  succes({ id: 'carnet', famille: 'voyage', stat: 'allies', seuils: [2, 4, 6] }, 'carnet'),
  succes({ id: 'parfait', famille: 'exploit', stat: 'splus', seuils: [1, 10, 50] }, 'parfait'),
  succes({ id: 'combo', famille: 'exploit', stat: 'combo', seuils: [10, 20, 30] }, 'combo'),
  succes({ id: 'fantome', famille: 'exploit', stat: 'records', seuils: [1, 10, 30] }, 'fantome'),
  succes({ id: 'vulpita', famille: 'exploit', stat: 'minigames', seuils: [5, 30, 100] }, 'vulpita'),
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
