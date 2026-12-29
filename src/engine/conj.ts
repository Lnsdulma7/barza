// Moteur des conjugaisons (C0-C5, boss B1). Logique pure, testée dans tests/conj.test.ts.
// Les formes viennent toutes des packs (l'app ne conjugue jamais à la volée).
import type { ExerciseItem, Pack, VerbItem } from './content-types'
import { hitBoss, startFight, type BossFight, type BossHit } from './boss-fight'
import { tx } from './langs'
import { gradeText, normalize, shuffle, type Rng, type Verdict } from './quiz'
import { isMastered, isSkillDue, skillId, Rating, type Skill } from './skills'
import type { Grade } from 'ts-fsrs'
import { lazyFields, lazyList, msg } from '../i18n/lazy'

export type TenseId = 'prezent' | 'perfectCompus' | 'imperfect' | 'viitor' | 'conjunctiv' | 'imperativ' | 'conditional'
  | 'plusCaPerfect' | 'conditionalPerfect' | 'conjunctivPerfect' | 'viitorAnterior' | 'prezumtiv'

export interface Tense {
  id: TenseId
  label: string
  /** Libellé court (onglets de la fiche verbe). */
  short: string
  /** Libellé dans une consigne : « Conjugue au … ». */
  au: string
  /** Tag des exercices « choix du temps ». */
  tag: string
}

/** Un temps dont le libellé, le libellé court et la forme de consigne sont lus dans le catalogue à chaque accès. */
const tense = (base: Pick<Tense, 'id' | 'tag'>): Tense => {
  const k = `grammaireMoteur.tenses.${base.id}`
  return lazyFields(base, { label: () => msg(`${k}.label`), short: () => msg(`${k}.short`), au: () => msg(`${k}.au`) }) as Tense
}

export const TENSES: Tense[] = [
  tense({ id: 'prezent', tag: 'gram:temps-present' }),
  tense({ id: 'perfectCompus', tag: 'gram:temps-passe-compose' }),
  tense({ id: 'imperfect', tag: 'gram:temps-imparfait' }),
  tense({ id: 'viitor', tag: 'gram:temps-futur' }),
  tense({ id: 'conjunctiv', tag: 'gram:temps-subjonctif' }),
  tense({ id: 'imperativ', tag: 'gram:temps-imperatif' }),
  tense({ id: 'conditional', tag: 'gram:temps-conditionnel' }),
  // Temps avancés (B2 / C1), seulement pour les verbes très fréquents du pack : les autres n'ont pas ces formes (hasTense).
  tense({ id: 'plusCaPerfect', tag: 'gram:temps-plus-que-parfait' }),
  tense({ id: 'conditionalPerfect', tag: 'gram:temps-conditionnel-passe' }),
  tense({ id: 'conjunctivPerfect', tag: 'gram:temps-subjonctif-passe' }),
  tense({ id: 'viitorAnterior', tag: 'gram:temps-futur-anterieur' }),
  tense({ id: 'prezumtiv', tag: 'gram:temps-presomptif' }),
]
export const TENSE_BY_ID = Object.fromEntries(TENSES.map((t) => [t.id, t])) as Record<TenseId, Tense>

export const PERSONS = ['eu', 'tu', 'el / ea', 'noi', 'voi', 'ei / ele'] as const
export const IMPERATIVE_PERSONS = lazyList(['grammaireMoteur.impPersons.tu', 'grammaireMoteur.impPersons.voi', 'grammaireMoteur.impPersons.tuNeg', 'grammaireMoteur.impPersons.voiNeg'])

/** Une case d'un tableau : personne, forme affichée, réponses acceptées. */
export interface Slot {
  person: string
  expected: string
  accepted: string[]
}

export const BOSS_TENSES: TenseId[] = ['prezent', 'perfectCompus']
export const BOSS_SIZE = 20
export const BOSS_UNLOCK = 0.8
export const SPRINT_SECONDS = 60
export const ROULETTE_RELAUNCHES = 2

// ————— Contenu —————

export function verbsOf(packs: Pack[]): VerbItem[] {
  return packs.flatMap((p) => p.items).filter((it): it is VerbItem => it.type === 'verb' && !it.deprecated)
}

export function choiceExercisesOf(packs: Pack[]): ExerciseItem[] {
  return packs.flatMap((p) => p.items).filter(
    (it): it is ExerciseItem => it.type === 'exercise' && it.kind === 'choice' && !it.deprecated && it.id.startsWith('ex.conj.'),
  )
}

function list(v: VerbItem, key: string): string[] | undefined {
  const f = v.forms[key]
  return Array.isArray(f) ? f : undefined
}

export function hasTense(v: VerbItem, t: TenseId): boolean {
  return t === 'imperativ' ? !!list(v, 'imperativ') : !!list(v, t)
}

export function tensesOf(v: VerbItem): TenseId[] {
  return TENSES.map((t) => t.id).filter((t) => hasTense(v, t))
}

function alts(v: VerbItem, key: string, i: number): string[] {
  const a = list(v, `alt.${key}`)?.[i]
  return a ? a.split('|').filter(Boolean) : []
}

const IMPERATIF_IRREGULIER = 'impératif irrégulier : '
/** Alternance d'un verbe pour l'affichage. Les paquets écrivent deux remarques en français : elles passent par le catalogue. */
export function alternanceTexte(a: string): string {
  if (a.startsWith(IMPERATIF_IRREGULIER)) return msg('conj.verbe.imperatifIrregulier', { forme: a.slice(IMPERATIF_IRREGULIER.length) })
  if (a.startsWith('radical mănânc-')) return msg('conj.verbe.radicalManca')
  return a
}

/** Les cases d'un tableau (6 personnes, ou 4 pour l'impératif : tu, voi, puis négatifs). */
export function slots(v: VerbItem, t: TenseId): Slot[] {
  if (t === 'imperativ') {
    const aff = list(v, 'imperativ') ?? []
    const neg = list(v, 'imperativNeg') ?? []
    return [...aff, ...neg].map((f, i) => ({ person: IMPERATIVE_PERSONS[i], expected: f, accepted: [f] }))
  }
  const main = list(v, t) ?? []
  return main.map((f, i) => {
    const accepted = [f, ...alts(v, t, i)]
    // Futur : les trois formes (voi merge, o să merg, am să merg) sont justes.
    if (t === 'viitor') accepted.push(...[list(v, 'viitorO')?.[i], list(v, 'viitorAm')?.[i]].filter((x): x is string => !!x))
    return { person: PERSONS[i], expected: f, accepted }
  })
}

// ————— Correction —————

const PRONOUNS = ['eu', 'tu', 'el', 'ea', 'noi', 'voi', 'ei', 'ele', 'dumneavoastră']

/** Corrige une forme tapée. Un pronom sujet tapé en tête (« eu merg ») est toléré. */
export function gradeForm(input: string, accepted: string[]): Verdict {
  const first = gradeText(input, accepted)
  if (first !== 'faux') return first
  const words = normalize(input).split(' ')
  if (words.length > 1 && PRONOUNS.includes(words[0])) return gradeText(words.slice(1).join(' '), accepted)
  return 'faux'
}

/** Note FSRS d'un tableau : tout juste → Bien ; seulement des diacritiques → Difficile ; une faute → À revoir. */
export function tableRating(verdicts: Verdict[]): Grade {
  if (verdicts.some((v) => v === 'faux')) return Rating.Again
  if (verdicts.some((v) => v === 'presque')) return Rating.Hard
  return Rating.Good
}

// ————— Suivi (table `skills`) —————

export function conjSkillId(verbId: string, t: TenseId): string {
  return skillId('conj', verbId, t)
}

export interface Pair { verbId: string; tense: TenseId }

/** Couples verbe + temps à revoir aujourd'hui, les plus en retard d'abord. */
export function duePairs(skills: Skill[], now: Date): Pair[] {
  return skills
    .filter((s) => s.kind === 'conj' && s.tense && isSkillDue(s, now))
    .sort((a, b) => a.due.getTime() - b.due.getTime())
    .map((s) => ({ verbId: s.ref, tense: s.tense as TenseId }))
}

/** Nombre de temps maîtrisés d'un verbe (carrés de C1). */
export function masteredTenses(v: VerbItem, skills: Map<string, Skill>): number {
  return tensesOf(v).filter((t) => isMastered(skills.get(conjSkillId(v.id, t)))).length
}

/** Avancement vers le boss : part des couples (irrégulier × présent/passé composé) réussis au dernier essai. */
export function bossProgress(verbs: VerbItem[], skills: Map<string, Skill>): number {
  const pairs = verbs.filter((v) => v.boss).flatMap((v) => BOSS_TENSES.filter((t) => hasTense(v, t)).map((t) => conjSkillId(v.id, t)))
  if (!pairs.length) return 0
  return pairs.filter((id) => (skills.get(id)?.lastRating ?? 0) >= Rating.Hard).length / pairs.length
}

// ————— Sélection et sessions —————

export type VerbSelection = 'a-revoir' | 'frequents' | 'irreguliers' | 'ez-esc' | 'choisis'

const SELECTION_KEYS: [VerbSelection, string][] = [['a-revoir', 'aRevoir'], ['frequents', 'frequents'], ['irreguliers', 'irreguliers'], ['ez-esc', 'ezEsc'], ['choisis', 'choisir']]
export const VERB_SELECTIONS: { id: VerbSelection; label: string }[] = SELECTION_KEYS.map(([id, k]) => lazyFields({ id }, { label: () => msg(`grammaireMoteur.selections.${k}`) }))

export function filterVerbs(verbs: VerbItem[], sel: Exclude<VerbSelection, 'a-revoir'>, chosen: string[] = []): VerbItem[] {
  if (sel === 'irreguliers') return verbs.filter((v) => v.boss)
  if (sel === 'ez-esc') return verbs.filter((v) => v.tags.some((t) => /^gram:sous-groupe-(ez|esc|asc)$/.test(t)))
  if (sel === 'choisis') return verbs.filter((v) => chosen.includes(v.id))
  return verbs
}

/**
 * Tableaux d'une séance : « À revoir » prend les couples dus ; sinon, couples des verbes et temps choisis,
 * jamais travaillés ou non maîtrisés d'abord, puis le reste, au hasard dans chaque groupe.
 */
export function pickTables(opts: {
  verbs: VerbItem[]
  tenses: TenseId[]
  count: number
  skills: Map<string, Skill>
  now: Date
  rng: Rng
  due?: Pair[]
}): Pair[] {
  if (opts.due) return opts.due.slice(0, opts.count)
  const pairs = opts.verbs.flatMap((v) => opts.tenses.filter((t) => hasTense(v, t)).map((t) => ({ verbId: v.id, tense: t })))
  const fresh: Pair[] = []
  const rest: Pair[] = []
  for (const p of pairs) (isMastered(opts.skills.get(conjSkillId(p.verbId, p.tense))) ? rest : fresh).push(p)
  return [...shuffle(fresh, opts.rng), ...shuffle(rest, opts.rng)].slice(0, opts.count)
}

/** Une question à une seule forme (sprint, roulette, boss). */
export interface FormPrompt {
  verbId: string
  inf: string
  fr: string
  tense: TenseId
  person: string
  /** Forme attendue, affichée dans la correction. */
  expected: string
  accepted: string[]
}

export function formPrompt(v: VerbItem, t: TenseId, slotIndex: number): FormPrompt {
  const s = slots(v, t)[slotIndex]
  return { verbId: v.id, inf: v.inf, fr: v.fr, tense: t, person: s.person, expected: s.expected, accepted: s.accepted }
}

/** Tire une question au hasard parmi les verbes et temps donnés. */
export function randomPrompt(verbs: VerbItem[], tenses: TenseId[], rng: Rng, avoid?: FormPrompt): FormPrompt {
  for (let i = 0; i < 20; i++) {
    const v = verbs[Math.floor(rng() * verbs.length)]
    const ts = tenses.filter((t) => hasTense(v, t))
    if (!ts.length) continue
    const t = ts[Math.floor(rng() * ts.length)]
    const n = slots(v, t).length
    const p = formPrompt(v, t, Math.floor(rng() * n))
    if (!avoid || p.verbId !== avoid.verbId || p.tense !== avoid.tense || p.person !== avoid.person) return p
  }
  const v = verbs.find((x) => tenses.some((t) => hasTense(x, t)))!
  return formPrompt(v, tenses.find((t) => hasTense(v, t))!, 0)
}

/** Les questions du boss : 20 formes des irréguliers, au présent et au passé composé, sans doublon. */
export function bossPrompts(verbs: VerbItem[], rng: Rng, opts: { tenses?: TenseId[]; keep?: (v: VerbItem) => boolean } = {}): FormPrompt[] {
  const tenses = opts.tenses ?? BOSS_TENSES
  const pool = opts.keep ? verbs.filter(opts.keep) : verbs.filter((v) => v.boss)
  const all = pool.flatMap((v) => tenses.filter((t) => hasTense(v, t)).flatMap((t) => slots(v, t).map((_, i) => formPrompt(v, t, i))))
  return shuffle(all, rng).slice(0, BOSS_SIZE)
}

/** Le boss de conjugaison suit la règle commune des écus et des vies (boss-fight.ts). */
export type BossState = BossFight

export function startBoss(): BossState {
  return startFight()
}

/**
 * Une réponse au boss : juste brise un écu, « presque juste » le fait vibrer (puis, écus tombés, juste et presque
 * retirent une vie). Une erreur coûte un cœur, sauf si un objet la protège (`saved`).
 */
export function answerBoss(s: BossState, verdict: Verdict, opts: { saved?: boolean; heartsLeft?: number } = {}): { fight: BossState; hit: BossHit } {
  return hitBoss(s, verdict, opts)
}

// ————— Choix du temps en contexte —————

export interface ChoiceQuestion {
  id: string
  verbId?: string
  tense?: TenseId
  before: string
  after: string
  fr: string
  options: string[]
  answerIndex: number
  accepted: string[]
  explain?: string
}

export function tenseOfExercise(ex: ExerciseItem): TenseId | undefined {
  return TENSES.find((t) => ex.tags.includes(t.tag))?.id
}

/** Phrase à trou → question à choix. La 1re réponse acceptée est celle qu'on affiche. Majuscule si le trou ouvre la phrase. */
export function choiceQuestion(ex: ExerciseItem, rng: Rng): ChoiceQuestion {
  const [before, after = ''] = ex.prompt.split('{{1}}')
  const accepted = ex.accept['1'] ?? []
  const opts = ex.options?.length ? ex.options : accepted
  const cap = (s: string) => (before.trim() === '' ? s.charAt(0).toUpperCase() + s.slice(1) : s)
  const mixed = shuffle(opts, rng)
  return {
    id: ex.id,
    verbId: ex.see?.find((s) => s.startsWith('verb.')),
    tense: tenseOfExercise(ex),
    before, after, fr: ex.fr,
    options: mixed.map(cap),
    answerIndex: mixed.indexOf(accepted[0]),
    accepted,
    explain: ex.explain ? tx(ex.explain) : undefined,
  }
}

export function pickChoices(exs: ExerciseItem[], tenses: TenseId[], count: number, rng: Rng): ExerciseItem[] {
  return shuffle(exs.filter((e) => { const t = tenseOfExercise(e); return !!t && tenses.includes(t) }), rng).slice(0, count)
}

// ————— Divers —————

/** Verbe du jour : le même toute la journée, change chaque jour. */
export function verbOfDay(verbs: VerbItem[], now: Date): VerbItem | undefined {
  if (!verbs.length) return undefined
  const day = Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000)
  return verbs[((day * 7) % verbs.length + verbs.length) % verbs.length]
}

/** Recherche dans la liste des verbes (roumain avec ou sans diacritiques, ou français). */
export function searchVerbs(verbs: VerbItem[], q: string): VerbItem[] {
  const n = normalize(q).normalize('NFD').replace(/\p{M}/gu, '')
  if (!n) return verbs
  const plain = (s: string) => normalize(s).normalize('NFD').replace(/\p{M}/gu, '')
  const ro = verbs.filter((v) => plain(v.inf).includes(n))
  return [...ro, ...verbs.filter((v) => !ro.includes(v) && plain(v.fr).includes(n))]
}

export function groupLabel(v: VerbItem): string {
  const sub = v.tags.find((t) => t.startsWith('gram:sous-groupe-'))?.slice(17)
  const g = `-${v.group}`
  return v.boss ? msg('grammaireMoteur.irregAbbr') : sub ? `${g} · -${sub === 'asc' ? 'ăsc' : sub}` : g
}

/** Identifiant d'exercice dans les tentatives : `conj-<mode>:<temps>` (journal d'erreurs M3). */
export function attemptKind(mode: string, t: TenseId): string {
  return `conj-${mode}:${t}`
}
