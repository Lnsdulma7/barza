// Lecture mise en mémoire des tables lourdes lues partout : packs installés et cartes.
// Les packs pèsent une trentaine de Mo dans IndexedDB et chaque écran lit aussi toutes les cartes : au démarrage, la table
// des cartes était relue une dizaine de fois, et recopiée par Dexie à chaque fois. On garde le résultat en mémoire, partagé
// entre les lectures simultanées, et on l'oublie dès qu'une ligne est écrite ou supprimée.
// Les objets rendus sont partagés : ne jamais les modifier (le tableau, lui, est une copie).
import { registerRuby } from '../engine/ruby-lookup'
import type { Table } from 'dexie'
import type { BarzaDB, InstalledPack } from './db'
import { getTargetLang, LANGS, type LangCode } from '../engine/langs'
import type { StoredCard } from '../engine/srs'

interface Entry<T> {
  pending: Promise<T[]> | null
  /** Change à chaque écriture : une lecture commencée avant une écriture ne remplit pas le cache. */
  generation: number
}

function makeReader<T>(table: (base: BarzaDB) => Table<T, string>) {
  const entries = new WeakMap<BarzaDB, Entry<T>>()

  function entryOf(base: BarzaDB): Entry<T> {
    let entry = entries.get(base)
    if (entry) return entry
    const created: Entry<T> = { pending: null, generation: 0 }
    const forget = () => {
      created.pending = null
      created.generation++
    }
    // Oublier tout de suite, puis de nouveau une fois l'écriture validée (ou annulée) : une lecture entre les deux ne doit rien garder.
    const onWrite = (trans: { on: (event: string, cb: () => void) => unknown }) => {
      forget()
      trans.on('complete', forget)
      trans.on('abort', forget)
    }
    const t = table(base)
    t.hook('creating', function (_key, _obj, trans) { onWrite(trans) })
    t.hook('updating', function (_mods, _key, _obj, trans) { onWrite(trans) })
    t.hook('deleting', function (_key, _obj, trans) { onWrite(trans) })
    entries.set(base, created)
    return created
  }

  /**
   * Reste compatible avec `liveQuery` : une lecture légère des clés suffit à relancer la requête quand la table change,
   * sans relire le contenu.
   */
  return async function read(base: BarzaDB): Promise<T[]> {
    const entry = entryOf(base)
    const t = table(base)
    if (entry.pending) await t.toCollection().primaryKeys()
    if (!entry.pending) {
      const generation = entry.generation
      const pending = t.toArray()
      entry.pending = pending
      pending.catch(() => { if (entry.generation === generation && entry.pending === pending) entry.pending = null })
    }
    return [...(await entry.pending)]
  }
}

// Packs installés : 11 langues, ≈ 28 Mo. Une personne n'en apprend qu'une : on ne lit que celles dont on a besoin.
// L'identifiant d'un pack porte sa langue (`en.core.a2.voyage`) ; les packs du roumain, des fêtes et des importations n'ont
// pas de code de langue au début (`core.b1.famille`, `fete.…`) et sont lus avec ceux du roumain ou de toute autre langue.
export type PacksLangs = readonly LangCode[] | 'toutes'

/** Langue d'un pack d'après son identifiant ; `undefined` = pas de code de langue (fêtes, importations). */
export function packLangOfId(id: string): LangCode | undefined {
  const first = id.split('.', 1)[0]
  if (first === 'core') return 'ro'
  return (LANGS as readonly string[]).includes(first) && first !== 'ro' ? (first as LangCode) : undefined
}

/** Langue d'un mot, d'une phrase ou d'une carte d'après son identifiant (`voc.en.argent.money`) ; le roumain n'a pas de code. */
export function langOfItemId(id: string): LangCode {
  const second = id.split('.', 2)[1]
  return (LANGS as readonly string[]).includes(second) && second !== 'ro' ? (second as LangCode) : 'ro'
}

/** Numéro qui change à chaque écriture dans la table des packs : sert à invalider ce qu'on calcule à partir d'elle. */
export const packsGeneration = (base: BarzaDB): number => packsEntryOf(base).generation

const packsEntries = new WeakMap<BarzaDB, { byLangs: Map<string, Promise<InstalledPack[]>>; generation: number }>()

function packsEntryOf(base: BarzaDB) {
  let entry = packsEntries.get(base)
  if (entry) return entry
  const created = { byLangs: new Map<string, Promise<InstalledPack[]>>(), generation: 0 }
  const forget = () => {
    created.byLangs.clear()
    created.generation++
  }
  const onWrite = (trans: { on: (event: string, cb: () => void) => unknown }) => {
    forget()
    trans.on('complete', forget)
    trans.on('abort', forget)
  }
  base.packs.hook('creating', function (_key, _obj, trans) { onWrite(trans) })
  base.packs.hook('updating', function (_mods, _key, _obj, trans) { onWrite(trans) })
  base.packs.hook('deleting', function (_key, _obj, trans) { onWrite(trans) })
  packsEntries.set(base, created)
  return created
}

/**
 * Les packs installés de la langue apprise (ou des langues demandées), mis en mémoire.
 * `'toutes'` relit tout sans garder le résultat (installation des packs, sauvegarde). Les objets rendus sont partagés : ne
 * jamais les modifier. Reste compatible avec `liveQuery` : le comptage relance la requête quand la table change.
 */
export async function readPacks(base: BarzaDB, langs: PacksLangs = [getTargetLang()]): Promise<InstalledPack[]> {
  if (langs === 'toutes') return base.packs.toArray()
  const entry = packsEntryOf(base)
  const key = [...langs].sort().join(',')
  // Suivi pour liveQuery : un simple comptage couvre toute la table (la requête repart à chaque changement), sans relire 1 125 clés.
  await base.packs.count()
  let pending = entry.byLangs.get(key)
  if (!pending) {
    const generation = entry.generation
    const keys = (await base.packs.toCollection().primaryKeys()) as string[]
    const wanted = keys.filter((id) => {
      const lang = packLangOfId(id)
      return lang === undefined || langs.includes(lang)
    })
    const fresh = base.packs.bulkGet(wanted).then((rows) => rows.filter((r): r is InstalledPack => !!r))
    pending = fresh
    entry.byLangs.set(key, fresh)
    fresh.catch(() => { if (entry.generation === generation && entry.byLangs.get(key) === fresh) entry.byLangs.delete(key) })
  }
  const packs = await pending
  if (langs.includes('ja') || langs.includes('zh')) registerRuby(packs)
  return [...packs]
}

/** Toutes les cartes. */
export const readCards: (base: BarzaDB) => Promise<StoredCard[]> = makeReader<StoredCard>((base) => base.cards as unknown as Table<StoredCard, string>)
