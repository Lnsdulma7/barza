// Skins de fête des objets (v0.37). Logique pure, testée dans tests/skins.test.ts.
// VALIDÉ par Léo le 2026-12-17 (fil « Proposer skins de fête pour objets ») :
// - une fête faite ET réussie (au moins 70 % de bonnes réponses du premier coup) donne un coffre de fête, une seule fois
//   par fête et par an ; on peut retenter jusqu'à la fête suivante ;
// - coffre de fête = les 3 skins de la fête + 1 exemplaire d'un des objets habillés ; coffre « brodé », sans médaillon ;
// - un skin habille un type d'objet (toutes les super potions), il ne change que l'apparence (ni effet, ni XP, ni lei) ;
// - appliqué tout de suite (par défaut) ou plus tard : un skin pas appliqué attend dans le sac sans limite de temps ;
// - un skin porté par objet ; en appliquer un autre remet le premier en attente avec ses usages ;
// - après 5 utilisations, le skin rejoint l'« Album des fêtes » et l'objet reprend son allure ;
// - l'année suivante, la même fête redonne les 3 mêmes skins, rechargés à 5.
import type { Rng } from './quiz'
import type { ObjetId } from './objets'

export const SKIN_USES = 5
/** Part de bonnes réponses du premier coup pour gagner le coffre de fête. */
export const FETE_REUSSIE = 0.7
export const FETE_CHEST_PREFIX = 'fete:'

export interface SkinDef {
  /** « craciun:potion » : fête puis objet. */
  id: string
  fete: string
  objet: ObjetId
  ro: string
  fr: string
}

export interface SkinOwned {
  id: string
  /** Utilisations déjà faites avec ce skin (0 à 5). */
  uses: number
  /** Année de la fête qui l'a donné. */
  year: number
}

export interface AlbumEntry {
  id: string
  year: number
  at: number
}

export interface SkinsState {
  /** Skin porté, par objet. */
  worn: Partial<Record<ObjetId, SkinOwned>>
  /** Skins gagnés pas encore appliqués. */
  garde: SkinOwned[]
  /** Skins portés jusqu'au bout. */
  album: AlbumEntry[]
  /** Skins tout juste finis, pas encore annoncés à l'écran. */
  fini?: string[]
}

export const EMPTY_SKINS: SkinsState = { worn: {}, garde: [], album: [] }

export function skinsOf(s: Partial<SkinsState> | undefined): SkinsState {
  return { ...EMPTY_SKINS, ...s, worn: { ...s?.worn }, garde: [...(s?.garde ?? [])], album: [...(s?.album ?? [])] }
}

export function feteReussie(firstTry: number, total: number): boolean {
  return total > 0 && firstTry / total >= FETE_REUSSIE - 1e-9
}

export function chestKeyFete(occKey: string): string {
  return `${FETE_CHEST_PREFIX}${occKey}`
}

/** « fete:craciun:2026 » → { fete: 'craciun', year: 2026 }. */
export function parseFeteChest(key: string): { fete: string; year: number } | undefined {
  if (!key.startsWith(FETE_CHEST_PREFIX)) return undefined
  const rest = key.slice(FETE_CHEST_PREFIX.length)
  const i = rest.lastIndexOf(':')
  const year = Number(rest.slice(i + 1))
  if (i <= 0 || !Number.isInteger(year)) return undefined
  return { fete: rest.slice(0, i), year }
}

export function skinsOfFete(defs: SkinDef[], fete: string): SkinDef[] {
  return defs.filter((d) => d.fete === fete)
}

/** Contenu du coffre de fête : les 3 skins et un objet tiré parmi ceux qu'ils habillent. */
export function rollFeteChest(rng: Rng, defs: SkinDef[]): { objet: ObjetId; skins: string[] } {
  return { objet: defs[Math.floor(rng() * defs.length)].objet, skins: defs.map((d) => d.id) }
}

/** Range les skins gagnés : neufs en attente, ou rechargés à 5 s'ils sont déjà portés ou en attente. */
export function grantSkins(st: SkinsState, ids: string[], year: number): SkinsState {
  const s = skinsOf(st)
  for (const id of ids) {
    const k = (Object.keys(s.worn) as ObjetId[]).find((o) => s.worn[o]?.id === id)
    if (k) { s.worn[k] = { id, uses: 0, year }; continue }
    const g = s.garde.findIndex((e) => e.id === id)
    if (g >= 0) s.garde[g] = { id, uses: 0, year }
    else s.garde.push({ id, uses: 0, year })
  }
  return s
}

/** Applique un skin en attente sur son objet ; celui qui y était retourne en attente avec ses usages. */
export function applySkin(st: SkinsState, id: string, defs: SkinDef[]): SkinsState {
  const def = defs.find((d) => d.id === id)
  const s = skinsOf(st)
  const g = s.garde.findIndex((e) => e.id === id)
  if (!def || g < 0) return s
  const [entry] = s.garde.splice(g, 1)
  const prev = s.worn[def.objet]
  if (prev) s.garde.push(prev)
  s.worn[def.objet] = entry
  return s
}

/** Retire le skin porté par l'objet `k` et le remet en attente (« Plus tard »). */
export function storeSkin(st: SkinsState, k: ObjetId): SkinsState {
  const s = skinsOf(st)
  const w = s.worn[k]
  if (!w) return s
  delete s.worn[k]
  s.garde.push(w)
  return s
}

/** Une vraie utilisation de l'objet `k` : le skin porté perd un point ; au 5e, il part dans l'album. */
export function useSkin(st: SkinsState | undefined, k: ObjetId, now = Date.now()): SkinsState | undefined {
  const w = st?.worn?.[k]
  if (!st || !w) return st
  const s = skinsOf(st)
  const uses = w.uses + 1
  if (uses < SKIN_USES) { s.worn[k] = { ...w, uses }; return s }
  delete s.worn[k]
  s.album.push({ id: w.id, year: w.year, at: now })
  s.fini = [...(s.fini ?? []), w.id]
  return s
}

export function usesLeft(w: SkinOwned): number {
  return Math.max(0, SKIN_USES - w.uses)
}

export type AlbumState = { kind: 'fini'; years: number[] } | { kind: 'porte'; left: number } | { kind: 'attente' } | { kind: 'a-gagner' }

/** État d'un skin dans l'album : porté jusqu'au bout (années), porté en ce moment, en attente, ou à gagner. */
export function albumState(st: SkinsState, def: SkinDef): AlbumState {
  const w = st.worn[def.objet]
  if (w?.id === def.id) return { kind: 'porte', left: usesLeft(w) }
  if (st.garde.some((e) => e.id === def.id)) return { kind: 'attente' }
  const years = [...new Set(st.album.filter((a) => a.id === def.id).map((a) => a.year))].sort()
  return years.length ? { kind: 'fini', years } : { kind: 'a-gagner' }
}

/** Contrôles du fichier des skins (check:content) : 3 skins par fête, objets distincts et connus, IDs cohérents. */
export function validateSkins(defs: SkinDef[], feteIds: string[], objetIds: readonly string[]): string[] {
  const errs: string[] = []
  const ids = new Set<string>()
  for (const d of defs) {
    if (ids.has(d.id)) errs.push(`skin en double : ${d.id}`)
    ids.add(d.id)
    if (d.id !== `${d.fete}:${d.objet}`) errs.push(`id incohérent : ${d.id}`)
    if (!feteIds.includes(d.fete)) errs.push(`fête inconnue : ${d.fete}`)
    if (!objetIds.includes(d.objet)) errs.push(`objet inconnu : ${d.objet}`)
    if (/[şţŞŢ]/.test(d.ro)) errs.push(`cédille au lieu de la virgule : ${d.ro}`)
  }
  for (const f of feteIds) {
    const n = defs.filter((d) => d.fete === f).length
    if (n !== 3) errs.push(`${f} : ${n} skin(s) au lieu de 3`)
  }
  return errs
}
