// Questions de grammaire et de conjugaison de la session du jour, quand l'apprenant les a cochées dans ses priorités.
// Grammaire : la leçon conseillée (à revoir, puis celle où il y a des erreurs). Conjugaison : le temps le plus raté
// de la semaine. Une langue sans ce contenu ne reçoit simplement pas ces questions.
import { TENSE_BY_ID, slots, type TenseId } from '../engine/conj'
import { lessonQuestions, recommendLesson } from '../engine/grammar'
import type { JourEx } from '../engine/jour'
import { getTargetLang } from '../engine/langs'
import { placementFor } from '../engine/placement'
import { shuffle, type Rng } from '../engine/quiz'
import { conjSignal } from '../engine/suggestions'
import { loadConjContext } from './conj-data'
import { db, type BarzaDB } from './db'
import { loadGrammarContext } from './grammar-data'

const BASE_TENSES: TenseId[] = ['prezent', 'perfectCompus', 'imperfect']

async function gramRules(n: number, rng: Rng, now: Date, base: BarzaDB): Promise<JourEx[]> {
  if (n <= 0) return []
  const c = await loadGrammarContext(now, base)
  const level = placementFor(c.profile, getTargetLang())?.level
  const first = recommendLesson(c.idx, c.progress, c.misses, level)?.lesson
  const lessons = first ? [first, ...c.idx.lessons.filter((l) => l.id !== first.id && (!level || l.level.startsWith(level.slice(0, 2))))] : c.idx.lessons
  const out: JourEx[] = []
  for (const lesson of lessons) {
    for (const q of lessonQuestions(lesson, c.idx, rng)) {
      // Seules les phrases à compléter et les questions à choix tiennent sur cet écran.
      if (q.kind !== 'cloze' && q.kind !== 'choice') continue
      out.push({
        kind: 'regle', key: `regle~${out.length}`, itemId: q.exerciseId, consigne: q.instruction,
        before: q.cloze?.before ?? q.prompt, after: q.cloze?.after ?? '', trou: !!q.cloze, fr: q.translation,
        choices: q.choices, accepted: q.accepted, answer: q.answer, source: { type: 'gram', question: q, lessonId: lesson.id },
      })
      if (out.length === n) return out
    }
  }
  return out
}

async function conjRules(n: number, rng: Rng, now: Date, base: BarzaDB): Promise<JourEx[]> {
  if (n <= 0) return []
  const [c, attempts] = await Promise.all([loadConjContext(base), base.attempts.where('at').above(new Date(now.getTime() - 7 * 86_400_000)).toArray()])
  const weak = conjSignal(attempts, now, (t) => t)?.arg as TenseId | undefined
  const out: JourEx[] = []
  for (const verb of shuffle(c.verbs, rng)) {
    if (out.length === n) break
    const tense = weak ?? shuffle(BASE_TENSES, rng)[0]
    const forms = slots(verb, tense)
    if (!forms.length) continue
    const slot = shuffle(forms, rng)[0]
    const others = shuffle([...new Set(forms.map((f) => f.expected).filter((f) => !slot.accepted.includes(f)))], rng).slice(0, 2)
    if (!others.length) continue
    out.push({
      kind: 'regle', key: `regle~c${out.length}`, itemId: verb.id, consigne: `${verb.inf} · ${TENSE_BY_ID[tense].label}`,
      before: tense === 'imperativ' ? `(${slot.person}) ` : `${slot.person} `, after: '', trou: true, fr: verb.fr,
      choices: shuffle([slot.expected, ...others], rng), accepted: slot.accepted, answer: slot.expected,
      source: { type: 'conj', verbId: verb.id, tense },
    })
  }
  return out
}

export async function loadRules(slotsFor: { gram: number; conj: number }, rng: Rng, now = new Date(), base: BarzaDB = db): Promise<JourEx[]> {
  const conj = await conjRules(slotsFor.conj, rng, now, base)
  // Langue sans verbes : la grammaire cochée prend les places de la conjugaison.
  const gram = await gramRules(slotsFor.gram ? slotsFor.gram + slotsFor.conj - conj.length : 0, rng, now, base)
  // Alternance grammaire / conjugaison.
  return Array.from({ length: Math.max(gram.length, conj.length) }, (_, i) => [gram[i], conj[i]]).flat().filter((x): x is JourEx => !!x)
}
