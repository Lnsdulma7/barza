import { tx } from '../src/engine/langs'
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import data from '../content/placement/test-positionnement.json'
import {
  avancementTest,
  checkPlacementTest,
  initialGoal,
  placementCore,
  placementContinuation,
  scorePlacement,
  shouldContinuePlacement,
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
  it('« Je ne sais pas » partout = B1 palier 1, plancher', () => {
    const a = Object.fromEntries(all.map((q) => [q.id, 'ne-sait-pas' as Outcome]))
    const r = scorePlacement(test_, a)
    expect(r.label).toBe('B1 · palier 1')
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
  it('B2 juste au seuil, 2 C1 sur 4 = B2 palier 3', () => {
    expect(scorePlacement(test_, answersFor({ B1: 12, B2: 8, C1: 2 })).label).toBe('B2 · palier 3')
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
    await savePlacement(scorePlacement(test_, answersFor({ B1: 12, B2: 5 })), db)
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

describe('test adaptatif (cœur + continuation)', () => {
  const core = placementCore(test_)
  const coreByLevel = (l: string) => core.blocks.flatMap((b) => b.questions).filter((q) => q.level === l).map((q) => q.id)

  /** Réponses sur le cœur seul : `ok` justes par niveau (sur 4, un par bloc), fausses ensuite. */
  function coreAnswers(ok: Partial<Record<string, number>>): Record<string, Outcome> {
    const out: Record<string, Outcome> = {}
    for (const level of ['B1', 'B2', 'C1']) {
      const ids = coreByLevel(level)
      ids.forEach((id, i) => (out[id] = i < (ok[level] ?? 0) ? 'juste' : 'faux'))
    }
    return out
  }

  it('le cœur garde une question par niveau et par bloc (12 questions)', () => {
    expect(core.blocks.every((b) => b.questions.length === 3)).toBe(true)
    expect(core.blocks.flatMap((b) => b.questions)).toHaveLength(12)
    const ids = new Set(all.map((q) => q.id))
    expect(core.blocks.flatMap((b) => b.questions).every((q) => ids.has(q.id))).toBe(true)
    expect(scorePlacement(core, coreAnswers({ B1: 4, B2: 4, C1: 4 })).level).toBe('C1')
  })

  it('la continuation couvre exactement les questions hors cœur (16 questions)', () => {
    const rest = placementContinuation(test_, core)
    const restIds = new Set(rest.blocks.flatMap((b) => b.questions.map((q) => q.id)))
    const coreIds = new Set(core.blocks.flatMap((b) => b.questions.map((q) => q.id)))
    expect(restIds.size).toBe(16)
    for (const id of restIds) expect(coreIds.has(id)).toBe(false)
    expect(restIds.size + coreIds.size).toBe(all.length)
  })

  it('on s’arrête sur un profil net : débutant ou B1 solide', () => {
    expect(scorePlacement(core, coreAnswers({ B1: 0 })).label).toBe('B1 · palier 1')
    expect(shouldContinuePlacement(scorePlacement(core, coreAnswers({ B1: 0 })))).toBe(false)
    expect(scorePlacement(core, coreAnswers({ B1: 3 })).label).toBe('B1 · palier 2')
    expect(shouldContinuePlacement(scorePlacement(core, coreAnswers({ B1: 3 })))).toBe(false)
  })

  it('on continue sur un profil avancé ou ambigu : B1 palier 3, ou B2/C1', () => {
    expect(scorePlacement(core, coreAnswers({ B1: 4, B2: 2 })).label).toBe('B1 · palier 3')
    expect(shouldContinuePlacement(scorePlacement(core, coreAnswers({ B1: 4, B2: 2 })))).toBe(true)
    expect(shouldContinuePlacement(scorePlacement(core, coreAnswers({ B1: 4, B2: 3, C1: 1 })))).toBe(true)
  })

  it('on s’arrête aussi sur un sans-faute : le cœur a déjà posé la seule question C1 de chaque bloc', () => {
    const perfect = scorePlacement(core, coreAnswers({ B1: 4, B2: 4, C1: 4 }))
    expect(perfect.level).toBe('C1')
    expect(perfect.correct).toBe(perfect.total)
    expect(shouldContinuePlacement(perfect)).toBe(false)
  })
})

describe('niveau ressenti et raisons (écran « avant le test »)', () => {
  it('mapping du niveau ressenti (1-3 → B1, 4 → B2, 5 → C1)', () => {
    expect([1, 2, 3].map((r) => startLevelFromRessenti(r as 1 | 2 | 3))).toEqual(['B1', 'B1', 'B1'])
    expect(startLevelFromRessenti(4)).toBe('B2')
    expect(startLevelFromRessenti(5)).toBe('C1')
  })

  it('le niveau de départ ne fait que réordonner les blocs du cœur, sans rien sauter ni changer le total', () => {
    for (const startLevel of ['B1', 'B2', 'C1'] as const) {
      const c = placementCore(test_, startLevel)
      expect(c.blocks.flatMap((b) => b.questions)).toHaveLength(12)
      for (const b of c.blocks) expect(b.questions[0].level).toBe(startLevel)
    }
    // Mêmes questions posées quel que soit le niveau de départ : seul l'ordre change.
    const ids = (t: PlacementTest) => new Set(t.blocks.flatMap((b) => b.questions.map((q) => q.id)))
    expect(ids(placementCore(test_, 'C1'))).toEqual(ids(placementCore(test_, 'B1')))
  })

  it('à niveau égal, préfère l’item dont le thème correspond à une raison choisie, sinon garde celui du milieu', () => {
    const withTheme: PlacementTest = {
      ...test_,
      blocks: [{
        id: 'b', title: { fr: 'B' }, questions: [
          { id: 'a', level: 'B1', skill: 's', instruction: { fr: '' }, ro: '', answer: 'x', distractors: ['y'] },
          { id: 'b', level: 'B1', skill: 's', instruction: { fr: '' }, ro: '', answer: 'x', distractors: ['y'] },
          { id: 'c', level: 'B1', skill: 's', instruction: { fr: '' }, ro: '', answer: 'x', distractors: ['y'] },
          { id: 'd', level: 'B1', skill: 's', instruction: { fr: '' }, ro: '', answer: 'x', distractors: ['y'], theme: ['travail'] },
        ] as PlacementQuestion[],
      }],
    }
    expect(placementCore(withTheme, 'B1', []).blocks[0].questions[0].id).toBe('b')
    expect(placementCore(withTheme, 'B1', ['voyage']).blocks[0].questions[0].id).toBe('b')
    expect(placementCore(withTheme, 'B1', ['travail']).blocks[0].questions[0].id).toBe('d')
  })
})

describe('niveau par bloc', () => {
  const q = (id: string, level: 'B1' | 'B2' | 'C1') => ({ id, level, skill: 's', ro: '', answer: 'a', distractors: ['b'], instruction: { fr: '' } }) as never
  const test = {
    version: 't', skills: { s: { fr: 's' } },
    blocks: [
      { id: 'vocab', title: { fr: 'v' }, questions: [q('v1', 'B1'), q('v2', 'B2'), q('v3', 'C1')] },
      { id: 'ecoute', title: { fr: 'e' }, audio: true, questions: [q('e1', 'B1'), q('e2', 'B2'), q('e3', 'C1')] },
      { id: 'grammaire', title: { fr: 'g' }, questions: [q('g1', 'B1'), q('g2', 'B2')] },
    ],
  } as never
  it('mesure chaque bloc avec les seuils du niveau global ; un bloc sans réponse est absent', async () => {
    const { niveauxParBloc } = await import('../src/engine/placement')
    const res = niveauxParBloc(test, { v1: 'juste', v2: 'juste', v3: 'faux', e1: 'faux', e2: 'faux', e3: 'faux' })
    expect(res).toEqual([{ id: 'vocab', level: 'B2' }, { id: 'ecoute', level: 'A2' }])
    expect(niveauxParBloc(test, { v1: 'juste', v2: 'juste', v3: 'juste' })).toEqual([{ id: 'vocab', level: 'C1' }])
    expect(niveauxParBloc(test, { g1: 'juste', g2: 'faux' })).toEqual([{ id: 'grammaire', level: 'B1' }])
  })
})

describe('jauge du test', () => {
  it('avance sans jamais reculer, cœur puis suite', () => {
    const valeurs = [
      ...Array.from({ length: 13 }, (_, i) => avancementTest(i, 12, 12, false)),
      ...Array.from({ length: 17 }, (_, i) => avancementTest(12 + i, 12, 28, true)),
    ]
    expect(valeurs[0]).toBe(0)
    expect(valeurs.at(-1)).toBe(1)
    expect([...valeurs].sort((a, b) => a - b)).toEqual(valeurs)
  })
})
