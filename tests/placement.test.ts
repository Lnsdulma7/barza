import { tx } from '../src/engine/langs'
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import data from '../content/placement/test-positionnement.json'
import {
  checkPlacementTest,
  initialGoal,
  nextQuestion,
  niveauxParBloc,
  placementLength,
  placementProgress,
  scorePlacement,
  shouldShowOnboarding,
  shuffledChoices,
  startLevelFromRessenti,
  ONBOARDING_VERSION,
  type Outcome,
  type PlacementQuestion,
  type PlacementTest,
} from '../src/engine/placement'
import { BarzaDB } from '../src/db/db'
import { finishOnboarding, needsOnboarding, saveDailyGoal, savePlacement } from '../src/db/onboarding'
import { exportAll } from '../src/db/backup-io'

const test_ = data as unknown as PlacementTest
const all = test_.blocks.flatMap((b) => b.questions)

/** Réponses : juste pour les niveaux listés, faux ailleurs. */
function answersFor(okLevels: Record<string, number>): Record<string, Outcome> {
  const seen: Record<string, number> = {}
  const out: Record<string, Outcome> = {}
  for (const q of all) {
    seen[q.level] = (seen[q.level] ?? 0) + 1
    out[q.id] = seen[q.level] <= (okLevels[q.level] ?? 0) ? 'juste' : 'faux'
  }
  return out
}

describe('contenu du test de positionnement', () => {
  it('a 4 blocs de 7 questions, sans problème de structure ni cédille', () => {
    expect(test_.blocks).toHaveLength(4)
    for (const b of test_.blocks) expect(b.questions).toHaveLength(7)
    expect(checkPlacementTest(test_)).toEqual([])
  })
  it('couvre B1, B2 et C1', () => {
    const n = (l: string) => all.filter((q) => q.level === l).length
    expect(n('B1')).toBe(12)
    expect(n('B2')).toBe(12)
    expect(n('C1')).toBe(4)
  })
  it('mélange les choix sans en perdre', () => {
    const q = all[0]
    const c = shuffledChoices(q, () => 0.3)
    expect([...c].sort()).toEqual([q.answer, ...q.distractors].sort())
  })
  it('rejette un thème inconnu', () => {
    const bad: PlacementTest = { ...test_, blocks: [{ ...test_.blocks[0], questions: [{ ...all[0], theme: ['voyages' as never] }] }] }
    expect(checkPlacementTest(bad)).toEqual([`${all[0].id} : thème inconnu « voyages »`])
  })
})

describe('niveau estimé', () => {
  it('tout juste = C1', () => {
    const r = scorePlacement(test_, answersFor({ B1: 99, B2: 99, C1: 99 }))
    expect(r.level).toBe('C1')
    expect(r.label).toBe('C1')
    expect(r.correct).toBe(28)
    expect(r.weaknesses).toEqual([])
  })
  it('« Je ne sais pas » partout = aucune bonne réponse : A1 palier 1, bilan « aucune »', () => {
    const a = Object.fromEntries(all.map((q) => [q.id, 'ne-sait-pas' as Outcome]))
    const r = scorePlacement(test_, a)
    expect(r.label).toBe('A1 · palier 1')
    expect(r.aucune).toBe(true)
    expect(r.correct).toBe(0)
    expect(r.total).toBe(28)
  })
  it('B1 solide, B2 à moitié = B1 palier 3', () => {
    expect(scorePlacement(test_, answersFor({ B1: 12, B2: 5 })).label).toBe('B1 · palier 3')
  })
  it('B1 à 75 %, peu de B2 = B1 palier 2', () => {
    expect(scorePlacement(test_, answersFor({ B1: 9, B2: 2 })).label).toBe('B1 · palier 2')
  })
  it('B1 et B2 solides, C1 raté = B2 palier 2', () => {
    expect(scorePlacement(test_, answersFor({ B1: 12, B2: 10 })).label).toBe('B2 · palier 2')
  })
  it('B2 juste au seuil, 2 C1 sur 4 = B2 palier 2', () => {
    expect(scorePlacement(test_, answersFor({ B1: 12, B2: 8, C1: 2 })).label).toBe('B2 · palier 2')
  })
  it('un bloc passé (pas de voix) ne compte ni juste ni faux', () => {
    const a = answersFor({ B1: 99, B2: 99, C1: 99 })
    for (const q of test_.blocks[3].questions) delete a[q.id]
    const r = scorePlacement(test_, a)
    expect(r.total).toBe(21)
    expect(r.skippedBlocks).toEqual(['ecoute'])
    expect(r.level).toBe('C1')
  })
  it('donne points forts et points à travailler par compétence', () => {
    const a = answersFor({ B1: 12, B2: 0 })
    const r = scorePlacement(test_, a)
    expect(r.strengths).toContain(tx(test_.skills['vocab-quotidien']))
    expect(r.weaknesses.length).toBeGreaterThan(0)
    expect(r.weaknesses.length).toBeLessThanOrEqual(3)
    // Le C1 raté n'est pas un point à travailler pour un B1.
    expect(r.weaknesses).not.toContain(tx(test_.skills['nuances-c1']))
  })
})

describe('premier lancement', () => {
  it('s’affiche tant qu’il n’est pas terminé', () => {
    expect(shouldShowOnboarding(undefined, false)).toBe(true)
    expect(shouldShowOnboarding({ onboarding: { version: ONBOARDING_VERSION } }, false)).toBe(false)
    expect(shouldShowOnboarding({}, true, 'proposer')).toBe(true)
    expect(shouldShowOnboarding({}, true, 'nouveaux')).toBe(false)
  })
  it('présélectionne 40, ou l’objectif actuel si on a déjà de la progression', () => {
    expect(initialGoal(200, false)).toBe(400)
    expect(initialGoal(200, true)).toBe(200)
    expect(initialGoal(330, true)).toBe(400)
  })

  it('ne touche jamais à la progression existante', async () => {
    const db = new BarzaDB('onboarding-test')
    await db.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 5, freezes: 1, dailyGoal: 20, accessory: 'mărțișor' })
    await db.settings.put({ id: 'me', sounds: false, vibrations: true, theme: 'sombre', speechRate: 0.8, retention: 0.9, reduceMotion: true, newPerDay: 10 })
    await db.cards.put({ id: 'voc.a.b#rec', itemId: 'voc.a.b', direction: 'rec', due: new Date('2026-12-12T08:00:00Z'), stability: 3.1, difficulty: 5, scheduledDays: 3, learningSteps: 0, reps: 2, lapses: 0, state: 2, leech: false, createdAt: new Date('2026-12-09T08:00:00Z') } as never)
    await db.reviewLog.add({ cardId: 'voc.a.b#rec', reviewedAt: new Date('2026-12-09T08:00:00Z'), rating: 3, stateBefore: 0, stabilityBefore: 0 } as never)
    const before = await exportAll('test', 'manual', db)

    expect(await needsOnboarding(db)).toBe(true)
    await saveDailyGoal(400, db)
    await savePlacement(scorePlacement(test_, answersFor({ B1: 12, B2: 5 })), 'ro', db)
    await finishOnboarding(db)
    expect(await needsOnboarding(db)).toBe(false)

    const after = await exportAll('test', 'manual', db)
    for (const k of ['cards', 'reviewLog', 'attempts', 'errors', 'xpLog', 'achievements', 'canDo', 'journal', 'settings'])
      expect(after.data[k], k).toEqual(before.data[k])
    const p = (after.data.profile as Record<string, unknown>[])[0]
    expect(p).toMatchObject({ streakDays: 5, freezes: 1, accessory: 'mărțișor', dailyGoal: 40, dailyGoalXp: 400 })
    expect(p.placement).toMatchObject({ label: 'B1 · palier 3' })
    db.close()
  })

  it('crée un profil complet sur une installation neuve', async () => {
    const db = new BarzaDB('onboarding-neuf')
    await saveDailyGoal(600, db)
    await finishOnboarding(db)
    expect(await db.profile.get('me')).toMatchObject({ rank: 'B1', streakDays: 0, dailyGoal: 60, dailyGoalXp: 600, onboarding: { version: ONBOARDING_VERSION } })
    db.close()
  })
})

/** Déroule le test : `juste` dit si l'apprenant réussit la question posée. */
function derouler(juste: (q: PlacementQuestion) => boolean, options: Parameters<typeof nextQuestion>[2] = {}) {
  const answers: Record<string, Outcome> = {}
  const posees: PlacementQuestion[] = []
  for (let s = nextQuestion(test_, answers, options); s; s = nextQuestion(test_, answers, options)) {
    posees.push(s.question)
    answers[s.question.id] = juste(s.question) ? 'juste' : 'faux'
  }
  return { answers, posees, blocs: (id: string) => posees.filter((q) => test_.blocks.find((b) => b.id === id)!.questions.includes(q)).length }
}

describe('salve unique de 10 questions', () => {
  it('pose 10 questions différentes, réparties 3, 3, 2, 2 entre les blocs', () => {
    const d = derouler(() => true)
    expect(new Set(d.posees.map((q) => q.id)).size).toBe(10)
    expect(['vocab', 'grammaire', 'verbes', 'ecoute'].map(d.blocs)).toEqual([3, 3, 2, 2])
    expect(placementLength(test_)).toBe(10)
  })
  it('sans voix, les 10 questions viennent des trois autres blocs', () => {
    const d = derouler(() => true, { audio: false })
    expect(['vocab', 'grammaire', 'verbes', 'ecoute'].map(d.blocs)).toEqual([4, 3, 3, 0])
    expect(scorePlacement(test_, d.answers).skippedBlocks).toEqual(['ecoute'])
  })
  it('monte quand on réussit, reste au plancher quand on échoue', () => {
    const tout = derouler(() => true)
    expect(scorePlacement(test_, tout.answers).level).toBe('C1')
    const rien = derouler(() => false)
    expect(scorePlacement(test_, rien.answers).label).toBe('A1 · palier 1')
    expect(rien.posees.every((q) => q.level === 'B1' || q === rien.posees[0])).toBe(true)
  })
  it('distingue B1 et B2 selon ce qui est réussi', () => {
    expect(scorePlacement(test_, derouler((q) => q.level === 'B1').answers).level).toBe('B1')
    expect(scorePlacement(test_, derouler((q) => q.level !== 'C1').answers).level).toBe('B2')
  })
  it('commence au niveau ressenti', () => {
    for (const startLevel of ['B1', 'B2', 'C1'] as const) expect(nextQuestion(test_, {}, { startLevel })!.question.level).toBe(startLevel)
  })
  it('à niveau égal, préfère le thème d’une raison choisie', () => {
    const q = (id: string, theme?: string[]) => ({ id, level: 'B1', skill: 's', instruction: { fr: '' }, ro: '', answer: 'x', distractors: ['y'], theme }) as PlacementQuestion
    const test: PlacementTest = { ...test_, blocks: [{ id: 'b', title: { fr: 'B' }, questions: [q('a'), q('b'), q('c'), q('d', ['travail'])] }] }
    expect(nextQuestion(test, {})!.question.id).toBe('b')
    expect(nextQuestion(test, {}, { raisons: ['travail'] })!.question.id).toBe('d')
  })
  it('reprend un test en pause sans perdre de réponse, même si la voix a disparu', () => {
    const d = derouler(() => true)
    const debut = Object.fromEntries(d.posees.slice(0, 9).map((q) => [q.id, d.answers[q.id]]))
    expect(nextQuestion(test_, debut)!.question).toBe(d.posees[9])
    expect(nextQuestion(test_, debut, { audio: false })).not.toBeNull()
    expect(placementProgress(test_, debut)).toBeCloseTo(0.9)
    expect(placementProgress(test_, debut, { audio: false })).toBeLessThan(1)
    expect(placementProgress(test_, d.answers)).toBe(1)
  })
})

describe('niveau par bloc', () => {
  it('jamais au-dessus de la plus difficile réussie ; aucune réussite = sous le plancher ; bloc sans réponse absent', () => {
    const d = derouler((q) => q.level === 'B1', { audio: false })
    const blocs = niveauxParBloc(test_, d.answers)
    expect(blocs.map((b) => b.id)).toEqual(['vocab', 'grammaire', 'verbes'])
    expect(blocs.every((b) => b.level === 'B1' || b.level === 'A2')).toBe(true)
    expect(niveauxParBloc(test_, derouler(() => false).answers).every((b) => b.level === 'A2')).toBe(true)
  })
})
