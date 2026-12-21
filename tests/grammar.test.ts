import { tx } from '../src/engine/langs'
import { describe, expect, it } from 'vitest'
import pack from '../content/packs/core.b1.grammaire-1.json'
import type { ExerciseItem, LessonItem, Pack } from '../src/engine/content-types'
import {
  answerGram, gradeGram, indexGrammar, lessonGrade, recallQuestions, RECALL_SIZE, shouldGradeLesson, latestByExercise, lessonProgress, lessonQuestions, markdownTables,
  recentMisses, recommendLesson, startGramSession, themesWithLessons, toQuestion, type AttemptLike, type LessonProgress,
} from '../src/engine/grammar'
import { renderMarkdown, termKeys } from '../src/engine/markdown'
import { checkGlossary } from '../src/engine/glossary'
import { groupErrors } from '../src/engine/progress'
import { seededRng } from '../src/engine/quiz'

const P = pack as unknown as Pack
const idx = indexGrammar([P])
const rng = seededRng(1)
const exo = (id: string) => idx.exercises.get(id)!
const at = (s: string) => new Date(`2026-12-09T${s}:00Z`)

describe('index de grammaire', () => {
  it('trouve les 10 leçons et leurs exercices', () => {
    expect(idx.lessons).toHaveLength(10)
    for (const l of idx.lessons) for (const e of l.exercises) expect(idx.exercises.has(e)).toBe(true)
  })
  it('range les leçons par thème dans l’ordre prévu', () => {
    expect(themesWithLessons(idx).map((t) => t.id)).toEqual(['noms', 'cas', 'pronoms', 'nombres', 'syntaxe'])
  })
})

describe('tous les exercices du pack donnent une question valide', () => {
  for (const ex of idx.exercises.values()) {
    it(ex.id, () => {
      const q = toQuestion(ex, rng)
      expect(q).toBeDefined()
      // La réponse attendue est jugée juste.
      if (q!.kind === 'error-spot') expect(gradeGram(q!, q!.wrongTokens![0])).toBe('juste')
      else expect(gradeGram(q!, q!.answer)).toBe('juste')
      // Les propositions contiennent la bonne réponse, une seule fois.
      if (q!.choices) expect(q!.choices.filter((c) => q!.accepted.includes(c))).toHaveLength(1)
    })
  }
})

describe('correction', () => {
  it('phrase à trous à choix', () => {
    const q = toQuestion(exo('ex.cas.possessif-01'), rng)!
    expect(q.cloze?.before).toBe('O prietenă ')
    expect(q.speak).toBe('O prietenă a Mariei vine diseară la noi.')
    expect(gradeGram(q, 'a')).toBe('juste')
    expect(gradeGram(q, 'al')).toBe('faux')
  })
  it('transformation : diacritiques manquants = presque juste, ponctuation ignorée', () => {
    const q = toQuestion(exo('ex.cas.gendat-06'), rng)!
    expect(gradeGram(q, 'ușa camerei')).toBe('juste')
    expect(gradeGram(q, 'usa camerei')).toBe('presque')
    expect(gradeGram(q, 'ușa camera')).toBe('faux')
  })
  it('repérage d’erreur : seul le mot fautif est juste', () => {
    const q = toQuestion(exo('ex.cas.possessif-05'), rng)!
    const i = q.tokens!.indexOf('ale')
    expect(gradeGram(q, i)).toBe('juste')
    expect(gradeGram(q, 0)).toBe('faux')
    expect(q.answer).toContain(' ai ')
  })
  it('mots dans l’ordre : un ordre alternatif accepté', () => {
    const q = toQuestion(exo('ex.pronoms.cod-08'), rng)!
    expect(gradeGram(q, 'Pe vecinul nou nu-l cunosc')).toBe('juste')
    expect(gradeGram(q, 'Nu-l cunosc vecinul pe nou')).toBe('faux')
  })
})

describe('session de leçon', () => {
  const lesson = idx.lessons[0]
  it('mélange les exercices de la leçon', () => {
    const qs = lessonQuestions(lesson, idx, seededRng(3))
    expect(qs.map((q) => q.exerciseId).sort()).toEqual([...lesson.exercises].sort())
  })
  it('une erreur revient une fois en fin de file, sans compter dans le score', () => {
    let s = startGramSession(lessonQuestions(lesson, idx, seededRng(3)))
    const first = s.queue[0].exerciseId
    s = answerGram(s, 'faux')
    expect(s.queue.at(-1)?.exerciseId).toBe(first)
    expect(s.missed).toEqual([first])
    while (s.queue.length) s = answerGram(s, 'juste')
    expect(s.firstTry).toBe(lesson.exercises.length - 1)
    expect(s.answered).toBe(lesson.exercises.length)
  })
  it('« presque » compte comme réussi mais casse le combo', () => {
    let s = startGramSession(lessonQuestions(lesson, idx, seededRng(3)))
    s = answerGram(s, 'juste')
    s = answerGram(s, 'presque')
    expect(s.combo).toBe(0)
    expect(s.firstTry).toBe(2)
  })
})

describe('état des leçons et leçon conseillée', () => {
  const lesson = idx.lessons[0] as LessonItem
  const attempts = (ok: number, ko: number, t = '10:00'): AttemptLike[] =>
    lesson.exercises.slice(0, ok + ko).map((id, i) => ({ itemId: id, exercise: 'gram:cloze', correct: i < ok, at: at(t) }))

  it('nouvelle, en cours, acquise (80 %), à revoir si le rappel est dû', () => {
    expect(lessonProgress(lesson, latestByExercise([])).state).toBe('nouvelle')
    expect(lessonProgress(lesson, latestByExercise(attempts(3, 2))).state).toBe('encours')
    const p = lessonProgress(lesson, latestByExercise(attempts(7, 1)))
    expect(p.state).toBe('acquise')
    expect(p.score).toBeCloseTo(7 / 8)
    expect(lessonProgress(lesson, latestByExercise(attempts(7, 1)), true).state).toBe('arevoir')
  })
  it('seule la dernière tentative de chaque exercice compte', () => {
    const latest = latestByExercise([...attempts(0, 8, '09:00'), ...attempts(8, 0, '10:00')])
    expect(lessonProgress(lesson, latest).state).toBe('acquise')
  })
  it('ignore les tentatives de quiz de vocabulaire', () => {
    const latest = latestByExercise([{ itemId: lesson.exercises[0], exercise: 'trous', correct: true, at: at('10:00') }])
    expect(latest.size).toBe(0)
  })
  it('conseille la leçon avec le plus d’erreurs récentes, sinon une leçon en cours, sinon la première', () => {
    const none = new Map<string, LessonProgress>()
    expect(recommendLesson(idx, none, new Map())?.lesson.id).toBe(idx.lessons[0].id)
    const misses = recentMisses(
      [{ itemId: 'ex.pronoms.combi-01', exercise: 'gram:cloze', correct: false, at: at('10:00') }],
      idx, at('00:00'),
    )
    const r = recommendLesson(idx, none, misses)
    expect(r?.lesson.id).toBe('gram.pronoms.combinaisons')
    expect(r?.reason).toBe('1 erreur récente sur ce point')
  })
})

describe('journal d’erreurs', () => {
  it('regroupe les erreurs d’exercices par leçon', () => {
    const groups = groupErrors(
      [
        { itemId: 'ex.cas.possessif-01', exercise: 'gram:cloze', correct: false, verdict: 'faux', answer: 'al', expected: 'a', at: at('10:00') },
        { itemId: 'ex.cas.possessif-02', exercise: 'gram:cloze', correct: false, verdict: 'faux', answer: 'a', expected: 'al', at: at('10:01') },
      ],
      new Map(), undefined, undefined, idx,
    )
    expect(groups).toHaveLength(1)
    expect(groups[0]).toMatchObject({ id: 'lecon:gram.cas.article-possessif', lessonId: 'gram.cas.article-possessif', count: 2, nature: 'grammaire' })
  })
})

describe('markdown des leçons', () => {
  it('échappe le HTML', () => {
    expect(renderMarkdown('<script>x</script> **a**')).toBe('<p>&lt;script&gt;x&lt;/script&gt; <strong>a</strong></p>')
  })
  it('rend tableaux, listes et italique', () => {
    const html = renderMarkdown('| | Sg |\n|---|---|\n| m. | **al** |\n\n- *un* prieten\n- o colegă')
    expect(html).toContain('<thead><tr><th></th><th>Sg</th></tr></thead>')
    expect(html).toContain('<th scope="row">m.</th><td><strong>al</strong></td>')
    expect(html).toContain('<ul><li><em>un</em> prieten</li><li>o colegă</li></ul>')
  })
  it('extrait les tableaux pour le mémo', () => {
    const lesson = idx.lessonById.get('gram.pronoms.combinaisons')!
    expect([tx(lesson.body), ...(lesson.steps ?? []).map((s) => tx(s.body))].flatMap(markdownTables)).toHaveLength(3)
  })
  it('rend gras dans italique (***mot** suite*)', () => {
    // Dans l'italique (roumain), le trait d'union devient insécable : « dat-o » ne se coupe pas.
    expect(renderMarkdown('***ți-l** dau*')).toBe('<p><em><strong>ți\u2011l</strong> dau</em></p>')
    expect(renderMarkdown('*i-am dat-**o***')).toBe('<p><em>i\u2011am dat\u2011<strong>o</strong></em></p>')
    expect(renderMarkdown('*[[x#pronom-court]]*')).toContain('data-term="pronom-court"')
    expect(renderMarkdown('« à qui ? »')).toBe('<p>«\u00a0à qui\u00a0?\u00a0»</p>')
  })
  it('rend les renvois au glossaire', () => {
    expect(renderMarkdown('le [[datif]] et le [[COD#cod]]')).toBe(
      '<p>le <button type="button" class="term" data-term="datif">datif</button> et le <button type="button" class="term" data-term="cod">COD</button></p>',
    )
    expect(termKeys('[[a]] [[b c#d]]')).toEqual(['a', 'd'])
  })
  it('chaque renvoi au glossaire existe', () => {
    expect(checkGlossary([...idx.lessons])).toEqual([])
  })
})

it('le type des exercices du pack est cohérent', () => {
  for (const ex of idx.exercises.values() as Iterable<ExerciseItem>) expect(ex.see?.[0]).toMatch(/^gram\./)
})

describe('contrôle des exercices (check:content)', async () => {
  const { checkExercise } = await import('../scripts/content-check')
  const base = { type: 'exercise' as const, id: 'ex.t.x', level: 'B1' as const, tags: [], fr: 'x' }
  it('refuse des options sans la bonne réponse, un trou absent, un mot fautif introuvable', () => {
    expect(checkExercise({ ...base, kind: 'cloze', prompt: 'O {{a}} b', options: ['al', 'ai'], accept: { '1': ['a'] } })).toContain('options : 0 bonne(s) réponse(s) au lieu de 1')
    expect(checkExercise({ ...base, kind: 'cloze', prompt: 'O a b', accept: { '1': ['a'] } })[0]).toMatch(/0 trou/)
    expect(checkExercise({ ...base, kind: 'error-spot', prompt: 'Văd o casă.', accept: { faux: ['ale'], correct: ['x'] } })[0]).toMatch(/absent/)
  })
  it('accepte un exercice bien formé', () => {
    expect(checkExercise({ ...base, kind: 'cloze', prompt: 'O {{a}} b', options: ['al', 'a'], accept: { '1': ['a'] } })).toEqual([])
  })
})

describe('rappel espacé des leçons (une carte FSRS par leçon)', () => {
  it('note : ≥ 80 % Good, ≥ 50 % Hard, sinon Again (rappel de 3 : 3/3, 2/3, 1/3)', async () => {
    const { Rating } = await import('../src/engine/skills')
    expect(lessonGrade(1)).toBe(Rating.Good)
    expect(lessonGrade(7 / 8)).toBe(Rating.Good)
    expect(lessonGrade(2 / 3)).toBe(Rating.Hard)
    expect(lessonGrade(1 / 3)).toBe(Rating.Again)
  })
  it('la carte naît à la première acquisition, puis chaque série la note', () => {
    expect(shouldGradeLesson(false, 0.5)).toBe(false)
    expect(shouldGradeLesson(false, 0.8)).toBe(true)
    expect(shouldGradeLesson(true, 0.2)).toBe(true)
  })
  it('un rappel = 3 exercices de la leçon', () => {
    const lesson = idx.lessons[0]
    const qs = recallQuestions(lesson, idx, seededRng(5))
    expect(qs).toHaveLength(RECALL_SIZE)
    for (const q of qs) expect(lesson.exercises).toContain(q.exerciseId)
  })
})
