// Histoires graduées (v0.16) côté base locale : progression (profil), réponses aux questions (attempts → XP),
// lei de première lecture (xpLog), et ajout des mots touchés aux révisions (cartes « picked »).
import { glossData } from '../engine/gloss'
import { BOOT_TARGET_LANG, type LangCode } from '../engine/langs'
import { addableRefs, plain, questionExercise, sentences, storyLei, type ShadowProgress, type StoriesFile, type Story, type StoryProgress } from '../engine/histoires'
import { cardId, isNew, newCard } from '../engine/srs'
import { annoter, annoterTout, rubyParts } from '../engine/ruby-lookup'
import { dayKey } from '../engine/xp'
import { db, DEFAULT_PROFILE, type BarzaDB, type Recording } from './db'

/** Texte appris d'un bloc : sous `text` (format neutre) ou `ro` (roumain), lu comme `ro` ; traductions dans la langue d'interface. */
function storiesOf(files: unknown[]): Story[] {
  return (glossData(files) as { stories: { blocks: Record<string, unknown>[] }[] }[]).flatMap((f) =>
    f.stories.map((s) => ({ ...s, blocks: s.blocks.map((b) => ({ ...b, ro: (b.ro ?? b.text) as string })) })),
  ) as unknown as Story[]
}

// Les histoires pèsent près de 1 Mo pour toutes les langues : on ne charge que celles du monde actif (import à la demande).
const FILES: Partial<Record<LangCode, () => Promise<unknown[]>>> = {
  ro: () => Promise.all([import('../../content/histoires/histoires-b1-1.json')]),
  en: () => Promise.all([1, 2].map((n) => import(`../../content/histoires/histoires-en-${n}.json`))),
  es: () => Promise.all([1, 2, 3, 4].map((n) => import(`../../content/histoires/histoires-es-${n}.json`))),
  de: () => Promise.all([1, 2, 3, 4].map((n) => import(`../../content/histoires/histoires-de-${n}.json`))),
  it: () => Promise.all([1, 2, 3, 4].map((n) => import(`../../content/histoires/histoires-it-${n}.json`))),
  ru: () => Promise.all([1, 2, 3, 4].map((n) => import(`../../content/histoires/histoires-ru-${n}.json`))),
  pl: () => Promise.all([1, 2, 3, 4].map((n) => import(`../../content/histoires/histoires-pl-${n}.json`))),
  uk: () => Promise.all([1, 2, 3, 4].map((n) => import(`../../content/histoires/histoires-uk-${n}.json`))),
  el: () => Promise.all([1, 2, 3, 4].map((n) => import(`../../content/histoires/histoires-el-${n}.json`))),
  zh: () => Promise.all([1, 2, 3, 4].map((n) => import(`../../content/histoires/histoires-zh-${n}.json`))),
  sw: () => Promise.all([1, 2, 3, 4].map((n) => import(`../../content/histoires/histoires-sw-${n}.json`))),
  ja: () => Promise.all([1, 2, 3, 4].map((n) => import(`../../content/histoires/histoires-ja-${n}.json`))),
  ko: () => Promise.all([1, 2, 3, 4].map((n) => import(`../../content/histoires/histoires-ko-${n}.json`))),
}
export async function storiesOfLang(lang: LangCode): Promise<Story[]> {
  const load = FILES[lang]
  if (!load) return []
  const files = (await load()).map((m) => (m as { default: unknown }).default)
  const stories = storiesOf(files)
  if (lang === 'ja' || lang === 'zh') annoterHistoires(files, stories)
  return stories
}

/** Furigana des histoires : blocs, titres et questions, puis les extraits qu'on affiche seuls (phrases du mode Répéter, preuves). */
function annoterHistoires(files: unknown[], stories: Story[]) {
  annoterTout(files)
  for (const s of stories) {
    for (const b of s.blocks) {
      const texte = plain(b.ro)
      const phrases = sentences(b.ro)
      if (phrases.join('') === texte) rubyParts(texte, phrases).forEach(annoter)
      for (const { proof } of s.questions) {
        const i = texte.indexOf(proof)
        if (i >= 0) annoter(rubyParts(texte, [texte.slice(0, i), proof])[1])
      }
    }
  }
}

/** Histoires du monde actif, dans l'ordre de lecture conseillé. Remplies par `storiesReady` : l'attendre avant de les lire. */
export const STORIES: Story[] = []
export const storiesReady: Promise<void> = storiesOfLang(BOOT_TARGET_LANG).then((list) => { STORIES.push(...list) })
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
