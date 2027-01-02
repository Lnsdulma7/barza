// Histoires graduées (v0.16, phase 5) : format, découpage des mots touchables, contrôles et barème.
// Logique pure, testée dans tests/histoires.test.ts. Maquettes L1-L6 (lot 18).
import type { AllyId } from './journey'
import type { CefrLevel } from './content-types'
import { getUiLang, tx, type Localized } from './langs'
import { shuffle } from './quiz'
import { msg } from '../i18n/lazy'

export type StoryMood = 'content' | 'parle' | 'surpris' | 'pensif'

/**
 * Un bloc : paragraphe de récit (sans `who`) ou réplique. `who` = un allié, `leo`, ou un autre
 * personnage nommé par `name` (sans sprite). Les mots touchables sont entre [crochets].
 */
export interface StoryBlock { ro: string; fr: string; /** Chinois : même texte sans crochets, annoté en pinyin (`你[nǐ]好[hǎo]`). */ ruby?: string; who?: AllyId | 'leo' | string; mood?: StoryMood; name?: string; title?: Localized }
/** Mot touchable : traduction dans ce contexte, et l'élément de pack à ajouter aux révisions s'il y en a un. */
export interface StoryWord { fr: string; ref?: string; /** Japonais (furigana) ou chinois (pinyin) : le mot annoté. */ ruby?: string }
/** Question de compréhension : la première option est la bonne (mélangée à l'affichage). */
export interface StoryQuestion { q: string; fr: string; options: string[]; proof: string; /** Chinois : question et options annotées en pinyin. */ qRuby?: string; optionsRuby?: string[] }

export interface Story {
  id: string
  level: CefrLevel
  title: string
  /** Chinois : titre annoté en pinyin. */
  titleRuby?: string
  titleFr: string
  where: Localized
  ally: AllyId
  tags: string[]
  blocks: StoryBlock[]
  /** Clé = texte entre crochets, en minuscules. */
  words: Record<string, StoryWord>
  questions: StoryQuestion[]
  region?: { code: string; note: Localized }
  review?: { status: string; note?: string }
}

export interface StoriesFile { version: string; note?: string; stories: Story[] }

/** Progression d'une histoire, gardée dans le profil. */
export interface StoryProgress {
  /** Dernier bloc lu (reprise). */
  pos: number
  /** Clés des mots touchés, dans l'ordre. */
  touched: string[]
  /** Meilleur score aux questions (0-4) et date de la première fin. */
  best?: number
  doneAt?: Date
  /** Mode « Répéter » (shadowing, v0.16.2) : reprise, phrases dites, date de la première fin. */
  shadow?: ShadowProgress
}

export interface ShadowProgress { pos: number; said: string[]; doneAt?: Date }

export const STORY_QUESTIONS = 4
/** XP par bonne réponse (base, comme une question de grammaire ; pondérée par niveau et répétition). */
export const STORY_XP = 10
/** Lei à la première fin : 2 par bonne réponse. */
export const STORY_LEI_PER_GOOD = 2

const ALLIES: string[] = ['bunica', 'nanas', 'cumatra', 'andrei', 'nicu', 'lilia', 'peggy', 'olly', 'rosie', 'dev', 'morwenna', 'hamish', 'carmen', 'paco', 'lola', 'jordi', 'nerea', 'xoan', 'greta', 'emre', 'ingrid', 'milena', 'jochen', 'vroni', 'tommaso', 'elda', 'samira', 'gennaro', 'efisio', 'rosalia', 'timofei', 'zoia', 'arina', 'rinat', 'olga', 'aial', 'halina', 'linh', 'bogdan', 'hania', 'marek', 'staszek', 'oksana', 'taras', 'iryna', 'dmytro', 'sofiia', 'ibrahim', 'neema', 'juma', 'saidi', 'zawadi', 'ally', 'amina', 'eleni', 'stavros', 'yannis', 'despina', 'manolis', 'katerina', 'tanaka', 'kenji', 'yuki', 'ota', 'taka', 'mio', 'wang', 'li', 'lin', 'zhou', 'chen', 'mei', 'park', 'minjun', 'jiwon', 'kim', 'sungho', 'hyejin']

export const wordKey = (t: string) => t.toLowerCase()

/** Découpe un texte en segments, les mots touchables portant leur clé. Les traits d'union deviennent insécables. */
export function segments(ro: string): { t: string; key?: string }[] {
  const out: { t: string; key?: string }[] = []
  let last = 0
  for (const m of ro.matchAll(/\[([^\]]+)\]/g)) {
    const i = m.index ?? 0
    if (i > last) out.push({ t: nbHyphen(ro.slice(last, i)) })
    out.push({ t: nbHyphen(m[1]), key: wordKey(m[1]) })
    last = i + m[0].length
  }
  if (last < ro.length) out.push({ t: nbHyphen(ro.slice(last)) })
  return out
}

/** « i-a », « s-o » : le trait d'union ne coupe jamais la ligne (U+2011). */
export function nbHyphen(s: string): string {
  return s.replace(/(\p{L})-(\p{L})/gu, '$1‑$2')
}

/** Français : espace fine insécable devant ? ! : ; » et après « (pas de ponctuation seule en début de ligne). */
export function frNb(s: string): string {
  return s.replace(/ ([?!:;»])/g, '\u202f$1').replace(/« /g, '«\u202f')
}

/** Texte sans crochets, pour la synthèse vocale. */
export function plain(ro: string): string {
  return ro.replace(/\[([^\]]+)\]/g, '$1')
}

/** Phrases d'un bloc, pour l'écoute phrase par phrase. En japonais, 。！？ finissent la phrase, sauf juste avant 」 (citation). */
export function sentences(ro: string): string[] {
  const t = plain(ro)
  return (t.match(/(?:[^.!?…。！？]|[…。！？]+(?=」))+(?:[.!?…。！？]+[”»"」’]?[.!?…。！？]*|$)/gu) ?? [t]).map((s) => s.trim()).filter(Boolean)
}

/** Mots d'un texte : séparés par des espaces ; en chinois (pas d'espaces), les mots du segmenteur, sinon un mot pour 1,7 caractère. */
function wordsIn(text: string): number {
  if (!/\p{Script=Han}/u.test(text)) return text.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length
  const Seg = (Intl as { Segmenter?: new (l: string, o: { granularity: 'word' }) => { segment(t: string): Iterable<{ isWordLike?: boolean }> } }).Segmenter
  if (Seg) return [...new Seg('zh', { granularity: 'word' }).segment(text)].filter((x) => x.isWordLike).length
  return Math.round((text.match(/\p{Script=Han}/gu) ?? []).length / 1.7)
}

/** Nombre de mots. Le japonais s'écrit sans espaces : on y compte environ deux signes par mot ; le chinois est segmenté (voir wordsIn). */
export function wordCount(story: Story): number {
  return story.blocks.reduce((n, b) => {
    const t = plain(b.ro)
    return n + (/[\u3040-\u30ff]/.test(t) ? Math.round((t.match(/\p{L}/gu) ?? []).length / 2) : wordsIn(t))
  }, 0)
}

/** Questions dans l'ordre, options mélangées ; `answer` = index de la bonne option après mélange. */
export function prepareQuestions(story: Story, rng: () => number = Math.random): { q: string; fr: string; options: string[]; answer: number; proof: string }[] {
  return story.questions.map((q) => {
    const opts = shuffle(q.options.map((o, i) => ({ o, ok: i === 0 })), rng)
    return { q: q.q, fr: q.fr, options: opts.map((x) => x.o), answer: opts.findIndex((x) => x.ok), proof: q.proof }
  })
}

/**
 * Titres des parties (demande de Léo, 2026-12-11) : le titre du paragraphe (sinon « Récit ») pour une suite de paragraphes,
 * « Dialogue · Lilia et Léo » pour une suite de répliques. Renvoie le titre à poser avant chaque bloc qui ouvre une partie.
 */
export function sectionTitles(blocks: StoryBlock[], nameOf: (b: StoryBlock) => string): Map<number, string> {
  const out = new Map<number, string>()
  let i = 0
  while (i < blocks.length) {
    const talk = !!blocks[i].who
    let j = i
    const names: string[] = []
    while (j < blocks.length && !!blocks[j].who === talk) {
      const n = talk ? nameOf(blocks[j]) : ''
      if (talk && !names.includes(n)) names.push(n)
      j++
    }
    out.set(i, talk ? msg('divMoteur.dialogue', { noms: new Intl.ListFormat(getUiLang(), { type: 'conjunction' }).format(names) }) : tx(blocks[i].title) || msg('divMoteur.recit'))
    // Plusieurs paragraphes de suite : chacun garde son titre.
    if (!talk) for (let k = i + 1; k < j; k++) if (blocks[k].title) out.set(k, tx(blocks[k].title))
    i = j
  }
  return out
}

/** Id de l'exercice d'une question (journal des tentatives → XP). */
export const questionExercise = (storyId: string, i: number) => `hist:${storyId}#${i + 1}`

/** Mots touchés qu'on peut ajouter : ceux qui renvoient à un élément, sans doublon. */
export function addableRefs(story: Story, touched: string[]): string[] {
  const out: string[] = []
  for (const k of touched) {
    const r = story.words[k]?.ref
    if (r && !out.includes(r)) out.push(r)
  }
  return out
}

export function storyLei(good: number, firstTime: boolean): number {
  return firstTime ? good * STORY_LEI_PER_GOOD : 0
}

/** Contrôles bloquants : ids, personnages, crochets ↔ mots, renvois, questions, preuves, cédilles. */
export function checkStories(file: StoriesFile, items: Set<string>): string[] {
  const errs: string[] = []
  const ids = new Set<string>()
  for (const s of file.stories) {
    if (!/^hist\.[a-z0-9]+\.[a-z0-9-]+$/.test(s.id)) errs.push(`${s.id} : id invalide (hist.<niveau>.<slug>)`)
    if (ids.has(s.id)) errs.push(`${s.id} : id en double`)
    ids.add(s.id)
    if (!ALLIES.includes(s.ally)) errs.push(`${s.id} : allié inconnu ${s.ally}`)
    const marks = new Set<string>()
    for (const b of s.blocks) {
      if (b.who && b.who !== 'leo' && !ALLIES.includes(b.who) && !b.name) errs.push(`${s.id} : personnage ${b.who} sans nom`)
      if (!b.ro.trim() || !b.fr.trim()) errs.push(`${s.id} : bloc sans texte ou sans traduction`)
      if (!b.who && !tx(b.title).trim()) errs.push(`${s.id} : paragraphe sans titre « ${b.ro.slice(0, 30)}… »`)
      if (/\[[^\]]*\[|\][^[]*\]/.test(b.ro)) errs.push(`${s.id} : crochets mal fermés dans « ${b.ro} »`)
      for (const m of b.ro.matchAll(/\[([^\]]+)\]/g)) marks.add(wordKey(m[1]))
    }
    for (const k of marks) if (!s.words[k]) errs.push(`${s.id} : mot touchable sans traduction « ${k} »`)
    for (const [k, w] of Object.entries(s.words)) {
      if (!marks.has(k)) errs.push(`${s.id} : mot « ${k} » jamais entre crochets`)
      if (w.ref && !items.has(w.ref)) errs.push(`${s.id} : renvoi inconnu ${w.ref}`)
    }
    if (s.questions.length !== STORY_QUESTIONS) errs.push(`${s.id} : ${s.questions.length} questions au lieu de ${STORY_QUESTIONS}`)
    const text = s.blocks.map((b) => plain(b.ro)).join(' ')
    for (const q of s.questions) {
      if (q.options.length !== 4) errs.push(`${s.id} : « ${q.q} » n'a pas 4 options`)
      if (new Set(q.options).size !== q.options.length) errs.push(`${s.id} : options en double dans « ${q.q} »`)
      if (!text.includes(q.proof)) errs.push(`${s.id} : preuve absente du texte « ${q.proof} »`)
    }
    if (/[şţŞŢ]/u.test(JSON.stringify(s))) errs.push(`${s.id} : cédille (ş ţ) au lieu de la virgule`)
  }
  return errs
}

// ————— Shadowing, mode « Répéter » (v0.16.2, lot 19 : L7-L11) —————
// Choix de Léo (2026-12-11) : mode dédié après la lecture, dernier essai gardé par phrase, hors sauvegarde,
// pas d'XP ni de lei (rien n'est noté), juste un repère « répétée ».

/** Une phrase à répéter : son bloc, son texte (sans crochets) et qui la dit. */
export interface ShadowLine { ref: string; block: number; ro: string; fr?: string; who?: StoryBlock['who']; name?: string }

/** Identifiant stable d'une phrase (clé de l'enregistrement) : histoire, bloc, rang de la phrase. */
export const shadowRef = (storyId: string, block: number, i: number) => `${storyId}#b${block}.${i + 1}`

/** Toutes les phrases de l'histoire, dans l'ordre. Le français n'est donné que si le bloc tient en une phrase. */
export function shadowLines(story: Story): ShadowLine[] {
  return story.blocks.flatMap((b, block) => {
    const ss = sentences(b.ro)
    return ss.map((ro, i) => ({ ref: shadowRef(story.id, block, i), block, ro, fr: ss.length === 1 ? b.fr : undefined, who: b.who, name: b.name }))
  })
}

/** Durée maximale d'un essai (arrêt automatique). */
export const SHADOW_MAX_MS = 15000

/** Réduit une suite de niveaux (0-1) à `n` barres : maximum par tranche, normalisé sur le plus fort. */
export function peaks(levels: number[], n: number): number[] {
  if (!levels.length) return Array(n).fill(0)
  const out: number[] = []
  for (let i = 0; i < n; i++) {
    const a = Math.floor((i * levels.length) / n)
    const b = Math.max(a + 1, Math.floor(((i + 1) * levels.length) / n))
    out.push(Math.max(...levels.slice(a, b)))
  }
  const top = Math.max(...out)
  return top > 0 ? out.map((v) => Math.round((v / top) * 100) / 100) : out
}

/**
 * Silhouette décorative du modèle (la synthèse vocale ne donne pas son signal) : une bosse par syllabe
 * approximative (groupe de voyelles), un creux entre les mots, un silence aux virgules.
 */
export function modelBars(ro: string, n: number): number[] {
  const units: number[] = []
  for (const w of ro.split(/\s+/).filter(Boolean)) {
    const syl = Math.max(1, (w.toLowerCase().match(/[aeiouăâîy]+|[\u3040-\u30ff\u3400-\u9fff]/gu) ?? []).length)
    for (let k = 0; k < syl; k++) units.push(k === 0 ? 0.95 : 0.7)
    units.push(/[,;:]$/.test(w) ? 0.05 : 0.3)
  }
  return peaks(units, n)
}

/** Bilan du mode Répéter : phrases dites sur le total. */
export function shadowCount(lines: ShadowLine[], said: string[]): { said: number; total: number } {
  const set = new Set(said)
  return { said: lines.filter((l) => set.has(l.ref)).length, total: lines.length }
}

