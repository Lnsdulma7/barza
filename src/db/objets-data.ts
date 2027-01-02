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
import { WORLD_QUETE as queteFile } from './world'
import { loadXpContext } from './xp-data'
import skinsRoFile from '../../content/fetes/skins.json'
import skinsEnFile from '../../content/fetes/skins.en.json'
import skinsEsFile from '../../content/fetes/skins.es.json'
import skinsDeFile from '../../content/fetes/skins.de.json'
import skinsItFile from '../../content/fetes/skins.it.json'
import skinsRuFile from '../../content/fetes/skins.ru.json'
import skinsPlFile from '../../content/fetes/skins.pl.json'
import skinsUkFile from '../../content/fetes/skins.uk.json'
import skinsElFile from '../../content/fetes/skins.el.json'
import { BOOT_TARGET_LANG } from '../engine/langs'
import { glossData } from '../engine/gloss'
import { applySkin, chestKeyFete, feteReussie, grantSkins, parseFeteChest, rollFeteChest, skinsOf, skinsOfFete, storeSkin, type SkinDef } from '../engine/skins'
import { feteChestOpen } from '../engine/fetes'
import { DEFAULT_BIRTHDAY, FETES, parseOccurrence } from './fetes-data'
import { lazyFields } from '../i18n/lazy'

// Noms dans la langue d'interface.
const skinsRo = glossData(skinsRoFile)
const skinsEn = glossData(skinsEnFile)
const skinsEs = glossData(skinsEsFile)
const skinsDe = glossData(skinsDeFile)
const skinsIt = glossData(skinsItFile)
const skinsRu = glossData(skinsRuFile)
const skinsPl = glossData(skinsPlFile)
const skinsUk = glossData(skinsUkFile)
const skinsEl = glossData(skinsElFile)
/** Monde swahili : skins chargés à la demande (garde-fou de performance : aucun import statique de contenu d'une nouvelle langue). */
const skinsSw = glossData(BOOT_TARGET_LANG === 'sw' ? (await import('../../content/fetes/skins.sw.json')).default : { skins: [] })
/** Monde coréen : même principe. */
const skinsKo = glossData(BOOT_TARGET_LANG === 'ko' ? (await import('../../content/fetes/skins.ko.json')).default : { skins: [] })
/** Monde japonais : même principe. */
const skinsJa = glossData(BOOT_TARGET_LANG === 'ja' ? (await import('../../content/fetes/skins.ja.json')).default : { skins: [] })

/** Monde chinois : même principe (garde-fou de performance : aucun import statique de contenu d'une nouvelle langue). */
const skinsZh = glossData(BOOT_TARGET_LANG === 'zh' ? (await import('../../content/fetes/skins.zh.json')).default : { skins: [] })

/** Les 45 skins de fête du monde choisi (content/fetes/skins.json, ou skins.en.json pour l'anglais). */
export const SKIN_DEFS = (BOOT_TARGET_LANG === 'en' ? skinsEn.skins : BOOT_TARGET_LANG === 'es' ? skinsEs.skins : BOOT_TARGET_LANG === 'de' ? skinsDe.skins : BOOT_TARGET_LANG === 'it' ? skinsIt.skins : BOOT_TARGET_LANG === 'ru' ? skinsRu.skins : BOOT_TARGET_LANG === 'pl' ? skinsPl.skins : BOOT_TARGET_LANG === 'uk' ? skinsUk.skins : BOOT_TARGET_LANG === 'el' ? skinsEl.skins : BOOT_TARGET_LANG === 'sw' ? skinsSw.skins : BOOT_TARGET_LANG === 'ja' ? skinsJa.skins : BOOT_TARGET_LANG === 'zh' ? skinsZh.skins : BOOT_TARGET_LANG === 'ko' ? skinsKo.skins : skinsRo.skins) as SkinDef[]
/**
 * Tous les skins des deux mondes : un skin gagné dans l'autre monde garde son icône et son nom. Le monde courant passe en
 * dernier : pour les six identifiants partagés (anniversaire, Ziua Barzei), c'est son nom qui s'affiche.
 */
const MONDES: Record<string, SkinDef[]> = { ro: skinsRo.skins, en: skinsEn.skins, es: skinsEs.skins, de: skinsDe.skins, it: skinsIt.skins, ru: skinsRu.skins, pl: skinsPl.skins, uk: skinsUk.skins, el: skinsEl.skins, sw: skinsSw.skins, ja: skinsJa.skins, zh: skinsZh.skins, ko: skinsKo.skins } as Record<string, SkinDef[]>
const AUTRE_MONDE: SkinDef[] = Object.entries(MONDES).filter(([lang]) => lang !== (BOOT_TARGET_LANG in MONDES ? BOOT_TARGET_LANG : 'ro')).flatMap(([, skins]) => skins)
export const SKIN_BY_ID = new Map([...AUTRE_MONDE, ...SKIN_DEFS].map((d) => [d.id, d]))

const SUPER = queteFile.cities.map((c) => c.superBoss)
type Nomme = { id: string; name: string }
const nomDeVille = (id: string) => STAGES.find((s) => s.id === id)?.name ?? ''
/** Table id → nom, chaque nom étant lu dans la langue d'interface à chaque accès. */
const table = (lignes: [id: string, nom: () => string][]): Record<string, string> => lazyFields({}, Object.fromEntries(lignes))
export const BOSS_NAMES = table([['spiridus', () => 'Spiridușul'], ...[...SUPER, ...GRAM_BOSS_BY_ID.values(), ...CONJ_BOSS_TEMPS].map((b: Nomme): [string, () => string] => [b.id, () => b.name])])
const BOSS_STAGE = table([
  ...STAGES.map((s): [string, () => string] => [s.boss.id, () => s.name]),
  ...[...GRAM_BOSS_BY_ID.values()].map((b): [string, () => string] => [b.id, () => b.stageName]),
  ...CONJ_BOSS_TEMPS.map((b): [string, () => string] => [b.id, () => nomDeVille(b.stage)]),
  ...queteFile.cities.map((c): [string, () => string] => [c.superBoss.id, () => nomDeVille(c.stage)]),
])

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
    if (ids.has(bossAchievement(boss))) refs.push({ key: chestKeyBoss(boss), label: `Coffre de ${BOSS_STAGE[boss] ?? 'boss'}`, origin: `Gagné contre ${BOSS_NAMES[boss]}`, meta: { kind: 'boss', ville: BOSS_STAGE[boss] ?? '', boss: BOSS_NAMES[boss] } })
  }
  for (const s of STAGES) {
    if (ids.has(`etape:${s.id}`)) refs.push({ key: chestKeyEtape(s.id), label: `Coffre de ${s.name}`, origin: `Étape ${s.name} atteinte`, meta: { kind: 'etape', ville: s.name } })
  }
  if (xp.streak.todayValidated && xp.streak.streak > 0 && xp.streak.streak % 7 === 0) {
    refs.push({ key: chestKeySerie(dayKey(now)), label: 'Coffre de série', origin: `${xp.streak.streak} jours de série`, meta: { kind: 'serie', n: xp.streak.streak } })
  }
  // Coffre du jour : petit coffre du jour 2 au jour 6 de la semaine de série (le jour 7 est le coffre de série ci-dessus).
  if (xp.streak.todayValidated) {
    const c = coffreDuJour(xp.streak.streak)
    if (c.kind === 'petit') refs.push({ key: chestKeyJour(dayKey(now)), label: 'Coffre du jour', origin: `Jour ${xp.streak.streak} de série`, meta: { kind: 'jour', n: xp.streak.streak }, daily: c.n })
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

export type FeteChestStatus =
  /** Coffre de fête dans le sac (gagné à l'instant, ou gagné tout à l'heure et pas encore ouvert). */
  | { kind: 'gagne'; key: string }
  /** Déjà gagné et ouvert pour cette fête cette année. */
  | { kind: 'deja' }
  /** Pas assez de bonnes réponses du premier coup : on peut retenter jusqu'à la fête suivante. */
  | { kind: 'rate'; pct: number }
  /** La fête suivante est passée : plus de coffre pour celle-ci. */
  | { kind: 'ferme' }

/**
 * Fin d'une session de fête (v0.37) : si elle est réussie (70 % du premier coup) et que la fête suivante n'est pas
 * encore passée, donne le coffre de fête, une seule fois par fête et par an.
 */
export async function grantFeteChest(occKey: string, firstTry: number, total: number, now = new Date(), base: BarzaDB = db): Promise<FeteChestStatus> {
  const birthday = (await base.profile.get('me'))?.birthday ?? DEFAULT_BIRTHDAY
  const occ = parseOccurrence(occKey, birthday)
  const key = chestKeyFete(occKey)
  if (!occ || !skinsOfFete(SKIN_DEFS, occ.fete.id).length) return { kind: 'ferme' }
  if (await base.achievements.get(`coffre:${key}`)) {
    return (await readInventory(base)).coffres.some((c) => c.key === key) ? { kind: 'gagne', key } : { kind: 'deja' }
  }
  if (!feteChestOpen(FETES, occ, now, birthday)) return { kind: 'ferme' }
  if (!feteReussie(firstTry, total)) return { kind: 'rate', pct: total ? Math.round((100 * firstTry) / total) : 0 }
  await grantChest({ key, label: 'Coffre de fête', origin: `${occ.fete.ro} réussie`, meta: { kind: 'fete', fete: occ.fete.ro } }, now, base)
  return { kind: 'gagne', key }
}

/** Ouvre un coffre de fête : 1 objet habillé et les 3 skins, appliqués d'office (« Plus tard » les remet en attente). */
async function openFeteChest(key: string, now: Date, base: BarzaDB, rng: Rng): Promise<ChestContent | undefined> {
  const p = parseFeteChest(key)
  const defs = p ? skinsOfFete(SKIN_DEFS, p.fete) : []
  if (!p || !defs.length) return undefined
  const c = rollFeteChest(rng, defs)
  await updateInv((i) => {
    let s = grantSkins(skinsOf(i.skins), c.skins, p.year)
    for (const id of c.skins) s = applySkin(s, id, SKIN_DEFS)
    return { ...addObjet(i, c.objet), coffres: i.coffres.filter((x) => x.key !== key), skins: s }
  }, base)
  return { objet: c.objet, lei: 0, skins: c.skins }
}

/** Applique un skin en attente (sac, coffre de fête). */
export async function applySkinNow(id: string, base: BarzaDB = db): Promise<void> {
  await updateInv((i) => ({ ...i, skins: applySkin(skinsOf(i.skins), id, SKIN_DEFS) }), base)
}

/** « Plus tard » : retire le skin porté par cet objet et le remet en attente. */
export async function storeSkinNow(k: ObjetId, base: BarzaDB = db): Promise<void> {
  await updateInv((i) => ({ ...i, skins: storeSkin(skinsOf(i.skins), k) }), base)
}

/** Skins finis déjà annoncés à l'écran. */
export async function ackSkinsFinis(base: BarzaDB = db): Promise<void> {
  await updateInv((i) => (i.skins?.fini?.length ? { ...i, skins: { ...skinsOf(i.skins), fini: [] } } : i), base)
}

/** Ouvre un coffre : tire son contenu, le range (objet, lei, accessoire ou gel) et le retire du sac. */
export async function openChest(key: string, now = new Date(), base: BarzaDB = db, rng: Rng = seededRng(now.getTime())): Promise<ChestContent | undefined> {
  const inv = await readInventory(base)
  if (!inv.coffres.some((c) => c.key === key)) return undefined
  if (parseFeteChest(key)) return openFeteChest(key, now, base, rng)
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
    await grantChest({ key, label: `Coffre de ${BOSS_STAGE[bossId] ?? 'boss'}`, origin: `Gagné contre ${BOSS_NAMES[bossId] ?? bossId}`, meta: { kind: 'boss', ville: BOSS_STAGE[bossId] ?? '', boss: BOSS_NAMES[bossId] ?? bossId } }, now, base)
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
    await base.profile.update('me', { hearts: next, objets: takeObjet(inv, k, now)! })
    return next.count
  })
}
