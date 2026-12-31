import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import dataEs from '../content/placement/test-positionnement.es.json'
import {
  checkPlacementTest,
  inUiLang,
  levelsOfTest,
  niveauxParBloc,
  normalizePlacementTest,
  nextQuestion,
  scorePlacement,
  startLevelFromRessenti,
  type Outcome,
  type PlacementTest,
} from '../src/engine/placement'

const test_: PlacementTest = normalizePlacementTest(dataEs)
const all = test_.blocks.flatMap((b) => b.questions)

/** Réponses : juste pour les n premières questions de chaque niveau listé, faux ailleurs. */
function answersFor(okByLevel: Record<string, number>): Record<string, Outcome> {
  const seen: Record<string, number> = {}
  const out: Record<string, Outcome> = {}
  for (const q of all) {
    seen[q.level] = (seen[q.level] ?? 0) + 1
    out[q.id] = seen[q.level] <= (okByLevel[q.level] ?? 0) ? 'juste' : 'faux'
  }
  return out
}

describe('test de positionnement anglais, interface en anglais', () => {
  const en = inUiLang(test_, 'en')
  it('propose des choix en anglais, sans trace de français, et sans phrase d’aide', () => {
    for (const q of en.blocks.flatMap((b) => b.questions)) {
      expect(q.fr, q.id).toBeUndefined()
      if (!q.answerEn) continue
      for (const c of [q.answer, ...q.distractors]) expect(/\b(le|la|les|une|du|des)\b/i.test(c), `${q.id} : ${c}`).toBe(false)
    }
  })
  it('ne trahit jamais la réponse anglaise dans la phrase', () => {
    for (const q of en.blocks.flatMap((b) => b.questions)) {
      if (q.ro.includes('____')) continue
      expect(q.ro.toLowerCase().includes(q.answer.toLowerCase()), q.id).toBe(false)
    }
  })
  it('laisse le test inchangé pour une autre langue d’interface', () => {
    expect(inUiLang(test_, 'fr')).toBe(test_)
  })
})

describe('test de positionnement anglais', () => {
  it('a 4 blocs de 12 questions, de A1 à B2, sans problème de structure', () => {
    expect(test_.blocks).toHaveLength(4)
    for (const b of test_.blocks) expect(b.questions).toHaveLength(12)
    expect(levelsOfTest(test_)).toEqual(['A1', 'A2', 'B1', 'B2'])
    expect(checkPlacementTest(test_)).toEqual([])
  })
  it('ne trahit jamais la réponse dans la phrase ou sa traduction', () => {
    for (const q of all) {
      const shown = `${q.ro} ${q.fr ?? ''}`.toLowerCase()
      if (q.ro.includes('____')) continue
      expect(shown.includes(q.answer.toLowerCase()), q.id).toBe(false)
    }
  })
  it('pose 10 questions, réparties 3, 3, 2, 2, et commence au plus bas si le niveau de départ est absent', () => {
    const answers: Record<string, Outcome> = {}
    const blocs: string[] = []
    for (let n = nextQuestion(test_, answers); n; n = nextQuestion(test_, answers)) {
      blocs.push(n.block.id)
      answers[n.question.id] = 'juste'
    }
    expect(test_.blocks.map((b) => blocs.filter((id) => id === b.id).length)).toEqual([3, 3, 2, 2])
    expect(scorePlacement(test_, answers).level).toBe('B2')
    expect(nextQuestion(test_, {}, { startLevel: 'C1' })!.question.level).toBe('A1')
  })
  it('mappe le niveau ressenti vers A1-B2 pour l’anglais, B1-C1 pour le roumain', () => {
    expect([1, 2, 3, 4, 5].map((r) => startLevelFromRessenti(r as 1, 'en'))).toEqual(['A1', 'A2', 'B1', 'B2', 'B2'])
    expect([1, 3, 4, 5].map((r) => startLevelFromRessenti(r as 1))).toEqual(['B1', 'B1', 'B2', 'C1'])
  })
})

describe('niveau estimé en anglais', () => {
  it('tout faux : A1 palier 1', () => {
    const r = scorePlacement(test_, answersFor({}))
    expect(r.level).toBe('A1')
    expect(r.tier).toBe(1)
  })
  it('A1 maîtrisé seulement : A1 palier 2', () => {
    const r = scorePlacement(test_, answersFor({ A1: 12 }))
    expect(r.level).toBe('A1')
    expect(r.tier).toBe(2)
  })
  it('A1 et A2 maîtrisés : A2', () => {
    const r = scorePlacement(test_, answersFor({ A1: 12, A2: 12 }))
    expect(r.level).toBe('A2')
  })
  it('tout juste jusqu’au B1 : B1 ; tout juste : B2 sans palier', () => {
    expect(scorePlacement(test_, answersFor({ A1: 12, A2: 12, B1: 12 })).level).toBe('B1')
    const top = scorePlacement(test_, answersFor({ A1: 12, A2: 12, B1: 12, B2: 12 }))
    expect(top.level).toBe('B2')
    expect(top.tier).toBeUndefined()
  })
  it('un niveau haut réussi sans les bases ne compte pas', () => {
    expect(scorePlacement(test_, answersFor({ B2: 12 })).level).toBe('A1')
  })
  it('niveau par bloc : A1 au plancher, jamais en dessous', () => {
    const blocs = niveauxParBloc(test_, answersFor({}))
    expect(blocs.map((b) => b.level)).toEqual(['A1', 'A1', 'A1', 'A1'])
  })
})

describe('niveau estimé par langue apprise', () => {
  const r = (level: string) => ({ level, at: new Date('2026-12-23T10:00:00Z') })
  it('range chaque langue à part sans écraser l’autre', async () => {
    const { placementFor, withPlacement } = await import('../src/engine/placement')
    let p = withPlacement({}, 'ro', r('B2'))
    p = withPlacement(p, 'en', r('A2'))
    expect(placementFor(p, 'ro')?.level).toBe('B2')
    expect(placementFor(p, 'en')?.level).toBe('A2')
    expect(placementFor(p, 'it')).toBeUndefined()
  })
  it('migration : un ancien A1/A2 passe sous l’anglais, B1 et plus restent au roumain', async () => {
    const { migratePlacement } = await import('../src/engine/placement')
    const vieux = migratePlacement<import('../src/engine/placement').PlacementHolder>({ placement: r('A2') })
    expect(vieux.placement).toBeUndefined()
    expect(vieux.placementLangs?.en.level).toBe('A2')
    const ro = { placement: r('B1') }
    expect(migratePlacement(ro)).toBe(ro)
    // Un B2 anglais est reconnu à ses blocs ou aux libellés de ses compétences ; un B2 roumain reste au roumain.
    const enB2 = migratePlacement<import('../src/engine/placement').PlacementHolder>({ placement: { ...r('B2'), blocs: [{ id: 'vocab', level: 'B2' }, { id: 'expressions', level: 'B1' }] } as never })
    expect(enB2.placement).toBeUndefined()
    expect(enB2.placementLangs?.en.level).toBe('B2')
    const parLibelle = migratePlacement<import('../src/engine/placement').PlacementHolder>({ placement: { ...r('B1'), strengths: ['Basic grammar (be, have, present, past)'] } as never })
    expect(parLibelle.placementLangs?.en.level).toBe('B1')
    const roB2 = { placement: { ...r('B2'), blocs: [{ id: 'vocab', level: 'B2' }, { id: 'verbes', level: 'B1' }], weaknesses: ['Subjonctif, conditionnel et imparfait'] } as never }
    expect(migratePlacement(roB2)).toBe(roB2)
    expect(migratePlacement({})).toEqual({})
  })
  it('savePlacement et le chargement de la base : l’anglais garde le roumain, la migration est rejouable', async () => {
    const { BarzaDB } = await import('../src/db/db')
    const { savePlacement } = await import('../src/db/onboarding')
    const db = new BarzaDB('niveau-par-langue-test')
    await db.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 5, freezes: 1, dailyGoal: 20, placement: r('B1') } as never)
    await savePlacement(scorePlacement(test_, answersFor({ A1: 12 })), 'en', db)
    const p = await db.profile.get('me')
    expect(p?.placement?.level).toBe('B1')
    expect(p?.placementLangs?.en.level).toBeDefined()
    expect(p?.streakDays).toBe(5)
    await db.delete()
  })
  it('ouverture de la base : un ancien A2 quitte le roumain, le reste du profil est intact, et une 2e ouverture ne change rien', async () => {
    const { BarzaDB } = await import('../src/db/db')
    const nom = 'niveau-par-langue-ready'
    const avant = new BarzaDB(nom)
    await avant.open()
    await avant.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 7, freezes: 2, dailyGoal: 20, wish: 'x', placement: r('A2') } as never)
    avant.close()
    const ouverte = new BarzaDB(nom)
    await ouverte.open()
    const p = await ouverte.profile.get('me')
    expect(p?.placement).toBeUndefined()
    expect(p?.placementLangs?.en.level).toBe('A2')
    expect(p).toMatchObject({ streakDays: 7, freezes: 2, wish: 'x', rank: 'B1' })
    ouverte.close()
    const encore = new BarzaDB(nom)
    await encore.open()
    expect(await encore.profile.get('me')).toEqual(p)
    await encore.delete()
  })
  it('import d’une ancienne sauvegarde : le niveau A2 est rangé sous l’anglais', async () => {
    const { BarzaDB } = await import('../src/db/db')
    const { exportAll, importAll } = await import('../src/db/backup-io')
    const src = new BarzaDB('niveau-par-langue-src')
    await src.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 3, freezes: 0, dailyGoal: 20, placement: r('A1') } as never)
    // Sauvegarde faite avant le rangement par langue : on écrit l'ancien champ à la main.
    const ancienne = await exportAll('test', 'manual', src)
    const cible = new BarzaDB('niveau-par-langue-dst')
    await cible.open()
    await importAll(JSON.stringify(ancienne), cible)
    const p = await cible.profile.get('me')
    expect(p?.placement).toBeUndefined()
    expect(p?.placementLangs?.en.level).toBe('A1')
    await src.delete()
    await cible.delete()
  })
})

describe('test en pause', () => {
  it('ne reprend que les réponses du test de la langue apprise', async () => {
    const { pauseOf, placementOf } = await import('../src/ui/onboarding/placement-data')
    const idEn = (await placementOf('en')).blocks[0].questions[0].id
    const idRo = (await placementOf('ro')).blocks[0].questions[0].id
    const pause = { [idEn]: 'juste', [idRo]: 'faux' } as Record<string, Outcome>
    expect(Object.keys(await pauseOf('en', pause))).toEqual([idEn])
    expect(Object.keys(await pauseOf('ro', pause))).toEqual([idRo])
    expect(await pauseOf('en', undefined)).toEqual({})
  })
})
