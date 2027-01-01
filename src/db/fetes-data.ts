// Fêtes du calendrier moldave (v0.13) côté base locale.
// Fête faite = ligne `achievements` « fete:craciun:2026 ». Mise en service = « fetes:debut » (date de la
// première ouverture de la v0.13) : aucune fête plus ancienne n'est proposée.
// Les packs des fêtes ne donnent pas de cartes d'office : ils ne sont installés (table `packs`) que si
// j'ajoute leurs mots à mes révisions, ce qui crée alors les cartes, en tête des nouveaux mots.
import { BOOT_TARGET_LANG, isLangCode, type LangCode } from '../engine/langs'
import type { Pack } from '../engine/content-types'
import { feteAchievement, latestFeteDay, occurrencesBetween, pendingFete, type CalendrierFile, type Fete, type Occurrence } from '../engine/fetes'
import { glossData } from '../engine/gloss'
import { registerRuby } from '../engine/ruby-lookup'
import { cardsToCreate, compareSemver, isCardItem, type CardItem } from '../engine/packs'
import { db, type BarzaDB } from './db'

// Un fichier calendrier et des packs de fêtes par langue, chargés à la demande : on ne lit que ceux du monde actif.
// Ajouter une langue = ajouter ses fichiers (calendrier.<langue>.json, fete.<langue>.<id>.json), sans toucher à ce code.
const CALENDRIERS = import.meta.glob<unknown>('/content/fetes/calendrier*.json', { import: 'default' })
const PACKS_FETES = import.meta.glob<Pack>('/content/fetes/fete.*.json', { import: 'default' })
const calendrierDe = (lang: LangCode) => CALENDRIERS[`/content/fetes/calendrier${lang === 'ro' ? '' : `.${lang}`}.json`]
/** Langue d'un fichier `fete.<id>.json` (roumain) ou `fete.<langue>.<id>.json`. */
const langDeFichier = (chemin: string): LangCode => {
  const seg = chemin.split('/').pop()!.replace('.json', '').split('.')
  return seg.length >= 3 && isLangCode(seg[1]) ? seg[1] : 'ro'
}
/** Monde des fêtes : la langue apprise, ou le roumain quand elle n'a pas de calendrier. */
const MONDE: LangCode = calendrierDe(BOOT_TARGET_LANG) ? BOOT_TARGET_LANG : 'ro'

/** Calendrier du monde choisi au démarrage (l'appli se recharge quand on change de langue apprise). */
export const CALENDRIER = glossData(await calendrierDe(MONDE)()) as CalendrierFile
export const FETES: Fete[] = CALENDRIER.fetes

export const FETE_PACKS = new Map<string, Pack>(
  (await Promise.all(Object.entries(PACKS_FETES).filter(([chemin]) => langDeFichier(chemin) === MONDE).map(([, charge]) => charge())))
    .map((p) => [p.pack.id, glossData(p)]),
)

// Monde japonais : lectures des kanji (furigana) des mots et des vœux de fête, même si le pack n'est pas installé.
registerRuby([...FETE_PACKS.values()].map((data) => ({ data })))

/** Anniversaire de Léo (VALIDÉ : 7 août) quand le profil n'en a pas d'autre. */
export const DEFAULT_BIRTHDAY = '08-07'
export const START_KEY = 'fetes:debut'

export function feteById(id: string): Fete | undefined {
  return FETES.find((f) => f.id === id)
}

export function packOf(fete: Fete): Pack | undefined {
  return FETE_PACKS.get(fete.pack)
}

/** Mots et expressions de la fête (pour la session et l'ajout aux révisions). */
export function feteItems(fete: Fete): CardItem[] {
  return (packOf(fete)?.items ?? []).filter(isCardItem)
}

export function feteCulture(fete: Fete) {
  const it = packOf(fete)?.items.find((i) => i.type === 'culture')
  return it?.type === 'culture' ? it : undefined
}

/** Clé « craciun:2026 » → occurrence (pour les routes). */
export function parseOccurrence(key: string, birthday = DEFAULT_BIRTHDAY): Occurrence | undefined {
  const [id, y] = key.split(':')
  const fete = feteById(id)
  const year = Number(y)
  if (!fete || !Number.isInteger(year)) return undefined
  const all = occurrencesBetween([fete], new Date(year, 0, 1), new Date(year, 11, 31), birthday)
  return all[0]
}

export interface FetesContext {
  pending?: Occurrence
  done: Set<string>
  birthday: string
  since: Date
  /** Fêtes dont les mots sont déjà dans mes révisions. */
  added: Set<string>
  /** Occurrences du jour de la fête la plus récente (v0.36 : page plein écran, menu de fête). */
  jour: Occurrence[]
  /** Pages de fête déjà montrées (« craciun:2026 »). */
  vues: Set<string>
  /** Fête du menu de la session du jour (C2) : la fête en attente, ou celle faite aujourd'hui. */
  menu?: Occurrence
}

export async function loadFetesContext(now = new Date(), base: BarzaDB = db): Promise<FetesContext> {
  const [achievements, profile, packs] = await Promise.all([
    base.achievements.where('id').startsWith('fete').toArray(),
    base.profile.get('me'),
    // Packs des fêtes : « fete.<id> » (roumain) et « en.fete.<id> » (anglais).
    Promise.all([base.packs.where('id').startsWith('fete.').primaryKeys(), base.packs.where('id').startsWith('en.fete.').primaryKeys()]).then(([a, b]) => [...a, ...b]),
  ])
  const start = achievements.find((a) => a.id === START_KEY)
  const since = start?.at ?? now
  const done = new Set(achievements.filter((a) => a.id.startsWith('fete:')).map((a) => a.id.slice(5)))
  const vues = new Set(achievements.filter((a) => a.id.startsWith('fetevue:')).map((a) => a.id.slice(8)))
  const birthday = profile?.birthday ?? DEFAULT_BIRTHDAY
  const pending = pendingFete(FETES, done, now, since, birthday)
  const jour = latestFeteDay(FETES, now, since, birthday)
  const today = now.toDateString()
  const doneToday = jour.find((o) => achievements.some((a) => a.id === feteAchievement(o) && new Date(a.at).toDateString() === today))
  return { pending, done, birthday, since, added: new Set(packs as string[]), jour, vues, menu: pending ?? doneToday }
}

/** Première ouverture de la v0.13 : note la date de mise en service (idempotent). */
export async function markFetesStart(now = new Date(), base: BarzaDB = db) {
  if (!(await base.achievements.get(START_KEY))) await base.achievements.put({ id: START_KEY, at: now })
}

/** Fête faite (fin de la session de fête). */
export async function completeFete(o: Pick<Occurrence, 'key'>, now = new Date(), base: BarzaDB = db) {
  const id = feteAchievement(o)
  if (!(await base.achievements.get(id))) await base.achievements.put({ id, at: now })
}

/**
 * Ajoute les mots d'une fête à mes révisions : installe son pack et crée ses cartes RO→FR,
 * datées du 1er janvier 2000 pour passer en tête des nouveaux mots (10 par jour, comme les autres).
 * Ne touche jamais une carte existante. Renvoie le nombre de cartes créées.
 */
export async function addFeteWords(fete: Fete, now = new Date(), base: BarzaDB = db): Promise<number> {
  const pack = packOf(fete)
  if (!pack) return 0
  return base.transaction('rw', [base.packs, base.cards], async () => {
    await base.packs.put({ id: pack.pack.id, version: pack.pack.version, source: 'embarqué', installedAt: now, data: pack })
    const existing = new Set((await base.cards.toCollection().primaryKeys()) as string[])
    const fresh = cardsToCreate(pack, existing, new Date(2000, 0, 1))
    if (fresh.length) await base.cards.bulkAdd(fresh)
    return fresh.length
  })
}

/**
 * Au démarrage : met à jour les packs de fêtes déjà installés, et réinstalle ceux dont j'ai des cartes
 * (après l'import d'une sauvegarde, qui n'emporte pas les packs embarqués). Idempotent.
 */
export async function syncFetePacks(base: BarzaDB = db, now = new Date()) {
  await base.transaction('rw', [base.packs, base.cards], async () => {
    for (const pack of FETE_PACKS.values()) {
      const installed = await base.packs.get(pack.pack.id)
      const prefix = (pack.items.find(isCardItem)?.id ?? '').replace(/\.[^.]+$/, '.')
      const needed = installed
        ? compareSemver(pack.pack.version, installed.version) !== 0 || installed.data?.formatVersion !== pack.formatVersion
        : !!prefix && (await base.cards.where('itemId').startsWith(prefix).count()) > 0
      if (needed) await base.packs.put({ id: pack.pack.id, version: pack.pack.version, source: 'embarqué', installedAt: now, data: pack })
    }
  })
}

/** Page de fête montrée (v0.36) : elle ne revient plus (incluse dans la sauvegarde, table achievements). */
export async function markFeteVue(keys: string[], now = new Date(), base: BarzaDB = db) {
  for (const k of keys) {
    const id = `fetevue:${k}`
    if (!(await base.achievements.get(id))) await base.achievements.put({ id, at: now })
  }
}
