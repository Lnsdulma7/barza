// Salle des trophées (v0.47) : état vivant (profil), reprise faite à la première lecture.
import { liveQuery } from 'dexie'
import { db } from '../../db/db'
import { readTrophees } from '../../db/trophees-data'
import { emptyTrophees, type TropheesState } from '../../engine/trophees'

let started = false
export function tropheesLive() {
  if (!started) { started = true; void readTrophees().catch(() => {}) }
  return liveQuery(async (): Promise<TropheesState> => (await db.profile.get('me'))?.trophees ?? emptyTrophees())
}
