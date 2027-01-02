// Session du jour en 4 temps (VALIDÉE par Léo le 2026-12-10) : échauffement (10 cartes dues au plus),
// scène des alliés (5 mots nouveaux en contexte), exercices variés sur ces mots, bilan.
// Une carte ratée à l'échauffement revient UNE seule fois ; « Encore 5 mots » relance scène + exercices.
// Logique pure, testée dans tests/jour.test.ts.
import { themeOf } from './themes-raisons'
import type { CardItem } from './packs'
import type { AllyId } from './journey'
import type { GramQuestion } from './grammar'
import type { TenseId } from './conj'
import { acceptedForms, normalize, sentenceTiles, shuffle, type Rng } from './quiz'
import { revealsAnswer } from './leak'
import { isActive, todayQueue } from './queue'
import { fragileFirst } from './fragile'
import { isNew, type StoredCard } from './srs'
import type { Localized } from './langs'

export const JOUR_DUE_MAX = 10
export const JOUR_NEW = 5
export const JOUR_EXERCISES = 9
/** Une scène n'est proposée que s'il lui reste au moins ce nombre de mots jamais vus. */
export const SCENE_MIN_FRESH = 3

export type SceneMood = 'content' | 'parle' | 'surpris' | 'pensif'
export interface SceneLine { who: AllyId; ro: string; fr: string; refs: string[]; mood?: SceneMood; /** Chinois : la réplique sans crochets, annotée en pinyin (`你[nǐ]好[hǎo]`). */ ruby?: string }
export interface Scene {
  id: string
  title: string
  /** Chinois : titre annoté en pinyin. */
  titleRuby?: string
  where: Localized
  words: string[]
  lines: SceneLine[]
  /** Palier de difficulté (rang du fichier) : la préférence de thème ne fait jamais sauter de palier. */
  bande?: number
  review?: { status: 'ok' | 'doute' | 'natif-requis'; note?: string }
}
export interface ScenesFile { version: string; pack: string; scenes: Scene[] }

// ————— Scènes —————

/** Découpe une réplique : texte simple et mots du jour (entre crochets) avec leur élément. */
export function lineSegments(line: Pick<SceneLine, 'ro' | 'refs'>): { t: string; ref?: string }[] {
  const out: { t: string; ref?: string }[] = []
  let k = 0
  let last = 0
  for (const m of line.ro.matchAll(/\[([^\]]+)\]/g)) {
    const i = m.index ?? 0
    if (i > last) out.push({ t: line.ro.slice(last, i) })
    out.push({ t: m[1], ref: line.refs[k++] })
    last = i + m[0].length
  }
  if (last < line.ro.length) out.push({ t: line.ro.slice(last) })
  return out
}

/** Réplique sans crochets (lecture à voix haute, exercices). */
export function plainLine(ro: string): string {
  return ro.replace(/\[([^\]]+)\]/g, '$1')
}

const ALLIES: AllyId[] = ['bunica', 'nanas', 'cumatra', 'andrei', 'nicu', 'lilia', 'peggy', 'olly', 'rosie', 'dev', 'morwenna', 'hamish', 'carmen', 'paco', 'lola', 'jordi', 'nerea', 'xoan', 'greta', 'emre', 'ingrid', 'milena', 'jochen', 'vroni', 'tommaso', 'elda', 'samira', 'gennaro', 'efisio', 'rosalia', 'timofei', 'zoia', 'arina', 'rinat', 'olga', 'aial', 'halina', 'linh', 'bogdan', 'hania', 'marek', 'staszek', 'oksana', 'taras', 'iryna', 'dmytro', 'sofiia', 'ibrahim', 'neema', 'juma', 'saidi', 'zawadi', 'ally', 'amina', 'eleni', 'stavros', 'yannis', 'despina', 'manolis', 'katerina', 'tanaka', 'kenji', 'yuki', 'ota', 'taka', 'mio', 'wang', 'li', 'lin', 'zhou', 'chen', 'mei', 'park', 'minjun', 'jiwon', 'kim', 'sungho', 'hyejin']

/** Contrôles des scènes (bloquants en test) : éléments existants, crochets ↔ refs, mots couverts, pas de cédille. */
export function checkScenes(file: ScenesFile, items: Map<string, { id: string }>): string[] {
  const errs: string[] = []
  const used = new Set<string>()
  const ids = new Set<string>()
  for (const s of file.scenes) {
    if (ids.has(s.id)) errs.push(`${s.id} : id en double`)
    ids.add(s.id)
    if (s.words.length !== JOUR_NEW) errs.push(`${s.id} : ${s.words.length} mots au lieu de ${JOUR_NEW}`)
    for (const w of s.words) {
      if (!items.has(w)) errs.push(`${s.id} : élément inconnu ${w}`)
      if (used.has(w)) errs.push(`${s.id} : ${w} déjà dans une autre scène`)
      used.add(w)
    }
    const seen = new Set<string>()
    for (const l of s.lines) {
      if (!ALLIES.includes(l.who)) errs.push(`${s.id} : personnage inconnu ${l.who}`)
      const n = [...l.ro.matchAll(/\[[^\]]+\]/g)].length
      if (n !== l.refs.length) errs.push(`${s.id} : « ${l.ro} » a ${n} crochet(s) pour ${l.refs.length} ref(s)`)
      for (const r of l.refs) {
        if (!s.words.includes(r)) errs.push(`${s.id} : ${r} hors des mots de la scène`)
        seen.add(r)
      }
      if (/[şţŞŢ]/u.test(l.ro + l.fr)) errs.push(`${s.id} : cédille dans « ${l.ro} »`)
    }
    for (const w of s.words) if (!seen.has(w)) errs.push(`${s.id} : ${w} n'apparaît dans aucune réplique`)
  }
  return errs
}

// ————— Plan de la session —————

export interface JourPlan {
  /** Cartes dues de l'échauffement (vide pour « Encore 5 mots »). */
  due: StoredCard[]
  scene?: Scene
  /** Éléments nouveaux de la session (5 au plus), dans l'ordre de la scène. */
  fresh: string[]
}

/** Éléments jamais vus : leur carte RO → FR existe, est active et n'a jamais été notée. */
function unseenItems(cards: StoredCard[], liveItems?: Set<string>): Set<string> {
  const byItem = new Map<string, StoredCard[]>()
  for (const c of cards) {
    const l = byItem.get(c.itemId) ?? []
    l.push(c)
    byItem.set(c.itemId, l)
  }
  const out = new Set<string>()
  for (const [id, list] of byItem) {
    const recCard = list.find((c) => c.direction === 'rec')
    if (recCard && isActive(recCard, liveItems) && list.every(isNew)) out.add(id)
  }
  return out
}

/** Prochaine scène : la première, dans l'ordre du fichier, pas encore faite et avec assez de mots jamais vus. */
export function pickScene(scenes: Scene[], cards: StoredCard[], done: Set<string>, liveItems?: Set<string>, themes?: ReadonlySet<string>): { scene: Scene; fresh: string[] } | undefined {
  const unseen = unseenItems(cards, liveItems)
  let premiere: { scene: Scene; fresh: string[] } | undefined
  for (const scene of scenes) {
    if (done.has(scene.id)) continue
    const fresh = scene.words.filter((w) => unseen.has(w))
    if (fresh.length < SCENE_MIN_FRESH) continue
    if (premiere && scene.bande !== premiere.scene.bande) break
    if (!themes?.size || themes.has(themeOf(scene.words[0]))) return { scene, fresh }
    premiere ??= { scene, fresh }
  }
  return premiere
}

export function planJour(
  cards: StoredCard[],
  now: Date,
  opts: { scenes: Scene[]; doneScenes: Set<string>; liveItems?: Set<string>; warmup?: boolean; dueMax?: number; freshMax?: number; themes?: ReadonlySet<string>; niveau?: (itemId: string) => string | undefined },
): JourPlan {
  const { due } = todayQueue(cards, now, { liveItems: opts.liveItems, newPerDay: 0 })
  const dueMax = opts.dueMax ?? JOUR_DUE_MAX
  const freshMax = opts.freshMax ?? JOUR_NEW
  // Les mots les plus fragiles d'abord (points faibles, puis plus faible chance de rappel) : les autres restent dus pour Réviser.
  const warm = opts.warmup === false ? [] : fragileFirst(due.filter((c) => !c.suspended), now).slice(0, dueMax)
  const picked = pickScene(opts.scenes, cards, opts.doneScenes, opts.liveItems, opts.themes)
  if (picked) return { due: warm, scene: picked.scene, fresh: picked.fresh.slice(0, freshMax) }
  // Plus de scène disponible : les 5 prochains mots nouveaux, sans scène.
  const { fresh } = todayQueue(cards, now, { liveItems: opts.liveItems, newPerDay: 1000 })
  const ids: string[] = []
  // Les mots ajoutés par l'apprenant restent devant ; puis, au niveau en cours seulement, ceux des thèmes préférés.
  const palier = opts.niveau?.(fresh.find((c) => !c.picked)?.itemId ?? '')
  const rang = (c: StoredCard) => (c.picked ? 0 : opts.themes?.has(themeOf(c.itemId)) && opts.niveau?.(c.itemId) === palier ? 1 : 2)
  for (const c of [...fresh].sort((a, b) => rang(a) - rang(b))) {
    if (c.direction === 'rec' && !ids.includes(c.itemId)) ids.push(c.itemId)
    if (ids.length === freshMax) break
  }
  return { due: warm, fresh: ids }
}

// ————— Exercices —————

export type JourEx =
  | { kind: 'ecoute'; key: string; itemId: string; speak: string; who?: AllyId; choices: string[]; answerIndex: number }
  | { kind: 'qcm-prod'; key: string; itemId: string; prompt: string; choices: string[]; answerIndex: number }
  | { kind: 'paires'; key: string; pairs: { itemId: string; ro: string; fr: string }[]; right: number[] }
  | { kind: 'trous'; key: string; itemId: string; who?: AllyId; before: string; after: string; fr: string; choices: string[]; answerIndex: number }
  | { kind: 'ordre'; key: string; itemId: string; who?: AllyId; fr: string; words: string[]; tiles: string[] }
  /** À taper : le sens français est donné, on écrit le mot ou la phrase en roumain (diacritiques manquants = « presque juste »). */
  | { kind: 'taper'; key: string; itemId: string; prompt: string; accepted: string[]; answer: string }
  /** Dictée : on écoute puis on tape (jouable seulement avec le son, voir `LISTENING_KINDS`). */
  | { kind: 'dictee'; key: string; itemId: string; speak: string; who?: AllyId; accepted: string[]; answer: string }
  /** Compréhension de la scène (temps 3) : une réplique roumaine, on choisit sa traduction. `itemId` = un mot du jour de la réplique. */
  | { kind: 'compr'; key: string; itemId: string; who: AllyId; ro: string; choices: string[]; answerIndex: number }
  /** Grammaire ou conjugaison, seulement si l'apprenant l'a cochée en priorité. Sans `choices`, la réponse se tape. */
  | {
      kind: 'regle'; key: string; itemId: string; consigne: string; before: string; after: string; trou: boolean; fr?: string
      choices?: string[]; accepted: string[]; answer: string
      source: { type: 'gram'; question: GramQuestion; lessonId: string } | { type: 'conj'; verbId: string; tense: TenseId }
    }

/** Exercices qui exigent d'écouter : écartés par « Je ne peux pas écouter » et par le mode silencieux. */
export const LISTENING_KINDS: JourEx['kind'][] = ['ecoute', 'dictee']

/** Traduction courte (paires, choix) : avant le premier « ; », « ( » ou « : ». */
export function shortFr(fr: string): string {
  const s = fr.split(/\s*;\s*|\s+\(|\s*:\s/)[0].trim()
  return s || fr
}

export function qcm<T>(answer: T, others: T[], rng: Rng): { choices: T[]; answerIndex: number } {
  const choices = shuffle([answer, ...shuffle(others, rng).slice(0, 3)], rng)
  return { choices, answerIndex: choices.indexOf(answer) }
}

/** Distracteurs : d'abord les autres mots de la session, complétés par le reste du pack (même type). */
export function others(item: CardItem, mates: CardItem[], pool: CardItem[], field: 'ro' | 'fr', rng: Rng): string[] {
  const val = (c: CardItem) => (field === 'fr' ? shortFr(c.fr) : c.text)
  const seen = new Set([normalize(val(item))])
  const out: string[] = []
  const rest = shuffle(pool.filter((c) => c.type === item.type && !mates.includes(c)), rng)
  for (const c of [...shuffle(mates.filter((m) => m.id !== item.id), rng), ...rest]) {
    const v = val(c)
    if (seen.has(normalize(v))) continue
    seen.add(normalize(v))
    out.push(v)
    if (out.length === 3) break
  }
  return out
}

/** Trou dans une réplique de la scène : un mot du jour d'un seul mot, les autres mots du jour en propositions. */
function sceneCloze(scene: Scene, itemId: string): { line: SceneLine; seg: number; segs: ReturnType<typeof lineSegments> } | undefined {
  for (const line of scene.lines) {
    const segs = lineSegments(line)
    // Une traduction qui cite déjà le mot à trouver (« cuscri ») trahirait la réponse : on cherche une autre réplique.
    const seg = segs.findIndex((s) => s.ref === itemId && !/\s/.test(s.t) && !revealsAnswer(line.fr, s.t))
    if (seg >= 0) return { line, seg, segs }
  }
  return undefined
}

function surfaceForms(scene: Scene): string[] {
  return scene.lines.flatMap((l) => lineSegments(l).filter((s) => s.ref && !/\s/.test(s.t)).map((s) => s.t))
}

/** Réplique à trou d'une scène pour un mot (propositions = les autres formes de la scène, même casse). Sert aux exercices et au jeu du début. */
export function clozeRound(scene: Scene, itemId: string, rng: Rng): { who: AllyId; before: string; after: string; fr: string; choices: string[]; answerIndex: number } | undefined {
  const c = sceneCloze(scene, itemId)
  if (!c) return undefined
  const answer = c.segs[c.seg].t
  const before = c.segs.slice(0, c.seg).map((s) => s.t).join('')
  const after = c.segs.slice(c.seg + 1).map((s) => s.t).join('')
  // Même casse pour toutes les propositions : une majuscule ne doit pas trahir la réponse.
  const start = !before.trim() || /[.!?…]\s*$/.test(before)
  const cased = (f: string) => (start ? f.charAt(0).toLocaleUpperCase('ro') + f.slice(1) : f.toLocaleLowerCase('ro'))
  const forms = [...new Set(surfaceForms(scene).map(cased).filter((f) => normalize(f) !== normalize(answer)))]
  if (forms.length < 2) return undefined
  return { who: c.line.who, before, after, fr: c.line.fr, ...qcm(answer, forms, rng) }
}

/** Phrase à remettre dans l'ordre : une réplique de 3 à 9 mots contenant le mot, sinon un exemple du mot. */
function orderSource(item: CardItem, scene?: Scene): { ro: string; fr: string; who?: AllyId } | undefined {
  const ok = (ro: string) => {
    const n = sentenceTiles(ro).length
    return n >= 3 && n <= 9 && !ro.includes('—')
  }
  for (const l of scene?.lines ?? []) if (l.refs.includes(item.id) && ok(plainLine(l.ro))) return { ro: plainLine(l.ro), fr: l.fr, who: l.who }
  const ex = item.examples.find((e) => ok(e.text))
  return ex ? { ro: ex.text, fr: ex.fr } : undefined
}

function whoSays(scene: Scene | undefined, itemId: string): AllyId | undefined {
  return scene?.lines.find((l) => l.refs.includes(itemId))?.who
}

/**
 * Les 9 exercices des mots du jour, types mélangés : écoute, paires, trous dans une réplique,
 * FR → RO, remise en ordre. Chaque mot est travaillé au moins une fois hors des paires.
 */
export function buildJourExercises(fresh: CardItem[], pool: CardItem[], rng: Rng, scene?: Scene, count: number = JOUR_EXERCISES): JourEx[] {
  if (!fresh.length) return []
  const words = shuffle(fresh, rng)
  const at = (i: number) => words[i % words.length]
  const out: JourEx[] = []
  const key = (k: string) => `${k}~${out.length}`

  const ecoute = (it: CardItem): JourEx => ({ kind: 'ecoute', key: key('ecoute'), itemId: it.id, speak: it.text, who: whoSays(scene, it.id), ...qcm(shortFr(it.fr), others(it, fresh, pool, 'fr', rng), rng) })
  const prodQcm = (it: CardItem): JourEx => ({ kind: 'qcm-prod', key: key('qcm-prod'), itemId: it.id, prompt: shortFr(it.fr), ...qcm(it.text, others(it, fresh, pool, 'ro', rng), rng) })
  const trous = (it: CardItem): JourEx | undefined => {
    if (!scene) return undefined
    const r = clozeRound(scene, it.id, rng)
    return r ? { kind: 'trous', key: key('trous'), itemId: it.id, who: r.who, before: r.before, after: r.after, fr: r.fr, choices: r.choices, answerIndex: r.answerIndex } : undefined
  }
  const ordre = (it: CardItem): JourEx | undefined => {
    const src = orderSource(it, scene)
    if (!src) return undefined
    const w = sentenceTiles(src.ro)
    let tiles = shuffle(w, rng)
    for (let i = 0; i < 5 && tiles.join(' ') === w.join(' '); i++) tiles = shuffle(w, rng)
    if (tiles.join(' ') === w.join(' ')) tiles = [...w.slice(1), w[0]]
    return { kind: 'ordre', key: key('ordre'), itemId: it.id, who: src.who, fr: src.fr, words: w, tiles }
  }

  const taper = (it: CardItem): JourEx => ({ kind: 'taper', key: key('taper'), itemId: it.id, prompt: shortFr(it.fr), accepted: [it.text, ...(it.alt ?? []).map((a) => a.text)].flatMap(acceptedForms), answer: it.text })
  const dictee = (it: CardItem): JourEx | undefined => {
    const src = orderSource(it, scene)
    const text = src?.ro ?? it.text
    return { kind: 'dictee', key: key('dictee'), itemId: it.id, speak: text, who: src?.who, accepted: [normalize(text)], answer: text }
  }

  out.push(ecoute(at(0)))
  out.push(dictee(at(1))!)
  if (words.length >= 3) {
    // 5 paires au plus : au-delà (plus de mots nouveaux), la grille devient trop longue.
    const pairs = words.slice(0, 5).map((it) => ({ itemId: it.id, ro: it.text, fr: shortFr(it.fr) }))
    out.push({ kind: 'paires', key: key('paires'), pairs, right: shuffle(pairs.map((_, i) => i), rng) })
  }
  out.push(trous(at(2)) ?? prodQcm(at(2)))
  out.push(taper(at(3)))
  out.push(ordre(at(0)) ?? prodQcm(at(0)))
  out.push(taper(at(4)))
  out.push(ordre(at(2)) ?? trous(at(3)) ?? ecoute(at(2)))
  out.push(dictee(at(3))!)
  // Budget plus long que le tour de base : on refait un tour avec d'autres mots (taper, ordre ou QCM, trous, écoute, dictée), sans nouvelle paire.
  const extras: ((it: CardItem) => JourEx | undefined)[] = [taper, (it) => ordre(it) ?? prodQcm(it), (it) => trous(it) ?? prodQcm(it), ecoute, dictee]
  for (let i = 0; count > JOUR_EXERCISES && out.length < count && i < count; i++) {
    // Décalage à chaque tour : le même couple (type, mot) ne revient pas tous les 5 exercices.
    const ex = extras[i % extras.length](at(i + 1 + Math.floor(i / extras.length)))
    if (ex) out.push(ex)
  }
  return out.slice(0, count)
}

/** Temps 3 : jusqu'à 3 répliques de la scène (de préférence avec un mot du jour), traduction à retrouver parmi celles des autres répliques. */
export const COMPR_MAX = 3
export function buildComprehension(scene: Scene, fresh: string[], rng: Rng, max: number = COMPR_MAX): JourEx[] {
  const usable = scene.lines.filter((l) => l.refs.length > 0)
  const withFresh = usable.filter((l) => l.refs.some((r) => fresh.includes(r)))
  const out: JourEx[] = []
  // Seules les répliques avec un mot du jour comptent (l'erreur est portée par ce mot) ; sans mot du jour, n'importe quelle réplique.
  for (const line of shuffle(withFresh.length ? withFresh : usable, rng)) {
    if (out.length === max) break
    const seen = new Set([normalize(line.fr)])
    const others: string[] = []
    for (const o of shuffle(scene.lines, rng)) {
      if (seen.has(normalize(o.fr))) continue
      seen.add(normalize(o.fr))
      others.push(o.fr)
    }
    if (others.length < 2) continue
    out.push({ kind: 'compr', key: `compr~${out.length}`, itemId: line.refs.find((r) => fresh.includes(r)) ?? line.refs[0], who: line.who, ro: plainLine(line.ro), ...qcm(line.fr, others, rng) })
  }
  return out
}

/** Temps 5 « Parler » : 2 répliques de la scène à répéter, de préférence avec un mot du jour, dans l'ordre de la scène. */
export const PARLER_LINES = 2
export function pickSpeakLines(scene: Scene, fresh: string[], count: number = PARLER_LINES): SceneLine[] {
  const usable = scene.lines.filter((l) => plainLine(l.ro).trim().length > 0)
  const withFresh = usable.filter((l) => l.refs.some((r) => fresh.includes(r)))
  const picked = new Set([...withFresh, ...usable].slice(0, count))
  return usable.filter((l) => picked.has(l))
}

/** Élément(s) concernés par un exercice (les paires en couvrent plusieurs). */
export function exItems(ex: JourEx): string[] {
  return ex.kind === 'paires' ? ex.pairs.map((p) => p.itemId) : [ex.itemId]
}

// ————— Chemin du jour —————

/** Avancée du jour, gardée dans le profil (remise à zéro chaque jour). */
export interface CheminState { day: string; jour: number; apprendre: number; quiz: number }
/** Leçons ou conjugaisons à faire avant de proposer le quiz (maquette G3). */
export const CHEMIN_APPRENDRE = 2

export type CheminStep = 'jour' | 'apprendre' | 'quiz' | 'fini'

export function cheminToday(c: CheminState | undefined, day: string): CheminState {
  return c && c.day === day ? c : { day, jour: 0, apprendre: 0, quiz: 0 }
}

export function cheminStep(c: CheminState): CheminStep {
  if (!c.jour) return 'jour'
  if (c.apprendre < CHEMIN_APPRENDRE) return 'apprendre'
  if (!c.quiz) return 'quiz'
  return 'fini'
}

export function cheminBump(c: CheminState | undefined, day: string, what: 'jour' | 'apprendre' | 'quiz'): CheminState {
  const t = cheminToday(c, day)
  return { ...t, [what]: t[what] + 1 }
}
