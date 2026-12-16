// Objets bonus, coffres et butin des boss côté base (v0.14). Inventaire dans `profile.objets` (pas de nouvelle
// version de la base ni de la sauvegarde). Un coffre donné une fois l'est pour de bon : achievement `coffre:<clé>`.
// Lei des coffres et des boss : lignes `lei:coffre` / `lei:boss` du journal (clé unique). Accessoire ou gel
// trouvé dans un coffre : ligne `lei:achat` à 0 lei, comme un achat (la boutique et la série le voient déjà).
import { add, initial, regen } from '../engine/hearts'
import { CATALOGUE } from '../engine/boutique'
import { GRAM_BOSS_BY_ID, bossAchievement } from '../engine/boss'
import {
  addObjet, bossReward, chestKeyBoss, chestKeyEtape, chestKeyJour, chestKeySerie, coffreDuJour, count, EMPTY_INVENTORY, PLUME_GAIN, POTION_GAIN, POTION_VERTE_GAIN,
  rollChestFor, takeObjet, type BossReward, type ChestContent, type ChestRef, type Inventory, type ObjetId,
} from '../engine/objets'
import { seededRng, type Rng } from '../engine/quiz'
import { dayKey } from '../engine/xp'
import { db, type BarzaDB } from './db'
import { CONJ_BOSS_TEMPS } from '../engine/conj-boss'
import { STAGES } from './journey-data'
import queteFile from '../../content/quete/quete.json'
import { loadXpContext } from './xp-data'

const SUPER = queteFile.cities.map((c) => c.superBoss)
export const BOSS_NAMES: Record<string, string> = { spiridus: 'Spiridușul', ...Object.fromEntries(SUPER.map((b) => [b.id, b.name])), ...Object.fromEntries([...GRAM_BOSS_BY_ID].map(([k, b]) => [k, b.name])), ...Object.fromEntries(CONJ_BOSS_TEMPS.map((b) => [b.id, b.name])) }
const BOSS_STAGE: Record<string, string> = {
  ...Object.fromEntries(STAGES.map((s) => [s.boss.id, s.name])),
  ...Object.fromEntries([...GRAM_BOSS_BY_ID].map(([k, b]) => [k, b.stageName])),
  ...Object.fromEntries(CONJ_BOSS_TEMPS.map((b) => [b.id, STAGES.find((s) => s.id === b.stage)?.name ?? ''])),
  ...Object.fromEntries(queteFile.cities.map((c) => [c.superBoss.id, STAGES.find((s) => s.id === c.stage)?.name ?? ''])),
}

export async function readInventory(base: BarzaDB = db): Promise<Inventory> {
  const p = await base.profile.get('me')
  return { ...EMPTY_INVENTORY, ...p?.objets }
}

async function updateInv(fn: (inv: Inventory) => Inventory, base: BarzaDB): Promise<Inventory> {
  return base.transaction('rw', base.profile, async () => {
    const p = await base.profile.get('me')
    const next = fn({ ...EMPTY_INVENTORY, ...p?.objets })
    if (p) await base.profile.update('me', { objets: next })
    return next
  })
}

/** Donne un coffre une seule fois (clé de source). Renvoie true s'il est nouveau. */
export async function grantChest(ref: Omit<ChestRef, 'at'>, now = new Date(), base: BarzaDB = db): Promise<boolean> {
  return base.transaction('rw', [base.achievements, base.profile], async () => {
    const id = `coffre:${ref.key}`
    if (await base.achievements.get(id)) return false
    await base.achievements.put({ id, at: now })
    const p = await base.profile.get('me')
    if (!p) return false
    const inv = { ...EMPTY_INVENTORY, ...p.objets }
    await base.profile.update('me', { objets: { ...inv, coffres: [...inv.coffres, { ...ref, at: now.getTime() }] } })
    return true
  })
}

/** Coffres dus et pas encore donnés : 1re victoire contre chaque boss, étapes atteintes, 7 jours de série. */
export async function syncChests(now = new Date(), base: BarzaDB = db): Promise<number> {
  const [achievements, xp] = await Promise.all([base.achievements.toArray(), loadXpContext(now, base)])
  const ids = new Set(achievements.map((a) => a.id))
  const refs: Omit<ChestRef, 'at'>[] = []
  for (const boss of Object.keys(BOSS_NAMES)) {
    if (ids.has(bossAchievement(boss))) refs.push({ key: chestKeyBoss(boss), label: `Coffre de ${BOSS_STAGE[boss] ?? 'boss'}`, origin: `Gagné contre ${BOSS_NAMES[boss]}` })
  }
  for (const s of STAGES) {
    if (ids.has(`etape:${s.id}`)) refs.push({ key: chestKeyEtape(s.id), label: `Coffre de ${s.name}`, origin: `Étape ${s.name} atteinte` })
  }
  if (xp.streak.todayValidated && xp.streak.streak > 0 && xp.streak.streak % 7 === 0) {
    refs.push({ key: chestKeySerie(dayKey(now)), label: 'Coffre de série', origin: `${xp.streak.streak} jours de série` })
  }
  // Coffre du jour : petit coffre du jour 2 au jour 6 de la semaine de série (le jour 7 est le coffre de série ci-dessus).
  if (xp.streak.todayValidated) {
    const c = coffreDuJour(xp.streak.streak)
    if (c.kind === 'petit') refs.push({ key: chestKeyJour(dayKey(now)), label: 'Coffre du jour', origin: `Jour ${xp.streak.streak} de série`, daily: c.n })
  }
  // Lei des boss déjà vaincus avant la v0.14 (boss des irréguliers).
  for (const boss of Object.keys(BOSS_NAMES)) if (ids.has(bossAchievement(boss))) await addLei(`boss:${boss}`, 'lei:boss', 40, now, base)
  let n = 0
  for (const r of refs) if (await grantChest(r, now, base)) n++
  return n
}

async function addLei(key: string, reason: string, amount: number, now: Date, base: BarzaDB, itemId?: string): Promise<boolean> {
  return base.transaction('rw', base.xpLog, async () => {
    if ((await base.xpLog.toArray()).some((e) => e.key === key)) return false
    await base.xpLog.add({ at: now, amount, reason, key, ...(itemId ? { itemId } : {}) })
    return true
  })
}

/** Ouvre un coffre : tire son contenu, le range (objet, lei, accessoire ou gel) et le retire du sac. */
export async function openChest(key: string, now = new Date(), base: BarzaDB = db, rng: Rng = seededRng(now.getTime())): Promise<ChestContent | undefined> {
  const inv = await readInventory(base)
  if (!inv.coffres.some((c) => c.key === key)) return undefined
  const log = await base.xpLog.toArray()
  const owned = new Set(log.filter((e) => e.reason === 'lei:achat' && e.itemId).map((e) => e.itemId!))
  const accs = CATALOGUE.filter((o) => o.slot === 'accessoire' && !owned.has(o.id)).map((o) => o.id)
  const xp = await loadXpContext(now, base)
  const ref = inv.coffres.find((c) => c.key === key)
  const content = rollChestFor(key, ref?.daily, rng, accs, xp.streak.boughtLeft === 0)
  await updateInv((i) => ({ ...addObjet(content.extra ? addObjet(i, content.extra) : i, content.objet), coffres: i.coffres.filter((c) => c.key !== key) }), base)
  if (content.lei) await addLei(`coffre:${key}`, 'lei:coffre', content.lei, now, base)
  if (content.accessoire) await addLei(`coffre:${key}:acc`, 'lei:achat', 0, now, base, content.accessoire)
  if (content.gel) await addLei(`coffre:${key}:gel`, 'lei:achat', 0, now, base, 'gel')
  return content
}

/** Victoire contre un boss : achievement, butin (coffre + 40 lei la 1re fois ; ensuite 1 chance sur 3 d'un objet par jour). */
export async function winBoss(bossId: string, now = new Date(), base: BarzaDB = db, rng: Rng = seededRng(now.getTime())): Promise<BossReward & { chestKey?: string }> {
  const ach = bossAchievement(bossId)
  const first = !(await base.achievements.get(ach))
  const inv = await readInventory(base)
  const today = dayKey(now)
  const r = bossReward(first, today, inv.loot?.[bossId], rng)
  if (first) {
    await base.achievements.put({ id: ach, at: now })
    await addLei(`boss:${bossId}`, 'lei:boss', r.lei, now, base)
    const key = chestKeyBoss(bossId)
    await grantChest({ key, label: `Coffre de ${BOSS_STAGE[bossId] ?? 'boss'}`, origin: `Gagné contre ${BOSS_NAMES[bossId] ?? bossId}` }, now, base)
    return { ...r, chestKey: key }
  }
  if (r.objet) await updateInv((i) => ({ ...addObjet(i, r.objet!), loot: { ...i.loot, [bossId]: today } }), base)
  return r
}

/** Utilise un objet : renvoie l'inventaire, ou undefined s'il n'y en a plus. */
export async function useObjet(k: ObjetId, base: BarzaDB = db): Promise<boolean> {
  let ok = false
  await updateInv((i) => {
    const t = takeObjet(i, k)
    ok = !!t
    return t ?? i
  }, base)
  return ok
}

/** Super potion (+3) et potion verte (+1) : seulement s'il reste au moins 1 cœur. Plume : +5 (à 0 cœur). Renvoie les cœurs après. */
export async function drink(k: 'potion' | 'potion-verte' | 'plume', now = Date.now(), base: BarzaDB = db): Promise<number | undefined> {
  return base.transaction('rw', base.profile, async () => {
    const p = await base.profile.get('me')
    if (!p) return undefined
    const inv = { ...EMPTY_INVENTORY, ...p.objets }
    const h = regen(p.hearts ?? initial(now), now)
    if (count(inv, k) <= 0) return undefined
    if (k !== 'plume' && h.count < 1) return undefined
    const next = add(h, k === 'potion' ? POTION_GAIN : k === 'potion-verte' ? POTION_VERTE_GAIN : PLUME_GAIN, now)
    await base.profile.update('me', { hearts: next, objets: takeObjet(inv, k)! })
    return next.count
  })
}
