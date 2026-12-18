// Victoires par jeu pour la montée en difficulté (engine/palier.ts) : une ligne « palier:<jeu>:<horodatage> » par victoire,
// dans les succès (donc dans la sauvegarde exportée).
import { db, type BarzaDB } from './db'
import { palierOf, winsToNext, type Palier, type PalierGame } from '../engine/palier'

export async function palierWins(game: PalierGame, base: BarzaDB = db): Promise<number> {
  return base.achievements.where('id').startsWith(`palier:${game}:`).count()
}
export async function getPalier(game: PalierGame, base: BarzaDB = db): Promise<{ palier: Palier; next: number }> {
  const w = await palierWins(game, base)
  return { palier: palierOf(w), next: winsToNext(w) }
}
/** Enregistre une victoire ; renvoie le palier avant et après (pour annoncer la montée). */
export async function winPalier(game: PalierGame, now = Date.now(), base: BarzaDB = db): Promise<{ before: Palier; after: Palier }> {
  const w = await palierWins(game, base)
  await base.achievements.put({ id: `palier:${game}:${now}`, at: new Date(now) })
  return { before: palierOf(w), after: palierOf(w + 1) }
}
