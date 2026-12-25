// Marches de grammaire et de conjugaison (lot 19) : marche réussie = ligne `achievements` « marche:<id> ».
import { glossData } from '../engine/gloss'
import marchesFile from '../../content/marches/marches-1.json'
import { nextMarche, passFor, type ConjMarche, type GramMarche, type MarchesFile } from '../engine/marches'
import { db, type BarzaDB } from './db'

// Le JSON est validé par checkMarches (scripts/check-content.ts) : TypeScript ne sait pas inférer les tuples `w`.
const FILE = glossData(marchesFile) as unknown as MarchesFile
export const GRAM_MARCHES: GramMarche[] = FILE.grammaire
export const CONJ_MARCHES: ConjMarche[] = FILE.conjugaison
export const MARCHE_BY_ID = new Map<string, GramMarche | ConjMarche>([...GRAM_MARCHES, ...CONJ_MARCHES].map((m) => [m.id, m]))

export async function passedMarches(base: BarzaDB = db): Promise<Set<string>> {
  const rows = await base.achievements.where('id').startsWith('marche:').toArray()
  return new Set(rows.map((r) => r.id.slice(7)))
}

export async function markMarchePassed(id: string, now = new Date(), base: BarzaDB = db) {
  const key = `marche:${id}`
  if (!(await base.achievements.get(key))) await base.achievements.put({ id: key, at: now })
}

/** Réussie du premier coup aux deux tiers des exercices (4 sur 6, 7 sur 10) : elle ne revient plus. */
export const isPassed = (firstTry: number, total = 10) => firstTry >= passFor(total)

/** Prochaine marche du domaine, dans l'ordre du fichier (la dernière reste proposée quand tout est fait). */
export async function nextMarcheOf(kind: 'gram' | 'conj', base: BarzaDB = db) {
  const passed = await passedMarches(base)
  const list: (GramMarche | ConjMarche)[] = kind === 'gram' ? GRAM_MARCHES : CONJ_MARCHES
  return nextMarche(list, passed) ?? list[passed.size % list.length]
}
