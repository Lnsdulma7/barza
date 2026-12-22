import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import type { Pack, VerbItem } from '../src/engine/content-types'
import {
  answerBoss, bossProgress, bossPrompts, choiceExercisesOf, choiceQuestion, conjSkillId, duePairs, filterVerbs, gradeForm,
  masteredTenses, pickTables, randomPrompt, searchVerbs, slots, startBoss, tableRating, TENSES, tensesOf, verbOfDay, verbsOf,
  BOSS_SIZE, PERSONS,
} from '../src/engine/conj'
import { bossEnd } from '../src/engine/boss-fight'
import { seededRng } from '../src/engine/quiz'
import { newSkill, reviewSkill, Rating, type Skill } from '../src/engine/skills'
import { BarzaDB } from '../src/db/db'
import { recordForm, recordTable } from '../src/db/conj-data'
import { groupErrors } from '../src/engine/progress'

const pack = JSON.parse(readFileSync('content/packs/core.b1.conjugaisons-1.json', 'utf8')) as Pack
const verbs = verbsOf([pack])
const V = (slug: string) => verbs.find((v) => v.id === `verb.conj.${slug}`)!
const now = new Date('2026-12-10T09:00:00Z')

describe('pack de conjugaisons', () => {
  it('a 60 verbes et 42 phrases « choix du temps »', () => {
    expect(verbs).toHaveLength(60)
    expect(choiceExercisesOf([pack])).toHaveLength(42)
  })

  it('chaque temps a 6 personnes (2 + 2 pour l’impératif) et des formes non vides', () => {
    for (const v of verbs) {
      for (const t of tensesOf(v)) {
        const s = slots(v, t)
        expect(s.length, `${v.inf} ${t}`).toBe(t === 'imperativ' ? 4 : 6)
        for (const c of s) expect(c.expected.trim(), `${v.inf} ${t}`).not.toBe('')
      }
      expect(tensesOf(v).length).toBeGreaterThanOrEqual(6)
      for (const k of Object.keys(v.forms).filter((k) => k.startsWith('alt.'))) expect((v.forms[k] as string[]).length).toBe(6)
    }
  })

  it('chaque phrase a sa bonne réponse parmi les choix, et un verbe existant', () => {
    for (const ex of choiceExercisesOf([pack])) {
      expect(ex.options, ex.id).toContain(ex.accept['1'][0])
      expect(new Set(ex.options).size, ex.id).toBe(ex.options!.length)
      expect(verbs.some((v) => ex.see?.includes(v.id)), ex.id).toBe(true)
      expect(ex.prompt.split('{{1}}')).toHaveLength(2)
    }
  })
})

describe('tableaux et correction', () => {
  it('accepte les trois formes du futur et les variantes listées', () => {
    const f = slots(V('merge'), 'viitor')[0]
    expect(f.expected).toBe('voi merge')
    expect(f.accepted).toEqual(['voi merge', 'o să merg', 'am să merg'])
    expect(slots(V('fi'), 'prezent')[2].accepted).toEqual(['este', 'e'])
    expect(slots(V('vrea'), 'imperfect')[0].accepted).toEqual(['voiam', 'vream', 'vroiam'])
  })

  it('l’impératif donne tu, voi, puis les formes négatives', () => {
    expect(slots(V('face'), 'imperativ').map((s) => [s.person, s.expected])).toEqual([
      ['tu', 'fă'], ['voi', 'faceți'], ['tu (négatif)', 'nu face'], ['voi (négatif)', 'nu faceți'],
    ])
    expect(tensesOf(V('putea'))).not.toContain('imperativ')
  })

  it('corrige une forme : pronom toléré, diacritiques manquants = presque', () => {
    expect(gradeForm('mergeam', ['mergeam'])).toBe('juste')
    expect(gradeForm('Eu mergeam', ['mergeam'])).toBe('juste')
    expect(gradeForm('voi merge', ['voi merge'])).toBe('juste')
    expect(gradeForm('sa mearga', ['să meargă'])).toBe('presque')
    expect(gradeForm('mergea', ['mergeam'])).toBe('faux')
    expect(gradeForm('', ['mergeam'])).toBe('faux')
  })

  it('note un tableau : une faute → À revoir, diacritiques seuls → Difficile, tout juste → Bien', () => {
    expect(tableRating(['juste', 'juste', 'faux'])).toBe(Rating.Again)
    expect(tableRating(['juste', 'presque'])).toBe(Rating.Hard)
    expect(tableRating(['juste', 'juste'])).toBe(Rating.Good)
  })
})

describe('sélection et suivi', () => {
  it('filtre les irréguliers et les groupes -ez / -esc', () => {
    expect(filterVerbs(verbs, 'irreguliers').map((v) => v.inf)).toEqual(
      expect.arrayContaining(['a fi', 'a avea', 'a vrea', 'a lua', 'a da', 'a sta', 'a bea', 'a ști']),
    )
    expect(filterVerbs(verbs, 'irreguliers')).toHaveLength(8)
    const ez = filterVerbs(verbs, 'ez-esc').map((v) => v.inf)
    expect(ez).toContain('a lucra')
    expect(ez).toContain('a hotărî')
    expect(ez).not.toContain('a merge')
  })

  it('choisit d’abord les couples non maîtrisés, sans dépasser le nombre demandé', () => {
    const mastered = { ...newSkill('conj', V('merge').id, now, 'prezent'), state: 2, stability: 40 } as Skill
    const skills = new Map([[mastered.id, mastered]])
    const t = pickTables({ verbs: [V('merge')], tenses: ['prezent', 'imperfect'], count: 2, skills, now, rng: seededRng(1) })
    expect(t).toEqual([{ verbId: V('merge').id, tense: 'imperfect' }, { verbId: V('merge').id, tense: 'prezent' }])
    expect(pickTables({ verbs, tenses: ['prezent'], count: 5, skills, now, rng: seededRng(2) })).toHaveLength(5)
  })

  it('liste les couples dus, les plus en retard d’abord, et compte les temps maîtrisés', () => {
    const a = reviewSkill(newSkill('conj', 'verb.conj.merge', new Date('2026-12-01'), 'prezent'), Rating.Again, new Date('2026-12-01'))
    const b = reviewSkill(newSkill('conj', 'verb.conj.face', new Date('2026-12-05'), 'imperfect'), Rating.Again, new Date('2026-12-05'))
    const fresh = newSkill('conj', 'verb.conj.da', now, 'prezent')
    expect(duePairs([b, fresh, a], now)).toEqual([{ verbId: 'verb.conj.merge', tense: 'prezent' }, { verbId: 'verb.conj.face', tense: 'imperfect' }])
    const m = { ...newSkill('conj', V('merge').id, now, 'conjunctiv'), state: 2, stability: 30 } as Skill
    expect(masteredTenses(V('merge'), new Map([[m.id, m]]))).toBe(1)
  })

  it('le boss se débloque à 80 % des couples irréguliers réussis', () => {
    const boss = verbs.filter((v) => v.boss)
    const ok = boss.flatMap((v) => ['prezent', 'perfectCompus'].map((t) => ({ ...newSkill('conj', v.id, now, t), lastRating: Rating.Good }) as Skill))
    const skills = new Map(ok.map((s) => [s.id, s]))
    expect(bossProgress(verbs, skills)).toBe(1)
    for (const s of ok.slice(0, 4)) skills.set(s.id, { ...s, lastRating: Rating.Again })
    expect(bossProgress(verbs, skills)).toBe(0.75)
  })
})

describe('sprint, roulette, boss, choix du temps', () => {
  it('tire des questions valides', () => {
    const rng = seededRng(3)
    for (let i = 0; i < 50; i++) {
      const p = randomPrompt(verbs, ['imperativ', 'conjunctiv'], rng)
      expect(['imperativ', 'conjunctiv']).toContain(p.tense)
      expect(p.accepted).toContain(p.expected)
    }
  })

  it('le boss pose 20 formes sur les irréguliers ; il suit la règle des écus et des vies', () => {
    const qs = bossPrompts(verbs, seededRng(4))
    expect(qs).toHaveLength(BOSS_SIZE)
    expect(qs.every((q) => V(q.verbId.slice(10)).boss && ['prezent', 'perfectCompus'].includes(q.tense))).toBe(true)
    let s = startBoss()
    // « Presque juste » fait vibrer l'écu sans le briser ; une erreur n'abîme pas le boss.
    expect(answerBoss(s, 'presque')).toMatchObject({ hit: 'ecu-vibre', fight: { shields: 3, life: 7, asked: 1 } })
    s = answerBoss(s, 'faux', { heartsLeft: 4 }).fight
    expect(s).toMatchObject({ shields: 3, errors: 1, asked: 1, down: false })
    for (let i = 0; i < 3; i++) s = answerBoss(s, 'juste').fight
    expect(s).toMatchObject({ shields: 0, life: 7 })
    for (let i = 0; i < 7; i++) s = answerBoss(s, i % 2 ? 'presque' : 'juste').fight
    expect(bossEnd(s, 20)).toBe('gagne')
  })

  it('une phrase à choix met la bonne réponse parmi les choix, avec majuscule en début de phrase', () => {
    const ex = choiceExercisesOf([pack]).find((e) => e.id === 'ex.conj.imperatif-01')!
    const q = choiceQuestion(ex, seededRng(5))
    expect(q.options[q.answerIndex]).toBe('Veniți')
    expect(q.options).toHaveLength(4)
    expect(q.tense).toBe('imperativ')
    const fut = choiceQuestion(choiceExercisesOf([pack]).find((e) => e.id === 'ex.conj.futur-01')!, seededRng(6))
    expect(fut.options[fut.answerIndex]).toBe('o să plec')
    expect(fut.accepted).toContain('voi pleca')
  })

  it('verbe du jour stable dans la journée, recherche sans diacritiques', () => {
    expect(verbOfDay(verbs, new Date('2026-12-10T06:00:00'))).toBe(verbOfDay(verbs, new Date('2026-12-10T22:00:00')))
    expect(searchVerbs(verbs, 'sti')[0].inf).toBe('a ști')
    expect(searchVerbs(verbs, 'acheter').map((v) => v.inf)).toEqual(['a cumpăra'])
  })
})

describe('enregistrement en base', () => {
  it('un tableau crée ou met à jour le suivi et journalise les erreurs par temps', async () => {
    const db = new BarzaDB('t-conj-table')
    const v = V('merge')
    const cells = slots(v, 'imperfect')
    const answers = ['mergeam', 'mergeai', 'mergea', 'mergeam', 'mergeați', 'mergeam']
    const verdicts = answers.map((a, i) => gradeForm(a, cells[i].accepted))
    await recordTable(v.id, 'imperfect', cells, answers, verdicts, 'tableau', now, db)
    const skill = await db.skills.get(conjSkillId(v.id, 'imperfect'))
    expect(skill?.lastRating).toBe(Rating.Again)
    expect(await db.attempts.count()).toBe(6)
    const groups = groupErrors(await db.attempts.toArray(), new Map(), undefined, new Map([[v.id, v]]))
    expect(groups[0]).toMatchObject({ id: 'conj:imperfect', label: 'Conjugaison · Imparfait', count: 1, examples: [{ wrong: 'mergeam', right: 'mergeau' }] })
  })

  it('le journal d\'erreurs (contexte de progression) reconnaît les verbes des packs installés', async () => {
    const { loadProgressContext } = await import('../src/db/progress-data')
    const db = new BarzaDB('t-conj-journal')
    await db.packs.put({ id: pack.pack.id, version: pack.pack.version, source: 'embarqué', installedAt: now, data: pack })
    const v = V('merge')
    const cells = slots(v, 'prezent')
    const answers = ['merg', 'mergi', 'merge', 'mergem', 'mergeți', 'merg']
    await recordTable(v.id, 'prezent', cells, answers, answers.map((a, i) => gradeForm(a, cells[i].accepted)), 'tableau', now, db)
    await recordTable(v.id, 'prezent', cells, ['merg', 'mergi', 'merge', 'mergem', 'mergeți', 'mergi'], cells.map((c, i) => gradeForm(i === 5 ? 'mergi' : answers[i], c.accepted)), 'tableau', now, db)
    const ctx = await loadProgressContext(db)
    const groups = groupErrors(ctx.attempts, ctx.items, undefined, ctx.verbs, ctx.grammar)
    expect(groups.map((g) => g.id)).toContain('conj:prezent')
  })

  it('une erreur de sprint rend le couple dû tout de suite, sans toucher un suivi juste', async () => {
    const db = new BarzaDB('t-conj-form')
    const v = V('veni')
    const p = { verbId: v.id, tense: 'perfectCompus' as const, expected: 'am venit' }
    await recordForm(p, 'sprint', 'juste', 'am venit', now, db)
    expect(await db.skills.count()).toBe(0)
    await recordForm(p, 'sprint', 'faux', 'am vint', now, db)
    const s = await db.skills.get(conjSkillId(v.id, 'perfectCompus'))
    expect(s && s.due.getTime() <= now.getTime() + 10 * 60_000).toBe(true)
    expect(await db.errors.count()).toBe(1)
  })
})

it('PERSONS et TENSES couvrent les 7 temps validés et les 5 temps avancés', () => {
  expect(PERSONS).toHaveLength(6)
  expect(TENSES.map((t) => t.id)).toEqual(['prezent', 'perfectCompus', 'imperfect', 'viitor', 'conjunctiv', 'imperativ', 'conditional', 'plusCaPerfect', 'conditionalPerfect', 'conjunctivPerfect', 'viitorAnterior', 'prezumtiv'])
  expect((V('fi') as VerbItem).boss).toBe(true)
})

import { highlightAlternation } from '../src/engine/conj-display'
describe('surlignage des alternances', () => {
  const show = (f: string, r: string) => highlightAlternation(f, r).map((p) => (p.mark ? `[${p.text}]` : p.text)).join('')
  it('marque la voyelle qui change', () => {
    expect(show('port', 'purtăm')).toBe('p[o]rt')
    expect(show('poartă', 'purtăm')).toBe('p[oa]rtă')
    expect(show('pleacă', 'plecăm')).toBe('pl[ea]că')
    expect(show('doarme', 'dormim')).toBe('d[oa]rme')
    expect(show('să poarte', 'purtăm')).toBe('să p[oa]rte')
  })
  it('ne marque rien quand seule la terminaison change', () => {
    expect(show('lucrez', 'lucrăm')).toBe('lucrez')
    expect(show('purtăm', 'purtăm')).toBe('purtăm')
    expect(show('merg', 'mergem')).toBe('merg')
  })
})

describe('fiches de temps (C3)', () => {
  it('couvre les 12 temps, sans cédille, avec 3 exemples traduits', async () => {
    const { default: file } = await import('../content/conjugaisons/fiches-temps.json')
    const fiches = (file as { fiches: Record<string, { formation: unknown; emplois: unknown; exemples: { ro: string; fr: string }[] }> }).fiches
    const { TENSES } = await import('../src/engine/conj')
    for (const t of TENSES) {
      const f = fiches[t.id]
      expect(f, t.id).toBeTruthy()
      expect(f.exemples.length).toBe(3)
      for (const e of f.exemples) expect(e.ro && e.fr).toBeTruthy()
    }
    expect(JSON.stringify(fiches)).not.toMatch(/[şţŞŢ]/)
  })
})
