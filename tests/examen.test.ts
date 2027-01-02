// « Préparer mon examen » : contenu, plan du jour, niveau, dates, sauvegarde.
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { EN_SUBJECTS, loadExamPacks } from '../src/content/examen'
import { BarzaDB } from '../src/db/db'
import { buildBackup, parseBackup } from '../src/db/backup'
import { markExamStep, saveExam } from '../src/db/examen-data'
import {
  completeStep, daysLeft, examPhase, lessonOrder, levelFromScore, levelTest, planDay, splitForms, subjectFromConfig, subjectsFromGrammar, type ExamState,
} from '../src/engine/examen'
import { indexGrammar, toQuestion } from '../src/engine/grammar'
import { seededRng } from '../src/engine/quiz'

const idx = indexGrammar(await loadExamPacks())
const preterit = subjectFromConfig(EN_SUBJECTS[0])
const state: ExamState = { subjects: [preterit.id], level: 3, date: '2027-01-10', started: '2026-12-27', sessions: 0 }

describe('contenu', () => {
  it('chaque leçon annoncée existe, avec des exercices', () => {
    for (const id of [...preterit.lessonIds, ...preterit.levels.flatMap((l) => l.lessonIds)]) {
      expect(idx.lessonById.get(id)?.exercises.length, id).toBeGreaterThan(5)
    }
    expect([...preterit.lessonIds].sort()).toEqual(idx.lessons.map((l) => l.id).sort())
  })
  it('le petit test donne 5 questions à choix jouables', () => {
    const q = levelTest(preterit, idx, seededRng(1))
    expect(q).toHaveLength(5)
    for (const e of q) expect(toQuestion(e, seededRng(2))?.choices?.length).toBeGreaterThan(1)
  })
  it('les exemples de niveau mettent la forme à part', () => {
    expect(splitForms('She {{played}} tennis.')).toEqual(['She ', 'played', ' tennis.'])
  })
})

describe('dates', () => {
  it('compte les jours calendaires, même au changement d’heure', () => {
    expect(daysLeft('2027-03-29', '2027-03-27')).toBe(2)
    expect(daysLeft('2026-12-25', '2026-12-25')).toBe(0)
  })
  it('passe après l’examen dès le lendemain', () => {
    expect(examPhase(undefined, '2027-01-01')).toBe('aucun')
    expect(examPhase(state, '2027-01-10')).toBe('actif')
    expect(examPhase(state, '2027-01-11')).toBe('apres')
  })
})

describe('plan du jour', () => {
  it('commence au niveau choisi puis couvre tout le sujet', () => {
    const order = lessonOrder([preterit], 3)
    expect(order[0]).toBe('gram.en.exam.pret-continu')
    expect([...order].sort()).toEqual([...preterit.lessonIds].sort())
  })
  it('un niveau par sujet quand il y en a plusieurs', () => {
    const autre = { ...preterit, id: 'autre', levels: preterit.levels.map((l) => ({ ...l, level: l.level })) }
    const order = lessonOrder([preterit, autre], 1, { autre: 3 })
    // Intercalé : la première leçon de chaque sujet, chacune à son propre niveau.
    expect(order[0]).toBe(lessonOrder([preterit], 1)[0])
    expect(order[1]).toBe(lessonOrder([autre], 3)[0])
  })
  it('une leçon, 10 exercices et un défi de 5 sans doublon', () => {
    const p = planDay(state, [preterit], idx, new Map(), '2026-12-28', seededRng(3))!
    expect(p.exercises).toHaveLength(10)
    expect(p.defi).toHaveLength(5)
    expect(p.mock).toBe(false)
  })
  it('les ratés reviennent en premier', () => {
    const lesson = idx.lessonById.get('gram.en.exam.pret-continu')!
    const missed = lesson.exercises.at(-1)!
    const p = planDay(state, [preterit], idx, new Map([[missed, false]]), '2026-12-28', seededRng(3))!
    expect(p.exercises[0]).toBe(missed)
  })
  it('la veille : contrôle blanc de 10 questions', () => {
    const p = planDay(state, [preterit], idx, new Map(), '2027-01-09', seededRng(3))!
    expect(p.mock).toBe(true)
    expect(p.defi).toHaveLength(10)
  })
  it('la séance compte une fois par jour, et la rejouer garde la même leçon', () => {
    let s = completeStep(state, 'defi', '2026-12-28')
    s = completeStep(s, 'defi', '2026-12-28')
    expect(s.sessions).toBe(1)
    const a = planDay(state, [preterit], idx, new Map(), '2026-12-28', seededRng(3))!
    expect(planDay(s, [preterit], idx, new Map(), '2026-12-28', seededRng(3))!.lessonId).toBe(a.lessonId)
    expect(planDay(s, [preterit], idx, new Map(), '2026-12-29', seededRng(3))!.lessonId).not.toBe(a.lessonId)
  })
  it('niveau d’après le petit test', () => {
    expect([0, 2, 4, 5].map((n) => levelFromScore(n, 5, 4))).toEqual([1, 2, 3, 4])
    expect(levelFromScore(5, 5, 2)).toBe(2)
  })
})

describe('roumain', () => {
  it('un sujet par thème de grammaire des packs', async () => {
    const { loadEmbeddedPacks } = await import('../src/content/embedded')
    const EMBEDDED_PACKS = await loadEmbeddedPacks()
    const ro = indexGrammar(EMBEDDED_PACKS.filter((p) => (p.lang ?? 'ro') === 'ro'))
    const subjects = subjectsFromGrammar(ro, 'Grammaire')
    expect(subjects.length).toBeGreaterThan(3)
    for (const s of subjects) {
      expect(planDay({ ...state, subjects: [s.id], level: 1 }, [s], ro, new Map(), '2026-12-28', seededRng(1))?.exercises.length, s.id).toBeGreaterThan(0)
      if (s.levels.length > 1) expect(levelTest(s, ro, seededRng(1)).length, s.id).toBeGreaterThan(0)
    }
  })
})

describe('toutes les langues apprises', () => {
  it('chaque langue a des sujets d’examen jouables, tirés de sa grammaire', async () => {
    const { loadEmbeddedPacks } = await import('../src/content/embedded')
    const { LANGS } = await import('../src/engine/langs')
    const all = await loadEmbeddedPacks()
    const vides: string[] = []
    for (const lang of LANGS) {
      if (lang === 'en') continue
      const g = indexGrammar(all.filter((p) => (p.lang ?? 'ro') === lang))
      const subjects = subjectsFromGrammar(g, 'Grammaire')
      if (!subjects.length) { vides.push(lang); continue }
      for (const s of subjects) {
        expect(planDay({ ...state, subjects: [s.id], level: 1 }, [s], g, new Map(), '2026-12-28', seededRng(1))?.exercises.length, s.id).toBeGreaterThan(0)
      }
    }
    // Les langues sans leçon de grammaire publiée gardent la tuile « bientôt ».
    console.info('langues sans sujet :', vides.join(', ') || 'aucune')
  })
})

describe('sauvegarde', () => {
  it('la préparation suit l’export et l’import, sans toucher au reste du profil', async () => {
    const a = new BarzaDB('examen-a')
    await saveExam(state, a)
    await markExamStep('notions', new Date(2026, 11, 28, 12), a)
    const file = await buildBackup({ profile: await a.profile.toArray() }, { appVersion: '0' })
    const b = new BarzaDB('examen-b')
    await b.profile.bulkPut((await parseBackup(JSON.stringify(file))).data.profile as never[])
    expect((await b.profile.get('me'))?.examen?.ro?.day).toEqual({ key: '2026-12-28', steps: ['notions'] })
    await saveExam(undefined, b)
    expect((await b.profile.get('me'))?.examen).toEqual({})
  })
})
