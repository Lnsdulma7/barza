// Session du jour en 5 temps (v0.26 : jeu, scène, exercices, cartes, bilan) : plan, scènes faites, réponses aux exercices, notation des mots
// nouveaux et chemin du jour. Scène faite = ligne `achievements` « scene:<id> ».
import { readPacks } from './packs-cache'
import { themesDesRaisons } from '../engine/themes-raisons'
import { cheminBump, cheminToday, planJour, type CheminState, type ScenesFile } from '../engine/jour'
import { BOOT_TARGET_LANG, type LangCode } from '../engine/langs'
import { glossData } from '../engine/gloss'
import { annoterTout } from '../engine/ruby-lookup'
import { dayKey } from '../engine/xp'
import { minutesFor, planMinutes } from '../engine/minutes'
import { focusBudget } from '../engine/priorites'
import { DEFAULT_PROFILE } from './db'
import { jeuNote } from '../engine/jeu'
import { cardId, type StoredCard } from '../engine/srs'
import { Rating } from 'ts-fsrs'
import { db, type BarzaDB } from './db'
import { loadReviewContext } from './review-data'
import { recordReview } from './reviews'
import { adaptFresh, pushRecent } from '../engine/jour-efficacite'

/** Scènes d'une langue apprise : le texte appris est sous `text` (format neutre) ou `ro` (roumain), lu comme `ro` ; traductions dans la langue d'interface. */
function scenesOf(files: unknown[]): ScenesFile['scenes'] {
  return (glossData(files) as { scenes: Record<string, unknown>[] }[]).flatMap((f, bande) =>
    f.scenes.map((s) => ({
      ...s,
      bande,
      lines: (s.lines as Record<string, unknown>[]).map((l) => ({ ...l, ro: (l.ro ?? l.text) as string })),
    })),
  ) as unknown as ScenesFile['scenes']
}

// Un fichier par langue et par bande (scenes-1.json… pour le roumain, scenes-<langue>-N.json ensuite), chargés à la demande :
// ajouter une langue = ajouter ses fichiers, sans toucher au code ni alourdir le démarrage des autres.
const FICHIERS = import.meta.glob<unknown>('../../content/scenes/scenes-*.json', { import: 'default' })
const fichiersDe = (lang: LangCode) =>
  Object.entries(FICHIERS)
    .map(([chemin, charge]) => ({ nom: chemin.split('/').pop()!.replace('.json', ''), charge }))
    .filter(({ nom }) => (lang === 'ro' ? /^scenes-\d+$/.test(nom) : nom.startsWith(`scenes-${lang}-`)))
    .sort((a, b) => Number(a.nom.split('-').pop()) - Number(b.nom.split('-').pop()))

export async function scenesOfLang(lang: LangCode): Promise<ScenesFile['scenes']> {
  const files = await Promise.all(fichiersDe(lang).map(({ charge }) => charge()))
  if (lang === 'ja' || lang === 'zh') annoterTout(files)
  const scenes = scenesOf(files)
  return lang === 'ro' ? scenes.map((s) => ({ ...s, bande: 0 })) : scenes // roumain : tout est B1, un seul palier
}

/** Scènes du monde actif, dans l'ordre de jeu. Remplies par `scenesReady` : l'attendre avant de les lire. */
export const SCENES: ScenesFile['scenes'] = []
export const scenesReady: Promise<void> = scenesOfLang(BOOT_TARGET_LANG).then((list) => { SCENES.push(...list) })

export async function doneScenes(base: BarzaDB = db): Promise<Set<string>> {
  const rows = await base.achievements.where('id').startsWith('scene:').toArray()
  return new Set(rows.map((r) => r.id.slice(6)))
}

/** Prépare la session : contexte des révisions, plan (échauffement, scène, mots nouveaux). */
export async function loadJour(warmup: boolean, now = new Date()) {
  await scenesReady
  const [ctx, done, profile] = await Promise.all([loadReviewContext(now), doneScenes(), db.profile.get('me')])
  // Budget du jour en minutes : nombre de cartes dues, de mots nouveaux, d'exercices, de compréhension et de répliques à dire.
  const priorites = profile?.priorites
  const niveaux = new Map<string, string>()
  for (const { data } of await readPacks(db)) for (const i of data.items) niveaux.set(i.id, data.pack.level)
  const budget = focusBudget(planMinutes(minutesFor({ ...DEFAULT_PROFILE, ...profile }, dayKey(now))), priorites)
  const plan = planJour(ctx.cards, now, { scenes: SCENES, doneScenes: done, liveItems: ctx.liveItems, warmup, dueMax: budget.due, freshMax: adaptFresh(budget.fresh, profile?.jourRecent), themes: themesDesRaisons(profile?.raisons), niveau: (id) => niveaux.get(id) })
  return { ctx, plan, budget, priorites }
}

/** Garde le résultat de la session du jour (part de réponses justes du premier coup) pour adapter la suite. */
export async function recordJourResult(good: number, base: BarzaDB = db) {
  await base.transaction('rw', base.profile, async () => {
    const cur = await base.profile.get('me')
    if (cur) await base.profile.put({ ...cur, jourRecent: pushRecent(cur.jourRecent, good) })
  })
}

/** Réponse à un exercice : tentative (XP, note de fin) et journal d'erreurs. Le planning est noté en fin d'exercices. */
export async function recordJourAnswer(
  a: { itemId: string; exercise: string; correct: boolean; answer: string; expected: string; ms?: number },
  now = new Date(),
  base: BarzaDB = db,
) {
  await base.transaction('rw', [base.attempts, base.errors], async () => {
    await base.attempts.add({ itemId: a.itemId, exercise: a.exercise, correct: a.correct, answer: a.answer, verdict: a.correct ? 'juste' : 'faux', expected: a.expected, at: now, ms: a.ms })
    if (!a.correct) {
      const id = `${a.itemId}|${a.exercise}`
      const prev = await base.errors.get(id)
      await base.errors.put({ id, itemId: a.itemId, kind: a.exercise, count: (prev?.count ?? 0) + 1, lastAt: now, note: a.answer || undefined })
    }
  })
}

/**
 * Fin des exercices : chaque mot nouveau entre dans les révisions (carte RO → FR notée) :
 * « Bien » s'il n'a jamais été raté, « À revoir » sinon (il revient vite dans Réviser).
 */
export async function gradeFresh(itemIds: string[], missed: Set<string>, retention: number, now = new Date(), base: BarzaDB = db) {
  for (const id of itemIds) {
    const card = (await base.cards.get(cardId(id, 'rec'))) as StoredCard | undefined
    if (!card) continue
    await recordReview(card, missed.has(id) ? Rating.Again : Rating.Good, { now, retention, base })
  }
}

export async function markSceneDone(sceneId: string, now = new Date(), base: BarzaDB = db) {
  const id = `scene:${sceneId}`
  if (!(await base.achievements.get(id))) await base.achievements.put({ id, at: now })
}

/** Avance le chemin du jour (session du jour, leçon ou conjugaison terminée, quiz terminé). */
export async function bumpChemin(what: 'jour' | 'apprendre' | 'quiz', now = new Date(), base: BarzaDB = db) {
  await base.transaction('rw', base.profile, async () => {
    const cur = await base.profile.get('me')
    if (!cur) return
    await base.profile.put({ ...cur, chemin: cheminBump(cur.chemin, dayKey(now), what) })
  })
}

export async function loadChemin(now = new Date(), base: BarzaDB = db): Promise<CheminState> {
  return cheminToday((await base.profile.get('me'))?.chemin, dayKey(now))
}

/**
 * Fin du jeu du début : chaque carte due des mots joués est notée d'après les erreurs du mot
 * (0 = Bien, 1 = Difficile, 2 ou plus = Encore ; jamais Facile).
 */
export async function gradeJeu(dueCards: StoredCard[], misses: Record<string, number>, retention: number, now = new Date(), base: BarzaDB = db) {
  const RATING = { good: Rating.Good, hard: Rating.Hard, again: Rating.Again } as const
  for (const c of dueCards) {
    if (!(c.itemId in misses)) continue
    const fresh = (await base.cards.get(c.id)) as StoredCard | undefined
    if (!fresh) continue
    await recordReview(fresh, RATING[jeuNote(misses[c.itemId])], { now, retention, base })
  }
}
