// Quiz (R5, S1, S2) : génération des questions, correction et déroulé de session.
// Logique pure, sans base de données, testée dans tests/quiz.test.ts.
// Décisions (2026-12-09) : types et thèmes mélangés ; thèmes tirés des tags `theme:*` des packs ;
// réponse juste sauf les diacritiques = « presque juste » (acceptée, sans bonus de combo,
// l'élément revient plus loin dans la session) ; une erreur ne retire jamais d'XP.
import { getTargetLang, getUiLang } from './langs'
import type { CardItem } from './packs'
import { revealsAnswer } from './leak'
import { isNew, type StoredCard } from './srs'
import { t, type MessageKey } from '../i18n'

export type QuizKind = 'qcm-rec' | 'qcm-prod' | 'taper' | 'trous' | 'ordre'

export const QUIZ_KINDS: { id: QuizKind; labelKey: MessageKey }[] = [
  { id: 'qcm-rec', labelKey: 'quizTypes.qcmRec' },
  { id: 'qcm-prod', labelKey: 'quizTypes.qcmProd' },
  { id: 'taper', labelKey: 'quizTypes.taper' },
  { id: 'trous', labelKey: 'quizTypes.trous' },
  { id: 'ordre', labelKey: 'quizTypes.ordre' },
]

export const QUIZ_LENGTHS = [10, 20, 30] as const

/** Thème spécial : les éléments dont une carte est un point faible. */
export const WEAK_THEME = 'points-faibles'

export type Verdict = 'juste' | 'presque' | 'faux'

export interface Question {
  /** Identifiant unique dans la session (un même élément peut revenir). */
  key: string
  kind: QuizKind
  itemId: string
  /** Consigne affichée au-dessus de l'énoncé. */
  instruction: string
  /** Énoncé (mot, expression ou phrase). */
  prompt: string
  promptLang: 'ro' | 'fr'
  /** QCM : les 4 propositions, et l'indice de la bonne. */
  choices?: string[]
  answerIndex?: number
  /** Réponse attendue, telle qu'affichée à la correction. */
  answer: string
  /** Réponses acceptées (texte libre). */
  accepted?: string[]
  /** Phrase à trous : texte avant / après le trou, et la forme de base en indice. */
  cloze?: { before: string; after: string; hint: string; translation: string }
  /** Mots dans l'ordre : les tuiles mélangées (mots en trop compris). */
  tiles?: string[]
  /** Mots dans l'ordre : nombre de tuiles en trop, à ne pas utiliser (difficulté croissante). */
  extra?: number
  /** Texte roumain à faire écouter (énoncé ou correction). */
  speak: string
}

// ————— Hasard reproductible (tests) —————

export type Rng = () => number

/** Générateur pseudo-aléatoire à graine (mulberry32). */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Mélange de Fisher-Yates : toutes les permutations sont équiprobables. Seul mélange de l'app (QCM, tuiles, sélection). */
export function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ————— Normalisation et correction —————

/** Cédilles (ş ţ) → virgules (ș ț) : un clavier à cédille n'est pas une faute de l'apprenant. */
export function fixCedillas(s: string): string {
  return s.replace(/ş/g, 'ș').replace(/Ş/g, 'Ș').replace(/ţ/g, 'ț').replace(/Ţ/g, 'Ț')
}

/** Forme de comparaison : minuscules, sans ponctuation ni espaces superflus, apostrophes unifiées. */
export function normalize(s: string): string {
  return fixCedillas(s.normalize('NFC'))
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/…|\.\.\./g, ' ')
    .replace(/[.,!?;:«»"“”„()[\]—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Même chose, sans aucun diacritique (ă â î ș ț → a a i s t). */
export function stripDiacritics(s: string): string {
  return normalize(s).normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC')
}

/** Réponses acceptées pour un élément roumain : « a merge » accepte aussi « merge ». */
export function acceptedForms(ro: string): string[] {
  const n = normalize(ro)
  const out = [n]
  if (n.startsWith('a ')) out.push(n.slice(2))
  return out
}

/** Correction d'une réponse tapée. */
export function gradeText(input: string, accepted: string[]): Verdict {
  const n = normalize(input)
  if (!n) return 'faux'
  const acc = accepted.map(normalize)
  if (acc.includes(n)) return 'juste'
  const bare = stripDiacritics(input)
  if (acc.some((a) => stripDiacritics(a) === bare)) return 'presque'
  return 'faux'
}

/** Correction d'une question, quel que soit son type. `answer` = indice (QCM) ou texte. */
export function grade(q: Question, answer: number | string): Verdict {
  if (q.choices) return answer === q.answerIndex ? 'juste' : 'faux'
  return gradeText(String(answer), q.accepted ?? [q.answer])
}

// ————— Construction des questions —————

/** Mots d'une phrase pour « mots dans l'ordre » : ponctuation finale retirée, le reste collé aux mots. */
export function sentenceTiles(ro: string): string[] {
  return ro.replace(/[.!?…]+$/u, '').trim().split(/\s+/)
}

/** Exemple utilisable pour « mots dans l'ordre » : 3 à 9 mots, pas de dialogue. */
function orderExample(item: CardItem) {
  return item.examples.find((e) => !e.text.includes('—') && sentenceTiles(e.text).length >= 3 && sentenceTiles(e.text).length <= 9)
}

/** Formes cherchées dans un exemple pour la phrase à trous (mot de base et formes fléchies). */
function clozeCandidates(item: CardItem): string[] {
  if (item.type !== 'vocab') return []
  const base = item.text.replace(/^a\s+/, '')
  const forms = Object.values(item.forms ?? {})
  // Pour les réfléchis (« mă satur »), on cherche le verbe sans le pronom.
  const words = [base, ...forms].flatMap((f) => [f, f.split(/\s+/).at(-1) ?? f])
  return [...new Set(words)].filter((w) => w.length >= 2)
}

/** Trouve un trou possible : la 1re occurrence (mot entier) d'une forme de l'élément dans un exemple. */
export function findCloze(item: CardItem): Question['cloze'] & { word: string } | undefined {
  const cands = clozeCandidates(item)
  for (const ex of item.examples) {
    const re = /[\p{L}'-]+/gu
    for (const m of ex.text.matchAll(re)) {
      const tok = m[0]
      // Une traduction qui cite déjà le mot (« la plăcintă ») trahirait la réponse : on passe à l'exemple suivant.
      if (cands.some((c) => normalize(c) === normalize(tok)) && !revealsAnswer(ex.fr, tok) && !revealsAnswer(ex.fr, item.text)) {
        const i = m.index ?? 0
        return {
          word: tok,
          before: ex.text.slice(0, i),
          after: ex.text.slice(i + tok.length),
          hint: item.text,
          translation: ex.fr,
        }
      }
    }
  }
  return undefined
}

/** Les types possibles pour un élément (certains exigent un exemple adapté). */
export function kindsFor(item: CardItem, pool: CardItem[]): QuizKind[] {
  const out: QuizKind[] = []
  const sameType = pool.filter((p) => p.type === item.type && p.id !== item.id)
  if (sameType.length >= 3) out.push('qcm-rec', 'qcm-prod')
  out.push('taper')
  if (findCloze(item)) out.push('trous')
  if (orderExample(item)) out.push('ordre')
  return out
}

/**
 * Trois distracteurs : même type d'élément, de préférence même nature (nom, verbe…) et même thème,
 * sans doublon de texte avec la bonne réponse.
 */
export function pickDistractors(item: CardItem, pool: CardItem[], field: 'text' | 'fr', rng: Rng): string[] {
  const theme = item.tags.find((t) => t.startsWith('theme:'))
  const pos = item.type === 'vocab' ? item.pos : undefined
  const score = (c: CardItem) =>
    (c.type === 'vocab' && c.pos === pos ? 2 : 0) + (theme && c.tags.includes(theme) ? 1 : 0)
  const seen = new Set([normalize(item[field])])
  const ranked = shuffle(pool.filter((c) => c.id !== item.id && c.type === item.type), rng)
    .sort((a, b) => score(b) - score(a))
  const out: string[] = []
  for (const c of ranked) {
    const v = c[field]
    if (seen.has(normalize(v))) continue
    seen.add(normalize(v))
    out.push(v)
    if (out.length === 3) break
  }
  return out
}

/** Mots en trop pour « mots dans l'ordre » : d'abord une autre forme du mot, puis des mots d'autres phrases. */
export function extraWords(item: CardItem, words: string[], pool: CardItem[], count: number, rng: Rng): string[] {
  if (count <= 0) return []
  const taken = new Set(words.map((w) => normalize(w)))
  const ok = (w: string) => /^[\p{L}-]{2,}$/u.test(w) && !taken.has(normalize(w))
  const own = item.type === 'vocab' ? Object.values(item.forms ?? {}).filter((f) => !f.includes(' ')) : []
  const others = pool
    .filter((it) => it.id !== item.id)
    .flatMap((it) => it.examples.flatMap((e) => sentenceTiles(e.text)))
    .map((w) => w.toLocaleLowerCase(getTargetLang()))
  const out: string[] = []
  for (const w of [...shuffle(own, rng), ...shuffle([...new Set(others)], rng)]) {
    if (out.length >= count) break
    if (ok(w) && !out.some((o) => normalize(o) === normalize(w))) out.push(w)
  }
  return out
}

/** Mots en trop selon le rang de la question « ordre » dans le quiz : 0, puis 1, puis 2. */
export function orderExtras(rank: number): number {
  return Math.min(rank, 2)
}

export function buildQuestion(item: CardItem, kind: QuizKind, pool: CardItem[], rng: Rng, key: string, opts: { extra?: number } = {}): Question {
  const base = { key, kind, itemId: item.id }
  switch (kind) {
    case 'qcm-rec':
    case 'qcm-prod': {
      const toFr = kind === 'qcm-rec'
      const field = toFr ? 'fr' : 'text'
      const choices = shuffle([item[field], ...pickDistractors(item, pool, field, rng)], rng)
      return {
        ...base,
        instruction: toFr ? (item.type === 'phrase' ? t('quizTypes.consigneExpression') : t('quizTypes.consigneMot')) : t('quizTypes.consigneRoumain'),
        prompt: toFr ? item.text : item.fr,
        promptLang: toFr ? 'ro' : 'fr',
        choices,
        answerIndex: choices.indexOf(item[field]),
        answer: item[field],
        speak: item.text,
      }
    }
    case 'taper':
      return {
        ...base,
        instruction: t('quizTypes.consigneTaper'),
        prompt: item.fr,
        promptLang: 'fr',
        answer: item.text,
        accepted: [item.text, ...(item.alt ?? []).map((a) => a.text)].flatMap(acceptedForms),
        speak: item.text,
      }
    case 'trous': {
      const c = findCloze(item)
      if (!c) throw new Error(`Pas de phrase à trous pour ${item.id}`)
      const { word, ...cloze } = c
      return {
        ...base,
        instruction: t('quizTypes.consigneTrous'),
        prompt: `${c.before}…${c.after}`,
        promptLang: 'ro',
        cloze,
        answer: word,
        accepted: [word],
        speak: `${c.before}${word}${c.after}`,
      }
    }
    case 'ordre': {
      const ex = orderExample(item)
      if (!ex) throw new Error(`Pas de phrase à remettre dans l'ordre pour ${item.id}`)
      const words = sentenceTiles(ex.text)
      let tiles = shuffle(words, rng)
      // Jamais déjà dans le bon ordre.
      for (let i = 0; i < 5 && tiles.join(' ') === words.join(' '); i++) tiles = shuffle(words, rng)
      if (tiles.join(' ') === words.join(' ')) tiles = [...words.slice(1), words[0]]
      const extras = extraWords(item, words, pool, opts.extra ?? 0, rng)
      if (extras.length) {
        tiles = [...tiles]
        // Glissés au hasard parmi les tuiles, sans toucher à l'ordre mélangé du reste.
        for (const w of extras) tiles.splice(Math.floor(rng() * (tiles.length + 1)), 0, w)
      }
      return {
        ...base,
        instruction: t('quizTypes.consigneOrdre'),
        prompt: ex.fr,
        promptLang: 'fr',
        tiles,
        ...(extras.length ? { extra: extras.length } : {}),
        answer: words.join(' '),
        accepted: [words.join(' ')],
        speak: ex.text,
      }
    }
  }
}

// ————— Choix des éléments —————

export interface QuizConfig {
  /** Mélange automatique : tous les types et tous les thèmes. */
  auto: boolean
  kinds: QuizKind[]
  /** Slugs de thèmes (`famille`, `marche`…) et/ou WEAK_THEME. Vide = tous. */
  themes: string[]
  length: number
}

export const DEFAULT_QUIZ_CONFIG: QuizConfig = {
  auto: true,
  kinds: ['qcm-rec', 'qcm-prod', 'taper', 'trous', 'ordre'],
  themes: [],
  length: 10,
}

export function themeSlugs(items: Iterable<CardItem>): string[] {
  const s = new Set<string>()
  for (const it of items) for (const t of it.tags) if (t.startsWith('theme:')) s.add(t.slice(6))
  return [...s].sort()
}

const THEME_KEYS: Record<string, MessageKey> = {
  famille: 'themes.famille',
  politesse: 'themes.politesse',
  repas: 'themes.repas',
  marche: 'themes.marche',
  transport: 'themes.transport',
  travail: 'themes.travail',
  sport: 'themes.sport',
  sante: 'themes.sante',
  quotidien: 'themes.quotidien',
  [WEAK_THEME]: 'themes.pointsFaibles',
}

export function themeLabel(slug: string): string {
  return (THEME_KEYS[slug] ? t(THEME_KEYS[slug]) : undefined) ?? slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' ')
}

/**
 * Thèmes d'un mot à écrire à côté de lui. Un thème sans traduction n'a que son identifiant (« vetements ») : il est omis
 * hors interface française.
 */
export function themesAffiches(item: { tags: string[] }): string[] {
  const slugs = item.tags.filter((tag) => tag.startsWith('theme:')).map((tag) => tag.slice(6))
  return slugs.filter((s) => getUiLang() === 'fr' || s in THEME_KEYS).map((s) => themeLabel(s).toLowerCase())
}

/**
 * Éléments retenus pour le quiz, dans l'ordre de priorité :
 * d'abord ceux déjà vus en révision (mélangés), puis les autres (mélangés).
 * (Validé par Léo le 2026-12-09.)
 */
export function selectItems(
  items: CardItem[],
  cards: StoredCard[],
  themes: string[],
  rng: Rng,
): CardItem[] {
  const byItem = new Map<string, StoredCard[]>()
  for (const c of cards) {
    if (c.suspended) continue
    const l = byItem.get(c.itemId) ?? []
    l.push(c)
    byItem.set(c.itemId, l)
  }
  const wantWeak = themes.includes(WEAK_THEME)
  const wanted = themes.filter((t) => t !== WEAK_THEME)
  // Un élément est jouable s'il a au moins une carte non suspendue.
  const live = items.filter((it) => !it.deprecated && byItem.has(it.id))
  const chosen = themes.length === 0
    ? live
    : live.filter(
      (it) =>
        (wantWeak && (byItem.get(it.id) ?? []).some((c) => c.leech)) ||
        wanted.some((t) => it.tags.includes(`theme:${t}`)),
    )
  const seen = chosen.filter((it) => (byItem.get(it.id) ?? []).some((c) => !isNew(c)))
  const unseen = chosen.filter((it) => !seen.includes(it))
  return [...shuffle(seen, rng), ...shuffle(unseen, rng)]
}

/**
 * Prépare les questions d'un quiz. Les éléments tournent si le pool est plus petit que la longueur ;
 * le type varie d'une question à l'autre.
 * `pool` = tous les éléments disponibles (pour les distracteurs), `chosen` = ceux à interroger.
 */
export function buildQuiz(chosen: CardItem[], pool: CardItem[], config: QuizConfig, rng: Rng): Question[] {
  const kinds = config.auto ? DEFAULT_QUIZ_CONFIG.kinds : config.kinds
  if (!chosen.length || !kinds.length) return []
  const out: Question[] = []
  const take = chosen.slice(0, config.length)
  let last: QuizKind | undefined
  // La remise en ordre se corse au fil du quiz : des mots en trop apparaissent (2026-12-10).
  let orders = 0
  for (let i = 0; out.length < config.length && i < config.length * 3; i++) {
    const item = take[i % take.length]
    const possible = kindsFor(item, pool).filter((k) => kinds.includes(k))
    if (!possible.length) continue
    const varied = possible.filter((k) => k !== last)
    const list = varied.length ? varied : possible
    const kind = list[Math.floor(rng() * list.length)]
    last = kind
    const extra = kind === 'ordre' ? orderExtras(orders++) : 0
    out.push(buildQuestion(item, kind, pool, rng, `${item.id}~${out.length}`, { extra }))
  }
  return out
}

// ————— Déroulé de la session —————

/** Une question ratée (ou presque juste) revient après ce nombre de questions. */
export const RETRY_GAP = 3

export interface QuizState {
  queue: Question[]
  /** Questions distinctes au départ (barre de progression). */
  total: number
  /** Clés des questions déjà répondues une première fois. */
  answered: string[]
  /** Premières réponses justes (ou presque). */
  firstTry: number
  combo: number
  bestCombo: number
  /** Éléments ratés au moins une fois (fin de session). */
  missed: string[]
}

export function startQuiz(questions: Question[]): QuizState {
  return { queue: [...questions], total: questions.length, answered: [], firstTry: 0, combo: 0, bestCombo: 0, missed: [] }
}

/**
 * Passe à la suite après une réponse.
 * Juste : combo +1. Presque : accepté, combo inchangé, la question revient plus loin.
 * Faux : combo remis à zéro, la question revient plus loin (une seule fois en plus).
 */
export function answerQuiz(s: QuizState, verdict: Verdict, retried = false): QuizState {
  const [head, ...rest] = s.queue
  if (!head) return s
  const first = !s.answered.includes(head.key)
  const next: QuizState = {
    ...s,
    queue: rest,
    answered: first ? [...s.answered, head.key] : s.answered,
    firstTry: s.firstTry + (first && verdict !== 'faux' ? 1 : 0),
    combo: verdict === 'juste' ? s.combo + 1 : verdict === 'faux' ? 0 : s.combo,
    missed: verdict === 'faux' && !s.missed.includes(head.itemId) ? [...s.missed, head.itemId] : s.missed,
  }
  next.bestCombo = Math.max(s.bestCombo, next.combo)
  if (verdict !== 'juste' && !retried) {
    const again = { ...head, key: `${head.key}+` }
    const at = Math.min(RETRY_GAP, next.queue.length)
    next.queue = [...next.queue.slice(0, at), again, ...next.queue.slice(at)]
  }
  return next
}

/**
 * Épée (v0.16.3) : la question en tête est sautée pour de bon. Elle ne compte ni dans les réponses, ni dans le total
 * (une question jamais posée sort du total ; un retour d'erreur reste compté comme raté).
 */
export function skipQuiz(s: QuizState): QuizState {
  const [head, ...rest] = s.queue
  if (!head) return s
  const fresh = !isRetry(head) && !s.answered.includes(head.key)
  return { ...s, queue: rest, total: fresh ? s.total - 1 : s.total }
}

/** La question en tête est-elle un retour (déjà posée une fois) ? */
export function isRetry(q: Question): boolean {
  return q.key.endsWith('+')
}

/**
 * Effet d'une erreur sur le planning des révisions (validé par Léo le 2026-12-09) :
 * une carte déjà apprise redevient due tout de suite ; sa mémoire (stabilité) n'est pas touchée,
 * c'est la prochaine révision qui notera vraiment le rappel. Les cartes nouvelles ne bougent pas.
 */
export function dueNowAfterMiss(card: StoredCard, now: Date): StoredCard | undefined {
  if (isNew(card) || card.suspended) return undefined
  if (card.due.getTime() <= now.getTime()) return undefined
  return { ...card, due: now }
}

/**
 * « Ajouter aux révisions » : carte déjà vue → due maintenant ; carte nouvelle → passe en tête des nouvelles.
 */
export function addToReviews(card: StoredCard, now: Date): StoredCard {
  if (isNew(card)) return { ...card, createdAt: new Date(0) }
  return card.due.getTime() <= now.getTime() ? card : { ...card, due: now }
}
