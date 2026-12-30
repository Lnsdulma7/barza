// Marches de grammaire et de conjugaison (lot 19) : marche réussie = ligne `achievements` « marche:<id> ».
import { glossData } from '../engine/gloss'
import { nextMarche, passFor, type ConjMarche, type GramMarche, type MarchesFile } from '../engine/marches'
import { db, type BarzaDB } from './db'

// Le JSON (≈ 500 Ko) n'est chargé que quand une marche est demandée, pas au lancement. Il est validé par checkMarches
// (scripts/check-content.ts) : TypeScript ne sait pas inférer les tuples `w`.
export interface Marches { gram: GramMarche[]; conj: ConjMarche[]; byId: Map<string, GramMarche | ConjMarche> }
let marches: Promise<Marches> | undefined
export function loadMarches(): Promise<Marches> {
  marches ??= import('../../content/marches/marches-1.json').then((m) => {
    const file = glossData(m.default) as unknown as MarchesFile
    return { gram: file.grammaire, conj: file.conjugaison, byId: new Map<string, GramMarche | ConjMarche>([...file.grammaire, ...file.conjugaison].map((x) => [x.id, x])) }
  })
  return marches
}
export const marcheById = async (id: string) => (await loadMarches()).byId.get(id)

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
  const [passed, all] = await Promise.all([passedMarches(base), loadMarches()])
  const list: (GramMarche | ConjMarche)[] = kind === 'gram' ? all.gram : all.conj
  return nextMarche(list, passed) ?? list[passed.size % list.length]
}
