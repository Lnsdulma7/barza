// Succès (v0.15) côté base locale : mesures tirées de l'historique, badges donnés une seule fois
// (achievement `succes:<id>:<niveau>`) avec leurs lei (`lei:succes`, même clé). Les accessoires d'exploit
// se déduisent des badges (voir exploitAccessories). Pas de nouvelle table ni de migration.
import { itemStatus } from '../engine/cards-list'
import { bossAchievement } from '../engine/boss'
import { isMastered } from '../engine/skills'
import { State } from '../engine/srs'
import { achievementId, countCatchUps, isMartie, mesure, LEI_NIVEAU, longestRun, newBadges, SUCCES, type Badge, type SuccesStats } from '../engine/succes'
import { dayKey, groupByDay, scoreDay, streakMinXp } from '../engine/xp'
import { loadConjSettings } from './conj-data'
import { db, type BarzaDB } from './db'
import { loadGrammarContext } from './grammar-data'
import { loadJourneyContext } from './journey-data'
import { BOSS_NAMES } from './objets-data'
import { collectEvents, loadXpContext } from './xp-data'

export async function computeStats(now = new Date(), base: BarzaDB = db): Promise<SuccesStats> {
  const [xp, log, cards, conjSkills, achievements, profile, events, gram, journey, sprint] = await Promise.all([
    loadXpContext(now, base),
    base.xpLog.toArray(),
    base.cards.toArray(),
    base.skills.where('kind').equals('conj').toArray(),
    base.achievements.toArray(),
    base.profile.get('me'),
    collectEvents(base),
    loadGrammarContext(now, base),
    loadJourneyContext(now, base),
    loadConjSettings('sprintRecord', { best: 0 }, base),
  ])
  const ids = new Set(achievements.map((a) => a.id))
  const validated = [...xp.days].filter(([d, v]) => v >= streakMinXp(xp.goal, d)).map(([d]) => d)
  const byItem = new Map<string, typeof cards>()
  for (const c of cards) byItem.set(c.itemId, [...(byItem.get(c.itemId) ?? []), c])
  const sessions = log.filter((e) => e.reason === 'lei:session')
  let combo = 0
  for (const day of groupByDay(events).values()) for (const a of scoreDay(day)) combo = Math.max(combo, a.combo)
  const games = new Set(achievements.filter((a) => a.id.startsWith('jeu:')).map((a) => a.id.slice(4)))
  if (profile?.hearts?.minigameDay) games.add(profile.hearts.minigameDay)
  return {
    bestStreak: Math.max(longestRun(validated), xp.streak.streak),
    goals: log.filter((e) => e.reason === 'lei:objectif').length,
    masteredWords: [...byItem.values()].filter((cs) => itemStatus(cs, now) === 'maitrisee').length,
    leechesTamed: cards.filter((c) => c.leech && !c.suspended && c.state === State.Review && c.stability >= 21).length,
    catchUps: countCatchUps(events, dayKey),
    lessons: [...gram.progress.values()].filter((p) => p.state === 'acquise' || p.state === 'arevoir').length,
    perfectLessons: sessions.filter((e) => e.kind === 'grammaire' && (e.faults === 0 || e.grade === 'S+')).length,
    verbs: new Set(conjSkills.filter((s) => isMastered(s)).map((s) => s.ref)).size,
    sprint: (sprint as { best: number }).best ?? 0,
    stages: journey.journey.index + 1,
    bosses: Object.keys(BOSS_NAMES).filter((b) => ids.has(bossAchievement(b))).length,
    allies: journey.met.length,
    splus: sessions.filter((e) => e.grade === 'S+').length,
    combo,
    records: log.filter((e) => e.reason === 'lei:record').length,
    minigames: games.size,
  }
}

/** Donne les badges mérités et pas encore donnés, avec leurs lei. Renvoie les nouveaux, du plus récent au plus ancien niveau. */
export async function syncSucces(now = new Date(), base: BarzaDB = db): Promise<Badge[]> {
  const stats = await computeStats(now, base)
  return base.transaction('rw', [base.achievements, base.xpLog], async () => {
    const owned = new Set((await base.achievements.toArray()).map((a) => a.id))
    const fresh = newBadges(stats, owned)
    if (!fresh.length) return []
    await base.achievements.bulkPut(fresh.map((b) => ({ id: achievementId(b.succes.id, b.niveau), at: now })))
    const keys = new Set((await base.xpLog.toArray()).map((e) => e.key).filter(Boolean))
    const rows = fresh
      .map((b) => ({ at: now, amount: LEI_NIVEAU[b.niveau], reason: 'lei:succes', key: achievementId(b.succes.id, b.niveau), itemId: b.succes.id }))
      .filter((r) => !keys.has(r.key))
    if (rows.length) await base.xpLog.bulkAdd(rows)
    return fresh
  })
}

export interface SuccesView {
  stats: SuccesStats
  /** Date d'obtention par badge (achievement). */
  got: Map<string, Date>
  count: number
  lei: number
}

export async function loadSucces(now = new Date(), base: BarzaDB = db): Promise<SuccesView> {
  const [stats, achievements] = await Promise.all([computeStats(now, base), base.achievements.toArray()])
  const got = new Map(achievements.filter((a) => a.id.startsWith('succes:')).map((a) => [a.id, a.at]))
  const lei = SUCCES.reduce((n, s) => n + [0, 1, 2].reduce((m, i) => m + (got.has(achievementId(s.id, i as 0 | 1 | 2)) ? LEI_NIVEAU[i] : 0), 0), 0)
  return { stats, got, count: got.size, lei }
}

// ————— Accessoires d'exploit (garde-robe, VALIDÉ : dans le Vestiaire, avec cadenas) —————

export interface Exploit {
  value: string
  nom: string
  desc: string
  /** Condition pour l'obtenir (ligne ocre de V1). */
  condition: string
  /** D'où il vient, une fois gagné. */
  origine: string
  earned: boolean
  progress?: [number, number]
}

/** Les 5 accessoires d'exploit de la planche du 2026-12-09 (le sac de voyage reste à Orhei). */
export async function exploitAccessories(now = new Date(), base: BarzaDB = db): Promise<Exploit[]> {
  const [achievements, view] = await Promise.all([base.achievements.toArray(), computeStats(now, base)])
  const ids = new Set(achievements.map((a) => a.id))
  const out: Exploit[] = []
  for (const s of SUCCES) {
    if (!s.accessoire) continue
    const a = ACCESSOIRES_EXPLOIT[s.accessoire.value]
    const lvl = ['bronze', 'argent', 'or'][s.accessoire.niveau]
    const seuil = s.seuils[s.accessoire.niveau]
    out.push({
      value: s.accessoire.value, nom: a.nom, desc: a.desc,
      condition: `${s.nom}, ${lvl} : ${seuil} ${mesure(s, seuil)}`,
      origine: `succès « ${s.nom} », ${lvl}`,
      earned: ids.has(achievementId(s.id, s.accessoire.niveau)),
      progress: [Math.min(view[s.stat], seuil), seuil],
    })
  }
  out.push({ value: 'martisor', ...ACCESSOIRES_EXPLOIT.martisor, condition: 'Arrive le 1er mars, porté tout le mois', origine: 'mars, mois du mărțișor', earned: isMartie(now) })
  out.push({ value: 'toque', ...ACCESSOIRES_EXPLOIT.toque, condition: 'Rang C1 atteint', origine: 'rang C1 atteint', earned: ids.has('palier:C1-1') })
  return out
}

export const ACCESSOIRES_EXPLOIT: Record<string, { nom: string; desc: string }> = {
  caciula: { nom: 'Căciulă', desc: 'Bonnet en laine d’agneau' },
  couronne: { nom: 'Couronne de fleurs', desc: 'Fleurs des champs' },
  raisin: { nom: 'Grappe de raisin', desc: 'La légende des cigognes' },
  martisor: { nom: 'Mărțișor', desc: 'Cordon rouge et blanc' },
  toque: { nom: 'Toque de diplômée', desc: 'Pour le passage de rang' },
}
