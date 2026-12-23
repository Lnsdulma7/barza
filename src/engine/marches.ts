// Grammaire et conjugaison pas à pas dans « Aujourd'hui » (lot 19, VALIDÉ par Léo le 2026-12-12, proposition A
// « Petits pas avec Barza ») : chaque notion est découpée en « marches », une par jour et par domaine.
// Une marche = Regarder (la notion en une phrase + un exemple d'allié), puis 6 exercices :
// 2 « avec aide » (2 choix), 2 « tout seul » (3 choix), 2 « tout seul » à taper, puis Bravo.
// Chaque erreur coûte un cœur (choix de Léo) ; l'exercice raté revient une fois en fin de marche.
// Conjugaison : les formes viennent du pack (l'app ne conjugue jamais), les exercices sont construits ici.
// Logique pure, testée dans tests/marches.test.ts.
import type { AllyId } from './journey'
import type { VerbItem } from './content-types'
import { tx, type Localized } from './langs'
import { slots, PERSONS, TENSES, TENSE_BY_ID, type TenseId } from './conj'
import { gradeText, shuffle, type Rng, type Verdict } from './quiz'
import { msg } from '../i18n/lazy'

export type Phase = 'aide' | 'choix' | 'taper' | 'autre'
/** Phase de chaque exercice d'une marche, dans l'ordre. */
export const PHASES: Phase[] = ['aide', 'aide', 'choix', 'choix', 'taper', 'taper']
export const MARCHE_SIZE = PHASES.length
/** Marche réussie (elle ne revient plus) à partir de ce nombre de réponses justes du premier coup. */
export const MARCHE_PASS = 4
/** Exercices « Autrement » (formats variés) ajoutés après les 6 exercices à trou (choix de Léo, 2026-12-18, option A). */
export const AUTRE_SIZE = 4
/** Réussites du premier coup nécessaires : les deux tiers des exercices (4 sur 6, 7 sur 10). */
export const passFor = (total: number) => Math.ceil((total * 2) / 3)

/** Une ligne de la carte « En une phrase » : `hi` est mis en valeur ; `from` affiche « from → ro ». */
export interface ShowRow { ro: string; fr: string; hi?: string; from?: string }
export interface AllyLine { who: AllyId; ro: string; fr: string }

export interface GramEx {
  /** Sens en français. */
  fr: string
  /** Phrase roumaine avec un trou `___`. */
  ro: string
  /** Réponse. */
  a: string
  /** Autres réponses acceptées en saisie. */
  alt?: string[]
  /** Mauvaises propositions (la 1re sert en « avec aide »). */
  w: [string, string, ...string[]]
  /** Explication propre à cet exercice (sinon : le coup de pouce de la marche). */
  why?: Localized
}

/** Exercice « Autrement » de grammaire : remettre en ordre, ou trouver la phrase fausse. */
export type GramAutre =
  | { k: 'order'; fr: string; /** Mots dans le bon ordre. */ w: string[]; /** Mots en trop. */ x?: string[]; /** Autres ordres acceptés. */ alt?: string[][]; why?: Localized }
  | { k: 'error'; fr: string; /** Trois phrases, une seule fausse. */ s: [string, string, string]; /** Indice de la phrase fausse. */ bad: 0 | 1 | 2; /** La phrase corrigée. */ fix: string; why?: Localized }

export type MarcheLevel = 'B1' | 'B1+' | 'B2' | 'C1'

export interface GramMarche {
  id: string
  /** Niveau de la marche (absent = B1). Les marches se suivent dans l'ordre du fichier : B1, puis B1+, B2 et C1. */
  level?: MarcheLevel
  /** Leçon de grammaire concernée (pour « Revoir la leçon »). */
  lesson: string
  title: Localized
  /** Bulle de Barza : une seule idée, en une ou deux phrases. */
  barza: Localized
  show: ShowRow[]
  ex: AllyLine
  /** Coup de pouce, montré à chaque erreur. */
  tip: Localized
  /**
   * « Pourquoi ici » de la feuille « Comprendre pourquoi » (option E1, 2026-12-22) : la notion expliquée
   * au regard de ce qu'on demande dans cette marche, en deux ou trois phrases. Le reste de la feuille
   * (idée, pas à pas, à retenir, piège, exemples) vient de la leçon `lesson`. Absent = la feuille s'ouvre
   * quand même, avec la leçon seule.
   */
  deep?: Localized
  exercises: GramEx[]
  /** 4 exercices « Autrement » après les 6 à trou. */
  autrement?: GramAutre[]
  review?: { status: 'ok' | 'doute' | 'natif-requis'; note?: string }
}

export interface ConjMarche {
  id: string
  level?: MarcheLevel
  tense: TenseId
  /** Clé des formes dans le verbe, si ce n'est pas le temps (ex. `viitorO` pour « o să »). */
  key?: string
  title: Localized
  barza: Localized
  ex: AllyLine
  tip: Localized
  /** « Pourquoi ici » de la feuille « Comprendre pourquoi » ; le reste vient de la fiche du temps. */
  deep?: Localized
  /** Verbes du pack, dans l'ordre (le 1er sert au tableau de la carte « Le motif »). */
  verbs: string[]
  /** Personnes travaillées (indices dans les cases du temps : 0 = eu… 5 = ei / ele ; impératif : 0 = tu…). */
  persons: number[]
}

export interface MarchesFile { version: string; grammaire: GramMarche[]; conjugaison: ConjMarche[] }

/** Une question prête à jouer. `key` : identifiant stable (XP, objets, reprise). */
export interface MarcheQ {
  key: string
  phase: Phase
  /** Sens en français (grammaire) ou verbe et temps (conjugaison). */
  fr: string
  /** Phrase avec le trou `___`. */
  ro: string
  /** Petite étiquette au-dessus de la phrase (conjugaison : « présent »). */
  label?: string
  answer: string
  accepted: string[]
  choices?: string[]
  /** Phrase complète, lue à voix haute après la réponse. */
  speak: string
  why?: string
  /** Tentative enregistrée : élément et type d'exercice (XP, journal d'erreurs). */
  itemId: string
  exercise: string
  /** Question déjà ratée une fois (remise en fin de marche). */
  retry?: boolean
  /** Format « Autrement » (absent = trou à remplir). */
  kind?: 'order' | 'error' | 'tense' | 'table'
  /** Remets en ordre : tuiles mélangées (mots en trop compris). */
  tiles?: string[]
  /** Tableau : toutes les cases ; les cases à remplir ont `blank`. */
  cells?: { person: string; form: string; accepted: string[]; blank: boolean }[]
  /** Texte montré comme bonne réponse (absent = la phrase à trou remplie). */
  solution?: string
}

export const fill = (ro: string, a: string) => ro.replace('___', a)

// ————— Grammaire —————

export function gramQuestions(m: GramMarche, rng: Rng): MarcheQ[] {
  const base = gramGaps(m, rng)
  const autre = (m.autrement ?? []).slice(0, AUTRE_SIZE).map((e, i): MarcheQ => {
    const key = `${m.id}#a${i}`
    const common = { key, phase: 'autre' as Phase, itemId: `marche:${m.id}#a${i}`, exercise: 'gram:marche', why: e.why ? tx(e.why) : undefined }
    if (e.k === 'order') {
      const answer = e.w.join(' ')
      return { ...common, kind: 'order', fr: e.fr, ro: '', answer, accepted: [answer, ...(e.alt ?? []).map((a) => a.join(' '))], tiles: shuffle([...e.w, ...(e.x ?? [])], rng), speak: answer, solution: answer }
    }
    const bad = e.s[e.bad]
    return { ...common, kind: 'error', fr: e.fr, ro: '', answer: bad, accepted: [bad], choices: shuffle([...e.s], rng), speak: e.fix, solution: e.fix }
  })
  return [...base, ...autre]
}

function gramGaps(m: GramMarche, rng: Rng): MarcheQ[] {
  return m.exercises.slice(0, MARCHE_SIZE).map((e, i) => {
    const phase = PHASES[i]
    const wrong = phase === 'aide' ? e.w.slice(0, 1) : phase === 'choix' ? e.w.slice(0, 2) : []
    return {
      key: `${m.id}#${i}`,
      phase,
      fr: e.fr,
      ro: e.ro,
      answer: e.a,
      accepted: [e.a, ...(e.alt ?? [])],
      choices: phase === 'taper' ? undefined : shuffle([e.a, ...wrong], rng),
      speak: fill(e.ro, e.a),
      why: e.why ? tx(e.why) : undefined,
      itemId: `marche:${m.id}#${i}`,
      exercise: 'gram:marche',
    }
  })
}

// ————— Conjugaison —————

const marcheLabel = (m: Pick<ConjMarche, 'tense' | 'key'>) =>
  m.key === 'viitorO' ? msg('divMoteur.futurOSa') : m.key === 'viitorAm' ? msg('divMoteur.futurAmSa') : TENSE_BY_ID[m.tense].au

const PRONOUN: Record<string, string> = { eu: 'Eu', tu: 'Tu', 'el / ea': 'El / Ea', noi: 'Noi', voi: 'Voi', 'ei / ele': 'Ei / Ele' }

/** Formes d'un verbe pour une marche (clé du pack), avec les réponses acceptées de chaque personne. */
export function conjForms(v: VerbItem, m: Pick<ConjMarche, 'tense' | 'key'>): { person: string; form: string; accepted: string[] }[] {
  const base = slots(v, m.tense)
  const list = m.key ? v.forms[m.key] : undefined
  if (!Array.isArray(list)) return base.map((s) => ({ person: s.person, form: s.expected, accepted: s.accepted }))
  return list.map((f, i) => ({ person: base[i]?.person ?? PERSONS[i], form: f, accepted: [f, ...(base[i]?.accepted ?? [])] }))
}

/** Partie commune aux formes (le radical affiché en clair) : plus long début commun, coupé à un mot entier ou une lettre. */
export function stemOf(forms: string[]): string {
  if (!forms.length) return ''
  let p = forms[0]
  for (const f of forms) while (!f.startsWith(p)) p = p.slice(0, -1)
  return p
}

export interface Part { t: string; hi?: boolean }

/**
 * Découpe une forme en morceaux fixes et morceaux qui changent avec la personne (mis en valeur).
 * Formes de plusieurs mots (« am lucrat », « o să merg ») : mot par mot ; dans un mot qui change, le radical reste en clair.
 */
export function formParts(form: string, all: string[]): Part[] {
  const split = all.map((f) => f.split(' '))
  const words = form.split(' ')
  if (!split.every((w) => w.length === words.length)) {
    const stem = stemOf(all)
    return [{ t: stem }, { t: form.slice(stem.length), hi: true }].filter((x) => x.t)
  }
  const out: Part[] = []
  words.forEach((w, i) => {
    const col = split.map((x) => x[i])
    const sep = i < words.length - 1 ? ' ' : ''
    if (col.every((c) => c === w)) out.push({ t: w + sep })
    else {
      // Un radical d'une seule lettre (am / ai / a) n'aide pas : tout le mot est mis en valeur.
      const st = stemOf(col)
      const stem = st.length >= 2 ? st : ''
      if (stem) out.push({ t: stem })
      out.push({ t: w.slice(stem.length), hi: true })
      if (sep) out.push({ t: sep })
    }
  })
  return out.filter((x) => x.t)
}

/** Tableau de la carte « Le motif » : personnes de la marche, forme découpée. */
export function conjPattern(v: VerbItem, m: ConjMarche): { person: string; parts: Part[] }[] {
  const all = conjForms(v, m)
  const forms = all.map((x) => x.form)
  return m.persons.map((p) => ({ person: all[p].person, parts: formParts(all[p].form, forms) }))
}

export function conjQuestions(m: ConjMarche, verbs: Map<string, VerbItem>, rng: Rng): MarcheQ[] {
  const vs = m.verbs.map((id) => verbs.get(id)).filter((v): v is VerbItem => !!v)
  if (!vs.length) return []
  // Toutes les paires verbe × personne, mélangées, puis reprises en boucle jusqu'à 6 questions.
  const pairs = shuffle(vs.flatMap((v) => m.persons.map((p) => ({ v, p }))), rng)
  const tense = TENSE_BY_ID[m.tense]
  const gaps = PHASES.map((phase, i) => {
    const { v, p } = pairs[i % pairs.length]
    const forms = conjForms(v, m)
    const cur = forms[p]
    // Mauvaises propositions : les autres formes du même verbe (personnes de la marche d'abord).
    const others = [...new Set([...m.persons, 0, 1, 2, 3, 4, 5].map((k) => forms[k]?.form).filter((f): f is string => !!f && f !== cur.form))]
    const wrong = phase === 'aide' ? others.slice(0, 1) : phase === 'choix' ? others.slice(0, 2) : []
    const subject = m.tense === 'imperativ' ? '' : `${PRONOUN[cur.person] ?? cur.person} `
    return {
      key: `${m.id}#${i}`,
      phase,
      fr: `${v.inf} (${v.fr})${m.tense === 'imperativ' ? ` · ${cur.person}` : ''}`,
      ro: `${subject}___`,
      label: marcheLabel(m),
      answer: cur.form,
      accepted: [...new Set(cur.accepted)],
      choices: phase === 'taper' ? undefined : shuffle([cur.form, ...wrong], rng),
      speak: `${subject}${cur.form}`.trim(),
      itemId: v.id,
      exercise: `conj-marche:${m.tense}`,
    }
  })
  return [...gaps, ...conjAutre(m, vs, rng)]
}

/** Les 4 exercices « Autrement » de conjugaison, construits à partir des formes du pack : temps en contexte, tableau à compléter. */
function conjAutre(m: ConjMarche, vs: VerbItem[], rng: Rng): MarcheQ[] {
  const out: MarcheQ[] = []
  for (let i = 0; i < AUTRE_SIZE; i++) {
    const v = vs[i % vs.length]
    const wantTense = i % 2 === 0
    const q = (wantTense && conjTenseQ(m, v, i, rng)) || conjTableQ(m, v, i, rng)
    out.push(q)
  }
  return out
}

/** Phrase conjuguée à reconnaître : quel temps ? Seulement si la forme ne se confond avec aucun autre temps proposé. */
function conjTenseQ(m: ConjMarche, v: VerbItem, i: number, rng: Rng): MarcheQ | undefined {
  if (m.tense === 'imperativ') return undefined
  const forms = conjForms(v, m)
  const p = m.persons[(i + 1) % m.persons.length]
  const cur = forms[p]
  if (!cur) return undefined
  const subject = `${PRONOUN[cur.person] ?? cur.person} `
  const sentence = `${subject}${cur.form}`
  const norm = (x: string) => x.toLowerCase()
  const others = TENSES.filter((t) => t.id !== m.tense && t.id !== 'imperativ')
    .filter((t) => {
      const sl = slots(v, t.id)
      return sl.length > 0 && !sl.some((s) => s.accepted.some((a) => norm(a) === norm(cur.form)))
    })
  if (others.length < 2) return undefined
  const label = TENSE_BY_ID[m.tense].label
  const wrong = shuffle(others, rng).slice(0, 2).map((t) => t.label)
  return {
    key: `${m.id}#a${i}`, phase: 'autre', kind: 'tense',
    fr: `${v.inf} (${v.fr})`, ro: sentence, answer: label, accepted: [label],
    choices: shuffle([label, ...wrong], rng), speak: sentence, solution: label,
    why: msg('divMoteur.estAu', { phrase: sentence, temps: TENSE_BY_ID[m.tense].au }),
    itemId: v.id, exercise: `conj-marche:${m.tense}`,
  }
}

/** Tableau du temps avec 2 cases vides (parmi les personnes de la marche). */
function conjTableQ(m: ConjMarche, v: VerbItem, i: number, rng: Rng): MarcheQ {
  const all = conjForms(v, m)
  const pool = [...new Set(m.persons.filter((p) => all[p]))]
  const blanks = new Set(shuffle(pool, rng).slice(0, 2))
  const cells = all.map((c, k) => ({ person: c.person, form: c.form, accepted: [...new Set(c.accepted)], blank: blanks.has(k) }))
  const solution = cells.filter((c) => c.blank).map((c) => c.form).join(' · ')
  return {
    key: `${m.id}#a${i}`, phase: 'autre', kind: 'table',
    fr: `${v.inf} (${v.fr})`, ro: '', label: marcheLabel(m),
    answer: cells.filter((c) => c.blank).map((c) => c.form).join('|'), accepted: [], cells, speak: solution.replace(' · ', ', '), solution,
    itemId: v.id, exercise: `conj-marche:${m.tense}`,
  }
}

// ————— Déroulé —————

export interface MarcheRun {
  queue: MarcheQ[]
  answered: number
  firstTry: number
  total: number
  combo: number
  bestCombo: number
  /** Questions renvoyées en deuxième essai depuis le début de la marche (= nombre de crans de la jauge). */
  retryQueued: number
  /** Résultat de chaque deuxième essai déjà joué, dans l'ordre. */
  retries: ('ok' | 'ko')[]
}

export function startRun(qs: MarcheQ[]): MarcheRun {
  return { queue: qs, answered: 0, firstTry: 0, total: qs.length, combo: 0, bestCombo: 0, retryQueued: 0, retries: [] }
}

/** Corrige une réponse (choix ou saisie ; « presque » = diacritiques oubliés, accepté). */
export function gradeMarche(q: MarcheQ, answer: string): Verdict {
  if (q.kind === 'table') {
    const blanks = (q.cells ?? []).filter((c) => c.blank)
    const given = answer.split('|')
    const vs = blanks.map((c, i) => gradeText(given[i] ?? '', c.accepted))
    return vs.includes('faux') ? 'faux' : vs.includes('presque') ? 'presque' : 'juste'
  }
  if (q.choices) return answer === q.answer ? 'juste' : 'faux'
  return gradeText(answer, q.accepted)
}

/** Question suivante. Une question ratée revient une seule fois, en fin de marche. */
export function answerRun(r: MarcheRun, v: Verdict): MarcheRun {
  const [q, ...rest] = r.queue
  if (!q) return r
  const ok = v !== 'faux'
  const combo = v === 'juste' ? r.combo + 1 : v === 'presque' ? r.combo : 0
  const requeued = !ok && !q.retry
  return {
    ...r,
    queue: requeued ? [...rest, { ...q, retry: true }] : rest,
    answered: r.answered + (q.retry ? 0 : 1),
    firstTry: r.firstTry + (ok && !q.retry ? 1 : 0),
    combo,
    bestCombo: Math.max(r.bestCombo, combo),
    retryQueued: r.retryQueued + (requeued ? 1 : 0),
    retries: q.retry ? [...r.retries, ok ? 'ok' : 'ko'] : r.retries,
  }
}

/** Étape de l'échelle (Regarder, Avec aide, Tout seul, Autrement, Bravo) pour l'en-tête. */
export function ladderStep(q: MarcheQ | undefined, intro: boolean): 0 | 1 | 2 | 3 | 4 {
  if (intro) return 0
  if (!q) return 4
  return q.phase === 'aide' ? 1 : q.phase === 'autre' ? 3 : 2
}

/** Prochaine marche à faire : la première pas encore réussie, dans l'ordre du fichier. */
export function nextMarche<T extends { id: string }>(list: T[], passed: Set<string>): T | undefined {
  return list.find((m) => !passed.has(m.id))
}

// ————— Contrôle du contenu (bloquant en test) —————

const CEDILLA = /[şţŞŢ]/u

export function checkMarches(file: MarchesFile, opts: { lessons: Set<string>; verbs: Map<string, VerbItem> }): string[] {
  const errs: string[] = []
  const ids = new Set<string>()
  const allies: AllyId[] = ['bunica', 'nanas', 'cumatra', 'andrei', 'nicu', 'lilia']
  const texts = (o: unknown): string => JSON.stringify(o)
  for (const m of [...file.grammaire, ...file.conjugaison]) {
    if (ids.has(m.id)) errs.push(`${m.id} : id en double`)
    ids.add(m.id)
    if (CEDILLA.test(texts(m))) errs.push(`${m.id} : cédille (ş/ţ) au lieu de la virgule (ș/ț)`)
    if (!allies.includes(m.ex.who)) errs.push(`${m.id} : allié inconnu ${m.ex.who}`)
    if (m.level && !['B1', 'B1+', 'B2', 'C1'].includes(m.level)) errs.push(`${m.id} : niveau inconnu ${m.level}`)
    if (!tx(m.barza).trim() || !tx(m.tip).trim()) errs.push(`${m.id} : bulle ou coup de pouce vide`)
  }
  for (const m of file.grammaire) {
    if (!opts.lessons.has(m.lesson)) errs.push(`${m.id} : leçon inconnue ${m.lesson}`)
    if (m.exercises.length !== MARCHE_SIZE) errs.push(`${m.id} : ${m.exercises.length} exercices au lieu de ${MARCHE_SIZE}`)
    for (const r of m.show) if (r.hi && !r.ro.includes(r.hi)) errs.push(`${m.id} : « ${r.hi} » absent de « ${r.ro} »`)
    const au = m.autrement ?? []
    if (au.length !== AUTRE_SIZE) errs.push(`${m.id} : ${au.length} exercices « Autrement » au lieu de ${AUTRE_SIZE}`)
    au.forEach((e, i) => {
      const id = `${m.id}#a${i}`
      if (e.k === 'order') {
        if (e.w.length < 3) errs.push(`${id} : moins de 3 mots`)
        if ((e.x ?? []).some((x) => e.w.includes(x))) errs.push(`${id} : mot en trop déjà dans la phrase`)
        for (const a of e.alt ?? []) if ([...a].sort().join() !== [...e.w].sort().join()) errs.push(`${id} : un autre ordre n'a pas les mêmes mots`)
      } else {
        if (new Set(e.s).size !== 3) errs.push(`${id} : phrases en double`)
        if (e.s[e.bad] === e.fix) errs.push(`${id} : la phrase corrigée est identique à la fausse`)
        if (e.s.some((x, k) => k !== e.bad && x === e.fix)) errs.push(`${id} : la correction est déjà dans les phrases justes`)
      }
    })
    m.exercises.forEach((e, i) => {
      if (e.ro.split('___').length !== 2) errs.push(`${m.id}#${i} : il faut un seul trou ___`)
      const w = e.w.map((x) => x.toLowerCase())
      if (w.includes(e.a.toLowerCase()) || (e.alt ?? []).some((a) => w.includes(a.toLowerCase()))) errs.push(`${m.id}#${i} : la réponse est aussi dans les mauvaises propositions`)
      if (new Set(w).size !== w.length) errs.push(`${m.id}#${i} : mauvaises propositions en double`)
    })
  }
  for (const m of file.conjugaison) {
    if (!TENSE_BY_ID[m.tense]) errs.push(`${m.id} : temps inconnu ${m.tense}`)
    for (const id of m.verbs) {
      const v = opts.verbs.get(id)
      if (!v) { errs.push(`${m.id} : verbe inconnu ${id}`); continue }
      const forms = conjForms(v, m)
      if (!forms.length) { errs.push(`${m.id} : ${id} n'a pas de formes pour ${m.key ?? m.tense}`); continue }
      for (const p of m.persons) if (!forms[p]) errs.push(`${m.id} : ${id} n'a pas la personne ${p}`)
      if (new Set(forms.map((f) => f.form)).size < 3) errs.push(`${m.id} : ${id} a moins de 3 formes différentes`)
    }
    if (!m.persons.length) errs.push(`${m.id} : aucune personne`)
  }
  return errs
}
