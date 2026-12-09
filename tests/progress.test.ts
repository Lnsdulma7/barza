import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import pack from '../content/packs/core.b1.famille-quotidien.json'
import goalsFile from '../content/cecr/objectifs-cecr.json'
import type { Pack } from '../src/engine/content-types'
import { indexItems, type CardItem } from '../src/engine/packs'
import { newCard, Rating, State, type Grade, type ReviewLogEntry, type StoredCard } from '../src/engine/srs'
import { buildQuestion, seededRng, themeSlugs } from '../src/engine/quiz'
import {
  cardsByState, classifyError, clozeFormKey, goalDays, groupErrors, isChecked, levelProgress, newlyMet, periodStart,
  retention, reviewBars, successRate, themeMastery, toggleState, validateCanDo, wordsSeen,
  type AttemptLike, type CanDoGoal, type CanDoState,
} from '../src/engine/progress'
import { BarzaDB } from '../src/db/db'
import { recordQuizAnswer } from '../src/db/quiz-data'
import { syncCanDo, toggleCanDo } from '../src/db/progress-data'
import { syncEmbeddedPacks } from '../src/db/reviews'
import { buildBackup, parseBackup } from '../src/db/backup'

const P = pack as unknown as Pack
const items = indexItems([P])
const item = (id: string) => items.get(id) as CardItem
const goals = goalsFile.goals as CanDoGoal[]
const now = new Date('2026-12-10T10:00:00')
const DAY = 86_400_000
const at = (daysAgo: number, h = 9) => {
  const d = new Date(now)
  d.setDate(d.getDate() - daysAgo)
  d.setHours(h, 0, 0, 0)
  return d
}
const mastered = (id: string): StoredCard => ({ ...newCard(id, 'ro-fr', now), state: State.Review, reps: 5, stability: 30, due: new Date(now.getTime() + 10 * DAY) })

describe('statistiques (M1)', () => {
  const log: ReviewLogEntry[] = ([
    { cardId: 'a#ro-fr', reviewedAt: at(0), rating: Rating.Good, stateBefore: State.Review },
    { cardId: 'a#ro-fr', reviewedAt: at(0, 10), rating: Rating.Good, stateBefore: State.Learning },
    { cardId: 'b#ro-fr', reviewedAt: at(0), rating: Rating.Again, stateBefore: State.Review },
    { cardId: 'c#ro-fr', reviewedAt: at(2), rating: Rating.Hard, stateBefore: State.Review },
    { cardId: 'd#ro-fr', reviewedAt: at(40), rating: Rating.Good, stateBefore: State.New },
  ]).map((l) => ({ ...l, rating: l.rating as Grade, stabilityBefore: 0 }))

  it('compte les cartes distinctes révisées par jour, comme l’objectif du jour', () => {
    const bars = reviewBars(log, '7j', 2, now)
    expect(bars).toHaveLength(7)
    expect(bars[6].count).toBe(2) // a (deux fois) + b
    expect(bars[6].goalReached).toBe(true)
    expect(bars[4].count).toBe(1)
    expect(goalDays(bars)).toBe(1)
    expect(bars.map((b) => b.label).join('')).toBe('VSDLMMJ') // 10/12/2026 est un jeudi
    expect(reviewBars(log, '30j', 2, now)).toHaveLength(30)
  })

  it('regroupe « Tout » par semaine depuis la première révision', () => {
    const bars = reviewBars(log, 'tout', 2, now)
    expect(bars.length).toBeGreaterThanOrEqual(6)
    expect(bars.reduce((n, b) => n + b.count, 0)).toBe(4)
    expect(bars[0].start.getDay()).toBe(1)
    expect(reviewBars([], 'tout', 20, now)).toHaveLength(1)
  })

  it('calcule la rétention sur les seules cartes arrivées à échéance', () => {
    expect(retention(log)).toBeCloseTo(2 / 3)
    expect(retention(log, periodStart('7j', now))).toBeCloseTo(2 / 3)
    expect(retention(log, new Date(now.getTime() + DAY))).toBeUndefined()
  })

  it('calcule le taux de réussite des quiz sur la période', () => {
    const a = [{ correct: true, at: at(1) }, { correct: false, at: at(1) }, { correct: false, at: at(20) }]
    expect(successRate(a, periodStart('7j', now))).toBe(0.5)
    expect(successRate(a)).toBeCloseTo(1 / 3)
    expect(successRate([])).toBeUndefined()
  })

  it('compte les mots par état et les mots vus', () => {
    const live = new Set(['x', 'y', 'z', 'w'])
    const cards = [
      newCard('x', 'ro-fr', now),
      mastered('y'),
      { ...mastered('z'), stability: 3 },
      { ...mastered('w'), suspended: true },
      mastered('retiré'),
    ]
    expect(cardsByState(cards, live, now)).toEqual({ nouvelles: 1, enCours: 1, maitrisees: 1, suspendues: 1 })
    expect(wordsSeen(cards, live)).toBe(3)
  })
})

describe('journal d’erreurs (M3)', () => {
  it('reconnaît la forme fléchie travaillée par la phrase à trous', () => {
    expect(clozeFormKey(item('voc.famille.socru'))).toBe('sgDef')
    expect(clozeFormKey(item('voc.repas.gustos'))).toBe('f')
  })

  it('range chaque erreur dans un seul point, par priorité', () => {
    expect(classifyError(item('voc.famille.socru'), 'trous', 'presque').id).toBe('diacritiques')
    expect(classifyError(item('voc.famille.socru'), 'trous', 'faux').label).toBe('Article défini collé au nom')
    expect(classifyError(item('voc.repas.gustos'), 'trous', 'faux').id).toBe('forme:accord-adjectif')
    expect(classifyError(item('voc.famille.se-casatori'), 'taper', 'faux').label).toBe('Verbes pronominaux')
    // Un QCM raté est une erreur de sens : vocabulaire du thème, même sur un verbe pronominal.
    expect(classifyError(item('voc.famille.se-casatori'), 'qcm-ro-fr', 'faux').label).toBe('Vocabulaire · Famille')
    expect(classifyError(item('exp.transport.am-pierdut-rutiera'), 'ordre', 'faux').id).toBe('ordre')
  })

  it('garde le point le plus précis pour un pluriel à alternance', () => {
    const alt = [...items.values()].find((it) => clozeFormKey(it) === 'pl' && it.tags.includes('gram:alternance-vocalique'))
    if (alt) expect(classifyError(alt, 'trous', 'faux').id).toBe('gram:alternance-vocalique')
    const plain = [...items.values()].find((it) => clozeFormKey(it) === 'pl' && !it.tags.some((t) => t.startsWith('gram:')))!
    expect(classifyError(plain, 'trous', 'faux').id).toBe('forme:pluriel')
  })

  it('regroupe, compte, donne des exemples et filtre par période', () => {
    const attempts: AttemptLike[] = [
      { itemId: 'voc.famille.socru', exercise: 'trous', correct: false, answer: 'socru', expected: 'Socrul', verdict: 'faux', at: at(1) },
      { itemId: 'voc.famille.soacra', exercise: 'trous', correct: false, answer: 'soacra', verdict: 'faux', at: at(2) },
      { itemId: 'voc.famille.socru', exercise: 'taper', correct: true, answer: 'socru', verdict: 'juste', at: at(1) },
      { itemId: 'voc.famille.socru', exercise: 'taper', correct: true, answer: 'socrul', verdict: 'presque', at: at(1) },
      { itemId: 'voc.famille.se-casatori', exercise: 'qcm-ro-fr', correct: false, answer: 'divorcer', at: at(40) },
      { itemId: 'inconnu', exercise: 'taper', correct: false, at: at(1) },
    ]
    const g = groupErrors(attempts, items, periodStart('30j', now))
    expect(g.map((x) => x.id)).toEqual(['forme:article-defini', 'diacritiques'])
    expect(g[0].count).toBe(2)
    expect(g[0].itemIds).toEqual(['voc.famille.socru', 'voc.famille.soacra'])
    expect(g[0].examples[0]).toEqual({ wrong: 'socru', right: 'Socrul' })
    expect(g[0].examples).toHaveLength(2) // la 2e réponse attendue est retrouvée depuis le pack
    expect(g[0].kinds).toEqual(['trous'])
    const all = groupErrors(attempts, items)
    expect(all.at(-1)!.id).toBe('vocab:famille') // le vocabulaire passe après la grammaire
  })

  it('enregistre le verdict et la réponse attendue de chaque réponse de quiz', async () => {
    const base = new BarzaDB('progress-attempts-' + Math.random())
    const q = buildQuestion(item('voc.famille.socru'), 'taper', [...items.values()] as CardItem[], seededRng(1), 'k')
    await recordQuizAnswer(q, 'presque', 'socrul', now, base)
    const [a] = await base.attempts.toArray()
    expect(a).toMatchObject({ verdict: 'presque', expected: q.answer, correct: true })
    expect(groupErrors([a], items)[0].id).toBe('diacritiques')
  })
})

describe('objectifs CECR (M2)', () => {
  it('le fichier d’objectifs est valide (IDs, niveaux, thèmes des critères)', () => {
    expect(validateCanDo(goals, new Set(themeSlugs(items.values() as Iterable<CardItem>)))).toEqual([])
    expect(levelProgress(goals, new Map(), 'B1').total).toBe(24)
    expect(levelProgress(goals, new Map(), 'B2').total).toBe(28)
    expect(levelProgress(goals, new Map(), 'C1').total).toBe(26)
    expect(validateCanDo([{ id: 'cando.b1.x', level: 'B1', skill: 'ecrit', text: 'Savoir…', auto: { kind: 'theme', theme: 'lune', ratio: 0.8 } }], new Set())).toHaveLength(2)
  })

  it('l’app coche quand le thème est maîtrisé, sans jamais recocher ce que j’ai décoché', () => {
    const fam = [...items.values()].filter((it) => it.tags.includes('theme:famille'))
    const cards = fam.map((it) => mastered(it.id))
    expect(themeMastery('famille', items, cards, now)).toBe(1)
    expect(newlyMet(goals, new Map(), items, cards, now)).toEqual(['cando.b1.presenter-famille'])
    const half = cards.map((c, i) => (i % 2 ? { ...c, stability: 2 } : c))
    expect(newlyMet(goals, new Map(), items, half, now)).toEqual([])
    const off = new Map<string, CanDoState>([['cando.b1.presenter-famille', { id: 'cando.b1.presenter-famille', at: now, by: 'moi', off: true }]])
    expect(newlyMet(goals, off, items, cards, now)).toEqual([])
  })

  it('je coche et décoche moi-même', () => {
    const on = toggleState(undefined, 'g', now)
    expect(isChecked(on)).toBe(true)
    const off = toggleState({ id: 'g', at: now, by: 'app' }, 'g', now)
    expect(off).toMatchObject({ by: 'moi', off: true })
    expect(isChecked(off)).toBe(false)
    expect(isChecked({ id: 'g', at: now })).toBe(true) // entrée sans `by` (ancienne sauvegarde)
  })

  it('en base : coche de l’app gardée même si un mot est oublié ensuite, et sauvegarde complète', async () => {
    const base = new BarzaDB('progress-cando-' + Math.random())
    await syncEmbeddedPacks([P], base, now)
    const fam = (await base.cards.toArray()).filter((c) => item(c.itemId)?.tags.includes('theme:famille'))
    await base.cards.bulkPut(fam.map((c) => ({ ...c, state: State.Review, reps: 5, stability: 30, due: new Date(now.getTime() + 9 * DAY) })))
    expect(await syncCanDo(goals, now, base)).toEqual(['cando.b1.presenter-famille'])
    expect(await syncCanDo(goals, now, base)).toEqual([])
    // Un mot oublié ensuite : la coche reste (rien de culpabilisant).
    await base.cards.put({ ...fam[0], stability: 1, lapses: 1 })
    expect(await syncCanDo(goals, now, base)).toEqual([])
    expect((await base.canDo.get('cando.b1.presenter-famille'))?.by).toBe('app')
    // Je décoche : l'app ne recoche pas.
    await toggleCanDo('cando.b1.presenter-famille', now, base)
    await base.cards.put({ ...fam[0], stability: 30 })
    expect(await syncCanDo(goals, now, base)).toEqual([])
    await toggleCanDo('cando.b1.raconter-passe', now, base)
    // Les champs by/off passent dans la sauvegarde exportée puis réimportée.
    const backup = await buildBackup({ canDo: await base.canDo.toArray() }, { appVersion: 'test', now })
    const parsed = await parseBackup(JSON.stringify(backup))
    const rows = (parsed.data.canDo as CanDoState[]).sort((a, b) => a.id.localeCompare(b.id))
    expect(rows).toMatchObject([
      { id: 'cando.b1.presenter-famille', by: 'moi', off: true },
      { id: 'cando.b1.raconter-passe', by: 'moi' },
    ])
    expect(rows[0].at).toBeInstanceOf(Date)
  })
})
