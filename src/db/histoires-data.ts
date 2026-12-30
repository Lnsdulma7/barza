// Histoires graduées (v0.16) côté base locale : progression (profil), réponses aux questions (attempts → XP),
// lei de première lecture (xpLog), et ajout des mots touchés aux révisions (cartes « picked »).
import { glossData } from '../engine/gloss'
import histoiresB1 from '../../content/histoires/histoires-b1-1.json'
import histoiresEn1 from '../../content/histoires/histoires-en-1.json'
import histoiresEn2 from '../../content/histoires/histoires-en-2.json'
import histoiresEs1 from '../../content/histoires/histoires-es-1.json'
import histoiresEs2 from '../../content/histoires/histoires-es-2.json'
import histoiresEs3 from '../../content/histoires/histoires-es-3.json'
import histoiresEs4 from '../../content/histoires/histoires-es-4.json'
import histoiresIt1 from '../../content/histoires/histoires-it-1.json'
import histoiresIt2 from '../../content/histoires/histoires-it-2.json'
import histoiresIt3 from '../../content/histoires/histoires-it-3.json'
import histoiresIt4 from '../../content/histoires/histoires-it-4.json'
import histoiresRu1 from '../../content/histoires/histoires-ru-1.json'
import histoiresRu2 from '../../content/histoires/histoires-ru-2.json'
import histoiresRu3 from '../../content/histoires/histoires-ru-3.json'
import histoiresRu4 from '../../content/histoires/histoires-ru-4.json'
import histoiresPl1 from '../../content/histoires/histoires-pl-1.json'
import histoiresPl2 from '../../content/histoires/histoires-pl-2.json'
import histoiresPl3 from '../../content/histoires/histoires-pl-3.json'
import histoiresPl4 from '../../content/histoires/histoires-pl-4.json'
import histoiresUk1 from '../../content/histoires/histoires-uk-1.json'
import histoiresUk2 from '../../content/histoires/histoires-uk-2.json'
import histoiresUk3 from '../../content/histoires/histoires-uk-3.json'
import histoiresUk4 from '../../content/histoires/histoires-uk-4.json'
import histoiresSw1 from '../../content/histoires/histoires-sw-1.json'
import histoiresSw2 from '../../content/histoires/histoires-sw-2.json'
import histoiresSw3 from '../../content/histoires/histoires-sw-3.json'
import histoiresSw4 from '../../content/histoires/histoires-sw-4.json'
import histoiresDe1 from '../../content/histoires/histoires-de-1.json'
import histoiresDe2 from '../../content/histoires/histoires-de-2.json'
import histoiresDe3 from '../../content/histoires/histoires-de-3.json'
import histoiresDe4 from '../../content/histoires/histoires-de-4.json'
import { BOOT_TARGET_LANG, type LangCode } from '../engine/langs'
import { addableRefs, questionExercise, storyLei, type ShadowProgress, type StoriesFile, type Story, type StoryProgress } from '../engine/histoires'
import { cardId, isNew, newCard } from '../engine/srs'
import { dayKey } from '../engine/xp'
import { db, DEFAULT_PROFILE, type BarzaDB, type Recording } from './db'

/** Texte appris d'un bloc : sous `text` (format neutre) ou `ro` (roumain), lu comme `ro` ; traductions dans la langue d'interface. */
function storiesOf(files: unknown[]): Story[] {
  return (glossData(files) as { stories: { blocks: Record<string, unknown>[] }[] }[]).flatMap((f) =>
    f.stories.map((s) => ({ ...s, blocks: s.blocks.map((b) => ({ ...b, ro: (b.ro ?? b.text) as string })) })),
  ) as unknown as Story[]
}

export const STORIES_RO = storiesOf([histoiresB1])
export const STORIES_EN = storiesOf([histoiresEn1, histoiresEn2])
export const STORIES_ES = storiesOf([histoiresEs1, histoiresEs2, histoiresEs3, histoiresEs4])
export const STORIES_DE = storiesOf([histoiresDe1, histoiresDe2, histoiresDe3, histoiresDe4])
export const STORIES_IT = storiesOf([histoiresIt1, histoiresIt2, histoiresIt3, histoiresIt4])
export const STORIES_RU = storiesOf([histoiresRu1, histoiresRu2, histoiresRu3, histoiresRu4])
export const STORIES_PL = storiesOf([histoiresPl1, histoiresPl2, histoiresPl3, histoiresPl4])
export const STORIES_UK = storiesOf([histoiresUk1, histoiresUk2, histoiresUk3, histoiresUk4])
export const STORIES_SW = storiesOf([histoiresSw1, histoiresSw2, histoiresSw3, histoiresSw4])
export const storiesOfLang = (lang: LangCode): Story[] => (lang === 'en' ? STORIES_EN : lang === 'es' ? STORIES_ES : lang === 'de' ? STORIES_DE : lang === 'it' ? STORIES_IT : lang === 'ru' ? STORIES_RU : lang === 'pl' ? STORIES_PL : lang === 'uk' ? STORIES_UK : lang === 'sw' ? STORIES_SW : lang === 'ro' ? STORIES_RO : [])

/** Histoires du monde actif, dans l'ordre de lecture conseillé. */
export const STORIES: Story[] = storiesOfLang(BOOT_TARGET_LANG)
export const storyById = (id: string) => STORIES.find((s) => s.id === id)

export async function loadStoriesProgress(base: BarzaDB = db): Promise<Record<string, StoryProgress>> {
  return (await base.profile.get('me'))?.histoires ?? {}
}

async function patch(id: string, f: (p: StoryProgress) => StoryProgress, base: BarzaDB) {
  await base.transaction('rw', base.profile, async () => {
    const cur = (await base.profile.get('me')) ?? DEFAULT_PROFILE
    const all = { ...(cur.histoires ?? {}) }
    all[id] = f(all[id] ?? { pos: 0, touched: [] })
    await base.profile.put({ ...cur, histoires: all })
  })
}

/** Reprise : dernier bloc lu (ne recule jamais). */
export function saveStoryPos(id: string, pos: number, base: BarzaDB = db) {
  return patch(id, (p) => ({ ...p, pos: Math.max(p.pos, pos) }), base)
}

export function touchWord(id: string, key: string, base: BarzaDB = db) {
  return patch(id, (p) => (p.touched.includes(key) ? p : { ...p, touched: [...p.touched, key] }), base)
}

/** Réponse à une question : tentative (XP via engine/xp) et journal d'erreurs. */
export async function recordStoryAnswer(story: Story, i: number, a: { correct: boolean; answer: string; expected: string; ms?: number }, now = new Date(), base: BarzaDB = db) {
  const exercise = questionExercise(story.id, i)
  await base.transaction('rw', [base.attempts, base.errors], async () => {
    await base.attempts.add({ itemId: story.id, exercise, correct: a.correct, answer: a.answer, verdict: a.correct ? 'juste' : 'faux', expected: a.expected, at: now, ms: a.ms })
    if (!a.correct) {
      const id = `${story.id}|${exercise}`
      const prev = await base.errors.get(id)
      await base.errors.put({ id, itemId: story.id, kind: exercise, count: (prev?.count ?? 0) + 1, lastAt: now, note: a.answer || undefined })
    }
  })
}

/** Fin des questions : meilleur score, date de première fin, lei de première lecture (une seule fois). */
export async function finishStory(story: Story, good: number, now = new Date(), base: BarzaDB = db): Promise<{ lei: number; first: boolean }> {
  const before = (await loadStoriesProgress(base))[story.id]
  const first = !before?.doneAt
  await patch(story.id, (p) => ({ ...p, pos: story.blocks.length, best: Math.max(p.best ?? 0, good), doneAt: p.doneAt ?? now }), base)
  const lei = storyLei(good, first)
  if (lei > 0) {
    const key = `histoire:${story.id}`
    await base.transaction('rw', base.xpLog, async () => {
      const exists = (await base.xpLog.toArray()).some((e) => e.key === key)
      if (!exists) await base.xpLog.add({ at: now, amount: lei, reason: 'lei:histoire', key, day: dayKey(now) })
    })
  }
  return { lei, first }
}

/**
 * État des mots dans les révisions : `aucune` (pas de carte), `nouvelle` (carte jamais vue),
 * `prioritaire` (nouvelle, ajoutée depuis une histoire : elle passe en tête), `apprise` (déjà révisée).
 */
export type WordState = 'aucune' | 'nouvelle' | 'prioritaire' | 'apprise'
export async function wordStates(refs: string[], base: BarzaDB = db): Promise<Map<string, WordState>> {
  const cards = await base.cards.bulkGet(refs.map((r) => cardId(r, 'rec')))
  return new Map(refs.map((r, i) => {
    const c = cards[i]
    return [r, !c ? 'aucune' : !isNew(c) ? 'apprise' : c.picked ? 'prioritaire' : 'nouvelle'] as const
  }))
}

/**
 * Ajoute des mots aux révisions : carte RO→FR neuve, marquée `picked` (elle passe avant les autres
 * nouvelles). Un mot qui a déjà une carte jamais vue passe en tête aussi ; une carte déjà révisée
 * n'est pas touchée. Renvoie le nombre de mots ajoutés ou avancés.
 */
export async function addStoryWords(refs: string[], now = new Date(), base: BarzaDB = db): Promise<number> {
  return base.transaction('rw', base.cards, async () => {
    const have = await base.cards.bulkGet(refs.map((r) => cardId(r, 'rec')))
    const fresh = refs.filter((_, i) => !have[i]).map((r, i) => ({ ...newCard(r, 'rec', new Date(now.getTime() + i)), picked: true }))
    const bumped = have.filter((c): c is NonNullable<typeof c> => !!c && isNew(c) && !c.picked).map((c) => ({ ...c, picked: true }))
    if (fresh.length) await base.cards.bulkAdd(fresh)
    if (bumped.length) await base.cards.bulkPut(bumped)
    return fresh.length + bumped.length
  })
}

// ————— Mode « Répéter » (shadowing, v0.16.2) —————
const shadowOf = (p: StoryProgress): ShadowProgress => p.shadow ?? { pos: 0, said: [] }

/** Phrase atteinte (reprise) et, si `said`, phrase dite (enregistrée ou cochée « je l'ai dite »). */
export function saveShadow(id: string, pos: number, said?: string, base: BarzaDB = db) {
  return patch(id, (p) => {
    const sh = shadowOf(p)
    return { ...p, shadow: { ...sh, pos, said: said && !sh.said.includes(said) ? [...sh.said, said] : sh.said } }
  }, base)
}

/** Fin du mode Répéter : repère « répétée » (date de la première fin) et reprise remise au début. Ni XP ni lei. */
export function finishShadow(id: string, now = new Date(), base: BarzaDB = db) {
  return patch(id, (p) => {
    const sh = shadowOf(p)
    return { ...p, shadow: { ...sh, pos: 0, doneAt: sh.doneAt ?? now } }
  }, base)
}

/** Garde le dernier essai d'une phrase (remplace le précédent). */
export async function saveRecording(ref: string, audio: Blob, extra: { peaks?: number[]; ms?: number } = {}, now = new Date(), base: BarzaDB = db) {
  const prev = await base.recordings.get(ref)
  const rec: Recording = { id: ref, sentenceRef: ref, audio, at: now, ...extra, tries: (prev?.tries ?? 0) + 1 }
  await base.recordings.put(rec)
  return rec
}

export function storyRecordings(storyId: string, base: BarzaDB = db): Promise<Recording[]> {
  return base.recordings.where('sentenceRef').startsWith(`${storyId}#`).toArray()
}

/** Efface mes enregistrements d'une histoire (les phrases dites restent comptées). */
export function deleteStoryRecordings(storyId: string, base: BarzaDB = db) {
  return base.recordings.where('sentenceRef').startsWith(`${storyId}#`).delete()
}

export { addableRefs }
