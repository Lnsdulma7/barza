// Salle des trophées (v0.47, VALIDÉE par Léo le 2026-12-19) : une médaille frappée par boss, mini boss et jeu gagné,
// en bronze, argent et or, plus 6 trophées spéciaux. Barème A « Paliers + exploit » :
// - boss, mini boss et super boss : 1 · 3 · 5 victoires, dont 1 sans faute pour l'or ;
// - jeux du jour (Vendange, Marché) : 1 · 10 · 25 victoires, dont 1 partie parfaite pour l'or ;
// - jeux bonus : 1 · 7 · 20 victoires, dont 1 partie parfaite pour l'or ;
// - une seule victoire comptée par jour et par trophée ; une défaite ne fait jamais perdre de palier ;
// - un trophée par personnage : Apprendre et le mini duel comptent ensemble ;
// - aucune XP ni aucun lei pour un palier (le trophée est la récompense).
// Logique pure, testée dans tests/trophees.test.ts.
import { lazyFields, lazyList, msg } from '../i18n/lazy'

export type TropheeCat = 'super' | 'boss' | 'jeu' | 'bonus' | 'spe'
export type Palier = 0 | 1 | 2 | 3
export const PALIER_FR = lazyList(['tropheesMoteur.palierVerrouille', 'tropheesMoteur.palierBronze', 'tropheesMoteur.palierArgent', 'tropheesMoteur.palierOr'])

export interface TropheeDef {
  id: string
  nom: string
  cat: TropheeCat
  /** Victoires (ou mesure, pour les spéciaux) pour bronze, argent, or. */
  seuils: readonly [number, number, number]
  /** L'or demande aussi une victoire sans faute (ou une partie parfaite). */
  parfait: boolean
  /** Spéciaux : ce que compte la jauge (au pluriel) et la phrase d'aide. */
  mesure?: string
  aide?: string
  /** Super boss : la ville. */
  ville?: string
}

export const SEUILS_BOSS = [1, 3, 5] as const
export const SEUILS_JEU = [1, 10, 25] as const
export const SEUILS_BONUS = [1, 7, 20] as const

export const CAT_FR = Object.fromEntries(
  (['super', 'boss', 'jeu', 'bonus', 'spe'] as const).map((c) => [c, lazyFields({}, { nom: () => msg(`tropheesMoteur.cat${c[0].toUpperCase()}${c.slice(1)}.nom`), aide: () => msg(`tropheesMoteur.cat${c[0].toUpperCase()}${c.slice(1)}.aide`) })]),
) as Record<TropheeCat, { nom: string; aide: string }>

export const SPECIAUX: TropheeDef[] = [
  lazyFields({ id: 'revanche', cat: 'spe', seuils: [1, 5, 15], parfait: false }, { nom: () => msg('tropheesMoteur.revanche.nom'), mesure: () => msg('tropheesMoteur.revanche.mesure'), aide: () => msg('tropheesMoteur.revanche.aide') }) as TropheeDef,
  lazyFields({ id: 'duelp', cat: 'spe', seuils: [1, 5, 15], parfait: false }, { nom: () => msg('tropheesMoteur.duelp.nom'), mesure: () => msg('tropheesMoteur.duelp.mesure'), aide: () => msg('tropheesMoteur.duelp.aide') }) as TropheeDef,
  lazyFields({ id: 'chasse', cat: 'spe', seuils: [4, 8, 16], parfait: false }, { nom: () => msg('tropheesMoteur.chasse.nom'), mesure: () => msg('tropheesMoteur.chasse.mesure'), aide: () => msg('tropheesMoteur.chasse.aide') }) as TropheeDef,
  lazyFields({ id: 'cle', cat: 'spe', seuils: [1, 4, 8], parfait: false }, { nom: () => msg('tropheesMoteur.cle.nom'), mesure: () => msg('tropheesMoteur.cle.mesure'), aide: () => msg('tropheesMoteur.cle.aide') }) as TropheeDef,
  lazyFields({ id: 'nid', cat: 'spe', seuils: [1, 1, 1], parfait: false }, { nom: () => msg('tropheesMoteur.nid.nom'), mesure: () => msg('tropheesMoteur.nid.mesure'), aide: () => msg('tropheesMoteur.nid.aide') }) as TropheeDef,
  lazyFields({ id: 'fetes', cat: 'spe', seuils: [3, 8, 15], parfait: false }, { nom: () => msg('tropheesMoteur.fetes.nom'), mesure: () => msg('tropheesMoteur.fetes.mesure'), aide: () => msg('tropheesMoteur.fetes.aide') }) as TropheeDef,
]

export interface Ville { id: string; ville: string; superBoss: { id: string; name: string }; apprendreBoss: { id: string }[] }

/** La liste complète, dans l'ordre de la vitrine. */
export function tropheeDefs(villes: Ville[], miniBoss: { id: string; name: string }[]): TropheeDef[] {
  const out: TropheeDef[] = villes.map((v) => lazyFields({ id: v.superBoss.id, cat: 'super' as const, seuils: SEUILS_BOSS, parfait: true }, { nom: () => v.superBoss.name, ville: () => v.ville }) as TropheeDef)
  for (const b of miniBoss) out.push(lazyFields({ id: b.id, cat: 'boss' as const, seuils: SEUILS_BOSS, parfait: true }, { nom: () => b.name }) as TropheeDef)
  for (const id of ['vendange', 'marche']) out.push(lazyFields({ id, cat: 'jeu' as const, seuils: SEUILS_JEU, parfait: true }, { nom: () => msg(`tropheesMoteur.${id}`) }) as TropheeDef)
  for (const id of ['drum', 'placinte', 'cosuri', 'hora']) out.push(lazyFields({ id, cat: 'bonus' as const, seuils: SEUILS_BONUS, parfait: true }, { nom: () => msg(`tropheesMoteur.${id}`) }) as TropheeDef)
  return [...out, ...SPECIAUX]
}

// ————— État (dans le profil) —————

export interface TropheeRec {
  /** Victoires comptées (une par jour). */
  w: number
  /** Au moins une victoire sans faute. */
  p?: boolean
  /** Premier et dernier jour compté (AAAA-MM-JJ). */
  first?: string
  last?: string
  /** La dernière rencontre est une défaite (pour la revanche). */
  lost?: boolean
}
export interface TropheesState {
  /** 1 = reprise des victoires d'avant la mise à jour faite. */
  v?: number
  recs: Record<string, TropheeRec>
  revanche?: { n: number; days: string[] }
  duelp?: { n: number; last?: string }
  /** Fêtes réussies par année : { "2026": ["martisor", …] }. */
  fetes?: Record<string, string[]>
}
export const emptyTrophees = (): TropheesState => ({ recs: {} })

export function palierOf(def: TropheeDef, n: number, parfait: boolean): Palier {
  const [b, a, o] = def.seuils
  if (n >= o && (!def.parfait || parfait)) return 3
  if (n >= a) return 2
  if (n >= b) return 1
  return 0
}

/** Mesure d'un trophée (victoires, ou valeur calculée pour les spéciaux). */
export function mesureOf(def: TropheeDef, s: TropheesState, villes: Ville[], miniBoss: { id: string }[]): number {
  if (def.cat !== 'spe') return s.recs[def.id]?.w ?? 0
  const won = (id: string) => (s.recs[id]?.w ?? 0) > 0
  switch (def.id) {
    case 'revanche': return s.revanche?.n ?? 0
    case 'duelp': return s.duelp?.n ?? 0
    case 'chasse': return miniBoss.filter((b) => won(b.id)).length
    case 'cle': return villes.filter((v) => won(v.superBoss.id) && v.apprendreBoss.every((b) => won(b.id))).length
    case 'nid': return villes.length && won(villes[villes.length - 1].superBoss.id) ? 1 : 0
    case 'fetes': return Math.max(0, ...Object.values(s.fetes ?? {}).map((l) => l.length))
  }
  return 0
}

export function palierDe(def: TropheeDef, s: TropheesState, villes: Ville[], miniBoss: { id: string }[]): Palier {
  return palierOf(def, mesureOf(def, s, villes, miniBoss), !!s.recs[def.id]?.p)
}

export interface WinResult { state: TropheesState; counted: boolean; revanche: boolean }

/** Victoire : comptée une fois par jour ; « sans faute » s'ajoute même si la victoire du jour est déjà comptée. */
export function recordWin(s: TropheesState, id: string, day: string, parfait: boolean): WinResult {
  const prev = s.recs[id] ?? { w: 0 }
  const counted = prev.last !== day
  const rec: TropheeRec = { ...prev, w: prev.w + (counted ? 1 : 0), last: day, first: prev.first ?? day, p: prev.p || parfait || undefined, lost: undefined }
  let next: TropheesState = { ...s, recs: { ...s.recs, [id]: rec } }
  const rv = s.revanche ?? { n: 0, days: [] }
  const revanche = !!prev.lost && !rv.days.includes(day)
  if (revanche) next = { ...next, revanche: { n: rv.n + 1, days: [...rv.days, day].slice(-30) } }
  return { state: next, counted, revanche }
}

/** Défaite : notée pour la revanche. */
export function recordLoss(s: TropheesState, id: string): TropheesState {
  const prev = s.recs[id]
  if (prev?.lost) return s
  return { ...s, recs: { ...s.recs, [id]: { ...(prev ?? { w: 0 }), lost: true } } }
}

/** Duel gagné sans faute : un par jour. */
export function recordDuelParfait(s: TropheesState, day: string): TropheesState {
  if (s.duelp?.last === day) return s
  return { ...s, duelp: { n: (s.duelp?.n ?? 0) + 1, last: day } }
}

export function recordFete(s: TropheesState, fete: string, year: string): TropheesState {
  const l = s.fetes?.[year] ?? []
  if (l.includes(fete)) return s
  return { ...s, fetes: { ...s.fetes, [year]: [...l, fete] } }
}

/**
 * Reprise à la mise à jour : chaque boss déjà vaincu reçoit son bronze (date de l'achievement) ; chaque jour de jeu
 * du jour ou de jeu bonus gagné compte pour le jeu de ce jour-là. Une seule fois (v = 1).
 */
export function retro(
  s: TropheesState,
  bossDays: Record<string, string>,
  jeuDays: string[],
  bonusDays: string[],
  gameOfDay: (d: string) => string,
  bonusOfDay: (d: string) => string,
): TropheesState {
  if (s.v) return s
  const recs = { ...s.recs }
  for (const [id, day] of Object.entries(bossDays)) if (!recs[id]) recs[id] = { w: 1, first: day, last: day }
  const add = (days: string[], of: (d: string) => string) => {
    const by = new Map<string, string[]>()
    for (const d of [...new Set(days)].sort()) by.set(of(d), [...(by.get(of(d)) ?? []), d])
    for (const [id, ds] of by) if (!recs[id]) recs[id] = { w: ds.length, first: ds[0], last: ds[ds.length - 1] }
  }
  add(jeuDays, gameOfDay)
  add(bonusDays, bonusOfDay)
  return { ...s, v: 1, recs }
}

/** Ce qu'il manque pour le palier suivant (texte court), ou undefined si l'or est atteint. */
export function prochain(def: TropheeDef, n: number, parfait: boolean): { palier: Palier; n: number; seuil: number; manqueParfait: boolean } | undefined {
  const p = palierOf(def, n, parfait)
  if (p === 3) return undefined
  const seuil = def.seuils[p]
  return { palier: (p + 1) as Palier, n, seuil, manqueParfait: p === 2 && n >= seuil && def.parfait && !parfait }
}

/** Le prochain palier le plus proche parmi les trophées déjà gagnés (ligne « Prochain » de l'étagère). */
export function objectif(items: { def: TropheeDef; n: number; parfait: boolean }[]) {
  let best: { def: TropheeDef; reste: number; info: NonNullable<ReturnType<typeof prochain>> } | undefined
  for (const it of items) {
    if (it.def.cat === 'spe' || palierOf(it.def, it.n, it.parfait) === 0) continue
    const info = prochain(it.def, it.n, it.parfait)
    if (!info) continue
    const reste = info.manqueParfait ? 0.5 : info.seuil - info.n
    if (!best || reste < best.reste) best = { def: it.def, reste, info }
  }
  return best
}
