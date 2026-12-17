// Dégel (v0.41) côté base locale : un dégel joué = une ligne `achievements` « degel:<jour> » (comprise dans la sauvegarde).
// Le nombre de lignes donne l'alternance D1 / D2 : elle survit au rechargement et à la restauration d'une sauvegarde.
import { degelVariante, type DegelVariante } from '../engine/degel'
import { db, type BarzaDB } from './db'

export const DEGEL_PREFIX = 'degel:'

export async function loadDegel(day: string, base: BarzaDB = db): Promise<{ dejaJoue: boolean; variante: DegelVariante }> {
  const rows = await base.achievements.where('id').startsWith(DEGEL_PREFIX).toArray()
  return { dejaJoue: rows.some((r) => r.id === `${DEGEL_PREFIX}${day}`), variante: degelVariante(rows.length) }
}

export async function markDegel(day: string, now = new Date(), base: BarzaDB = db) {
  const id = `${DEGEL_PREFIX}${day}`
  if (!(await base.achievements.get(id))) await base.achievements.put({ id, at: now })
}
