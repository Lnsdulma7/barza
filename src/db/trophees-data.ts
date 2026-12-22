// Salle des trophées (v0.47) côté base : état dans `profile.trophees` (pas de nouvelle version Dexie, sauvegardé
// avec le profil). La reprise des victoires d'avant la mise à jour se fait à la première lecture.
import { WORLD_QUETE as queteFile } from './world'
import { bossAchievement } from '../engine/boss'
import { bonusOfDay } from '../engine/bonus'
import { MINI_BOSSES } from '../engine/duel'
import { gameOfDay } from '../engine/minijeu'
import {
  emptyTrophees, mesureOf, palierDe, recordDuelParfait, recordFete, recordLoss, recordWin, retro, tropheeDefs,
  type Palier, type TropheeDef, type TropheesState, type Ville,
} from '../engine/trophees'
import { dayKey } from '../engine/xp'
import { db, type BarzaDB } from './db'
import { BOOT_TARGET_LANG } from '../engine/langs'
import { STAGES } from './journey-data'

type Q = { cities: { stage: string; superBoss: { id: string; name: string }; apprendreBoss: { id: string } | { id: string }[] }[] }
export const VILLES: Ville[] = (queteFile as Q).cities.map((c) => ({
  id: c.stage, ville: STAGES.find((s) => s.id === c.stage)?.name ?? c.stage, superBoss: c.superBoss, apprendreBoss: ([] as { id: string }[]).concat(c.apprendreBoss),
}))
/** « Boss » de la vitrine : les mini boss du duel (roumain) ou, dans le monde anglais, les 8 boss d'Apprendre (16 trophées en tout). */
const BOSS_VITRINE: { id: string; name: string }[] = BOOT_TARGET_LANG === 'en'
  ? queteFile.cities.map((c) => (c as unknown as { apprendreBoss: { id: string; name: string } }).apprendreBoss)
  : MINI_BOSSES
export const TROPHEES: TropheeDef[] = tropheeDefs(VILLES, BOSS_VITRINE)
export const TROPHEE_BY_ID = new Map(TROPHEES.map((t) => [t.id, t]))

export const palier = (def: TropheeDef, s: TropheesState): Palier => palierDe(def, s, VILLES, BOSS_VITRINE)
export const mesure = (def: TropheeDef, s: TropheesState): number => mesureOf(def, s, VILLES, BOSS_VITRINE)

/** Une montée de palier, à fêter sur l'écran de victoire. */
export interface TropheeUp { def: TropheeDef; avant: Palier; apres: Palier; n: number }

async function withRetro(s: TropheesState | undefined, base: BarzaDB): Promise<TropheesState> {
  const cur = s ?? emptyTrophees()
  if (cur.v) return cur
  const ach = await base.achievements.toArray()
  const byId = new Map(ach.map((a) => [a.id, a.at]))
  const bossDays: Record<string, string> = {}
  for (const def of TROPHEES) {
    if (def.cat !== 'super' && def.cat !== 'boss') continue
    const at = byId.get(bossAchievement(def.id)) ?? byId.get(`boss:${def.id}`)
    if (at) bossDays[def.id] = dayKey(new Date(at))
  }
  const days = (p: string) => ach.filter((a) => a.id.startsWith(p) && /^\d{4}-\d\d-\d\d$/.test(a.id.slice(p.length))).map((a) => a.id.slice(p.length))
  return retro(cur, bossDays, days('jeu:'), days('bonus:'), gameOfDay, bonusOfDay)
}

/** État des trophées (avec la reprise faite et rangée au premier appel). */
export async function readTrophees(base: BarzaDB = db): Promise<TropheesState> {
  return base.transaction('rw', [base.profile, base.achievements], async () => {
    const p = await base.profile.get('me')
    const s = await withRetro(p?.trophees, base)
    if (p && p.trophees !== s && !p.trophees?.v) await base.profile.update('me', { trophees: s })
    return s
  })
}

async function change(fn: (s: TropheesState) => TropheesState, base: BarzaDB): Promise<TropheeUp[]> {
  return base.transaction('rw', [base.profile, base.achievements], async () => {
    const p = await base.profile.get('me')
    const before = await withRetro(p?.trophees, base)
    const after = fn(before)
    if (p) await base.profile.update('me', { trophees: after })
    const ups: TropheeUp[] = []
    for (const def of TROPHEES) {
      const a = palier(def, before), b = palier(def, after)
      if (b > a) ups.push({ def, avant: a, apres: b, n: mesure(def, after) })
    }
    // Le trophée du combat d'abord, les spéciaux ensuite.
    return ups.sort((x, y) => Number(x.def.cat === 'spe') - Number(y.def.cat === 'spe'))
  })
}

/** Victoire contre un boss, un super boss, un mini boss, ou à un jeu (id du jeu). */
export function winTrophee(id: string, parfait: boolean, now = new Date(), base: BarzaDB = db): Promise<TropheeUp[]> {
  if (!TROPHEE_BY_ID.has(id)) return Promise.resolve([])
  return change((s) => recordWin(s, id, dayKey(now), parfait).state, base)
}

/** Défaite contre un boss (pour la revanche). Jamais de palier perdu. */
export async function lossTrophee(id: string, base: BarzaDB = db): Promise<void> {
  if (!TROPHEE_BY_ID.has(id)) return
  await change((s) => recordLoss(s, id), base)
}

/** Duel gagné : le trophée du mini boss, et « Duel parfait » sans aucune faute. */
export function winDuelTrophee(bossId: string, faults: number, now = new Date(), base: BarzaDB = db): Promise<TropheeUp[]> {
  const day = dayKey(now)
  return change((s) => {
    const w = recordWin(s, bossId, day, faults === 0).state
    return faults === 0 ? recordDuelParfait(w, day) : w
  }, base)
}

/** Fête réussie (70 % du premier coup), comptée une fois par fête et par année. */
export function feteTrophee(feteId: string, year: string, base: BarzaDB = db): Promise<TropheeUp[]> {
  return change((s) => recordFete(s, feteId, year), base)
}
