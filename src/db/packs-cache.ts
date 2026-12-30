// Lecture mise en mémoire des tables lourdes lues partout : packs installés et cartes.
// Les packs pèsent une trentaine de Mo dans IndexedDB et chaque écran lit aussi toutes les cartes : au démarrage, la table
// des cartes était relue une dizaine de fois, et recopiée par Dexie à chaque fois. On garde le résultat en mémoire, partagé
// entre les lectures simultanées, et on l'oublie dès qu'une ligne est écrite ou supprimée.
// Les objets rendus sont partagés : ne jamais les modifier (le tableau, lui, est une copie).
import type { Table } from 'dexie'
import type { BarzaDB, InstalledPack } from './db'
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

/** Tous les packs installés. */
export const readPacks: (base: BarzaDB) => Promise<InstalledPack[]> = makeReader<InstalledPack>((base) => base.packs as unknown as Table<InstalledPack, string>)

/** Toutes les cartes. */
export const readCards: (base: BarzaDB) => Promise<StoredCard[]> = makeReader<StoredCard>((base) => base.cards as unknown as Table<StoredCard, string>)
