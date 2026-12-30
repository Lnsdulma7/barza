// Lecture des packs installés, mise en mémoire.
// Les packs pèsent une trentaine de Mo dans IndexedDB : les relire (puis les cloner dans Dexie) à chaque écran et à chaque
// réponse faisait ramer toute l'app. Le contenu ne change qu'à l'installation d'un pack : on le garde en mémoire et on
// l'oublie dès qu'un pack est écrit ou supprimé. Les objets rendus sont partagés : ne jamais les modifier.
import type { BarzaDB, InstalledPack } from './db'

interface Entry {
  packs: InstalledPack[] | null
  /** Change à chaque écriture : une lecture commencée avant une écriture ne remplit pas le cache. */
  generation: number
}

const entries = new WeakMap<BarzaDB, Entry>()

function entryOf(base: BarzaDB): Entry {
  let entry = entries.get(base)
  if (entry) return entry
  const created: Entry = { packs: null, generation: 0 }
  entry = created
  const forget = () => {
    created.packs = null
    created.generation++
  }
  // Oublier tout de suite, puis de nouveau une fois l'écriture validée (une lecture entre les deux ne doit rien garder).
  base.packs.hook('creating', function (_key, _obj, trans) {
    forget()
    trans.on('complete', forget)
  })
  base.packs.hook('updating', function (_mods, _key, _obj, trans) {
    forget()
    trans.on('complete', forget)
  })
  base.packs.hook('deleting', function (_key, _obj, trans) {
    forget()
    trans.on('complete', forget)
  })
  entries.set(base, created)
  return created
}

/**
 * Tous les packs installés. Reste compatible avec `liveQuery` : une lecture légère des clés suffit à relancer la requête
 * quand la table change, sans relire le contenu.
 */
export async function readPacks(base: BarzaDB): Promise<InstalledPack[]> {
  const entry = entryOf(base)
  if (entry.packs) {
    await base.packs.toCollection().primaryKeys()
    if (entry.packs) return entry.packs
  }
  const generation = entry.generation
  const packs = await base.packs.toArray()
  if (generation === entry.generation) entry.packs = packs
  return packs
}
