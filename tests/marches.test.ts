import { describe, expect, it } from 'vitest'
import gram from '../content/packs/core.b1.grammaire-1.json'
import conj from '../content/packs/core.b1.conjugaisons-1.json'
import marches from '../content/marches/marches-1.json'
import type { VerbItem } from '../src/engine/content-types'
import { seededRng } from '../src/engine/quiz'
import {
  answerRun, checkMarches, conjPattern, AUTRE_SIZE, conjQuestions, formParts, gradeMarche, gramQuestions, ladderStep, MARCHE_SIZE, passFor, nextMarche, PHASES,
  startRun, stemOf, type MarchesFile,
} from '../src/engine/marches'

const file = marches as unknown as MarchesFile
const lessons = new Set((gram as unknown as { items: { type: string; id: string }[] }).items.filter((i) => i.type === 'lesson').map((i) => i.id))
const verbs = new Map((conj as unknown as { items: VerbItem[] }).items.filter((i) => i.type === 'verb').map((v) => [v.id, v]))
const rng = () => seededRng(42)

describe('contenu des marches', () => {
  it('passe tous les contrôles', () => {
    expect(checkMarches(file, { lessons, verbs })).toEqual([])
  })
  it('couvre les 10 leçons de grammaire', () => {
    expect(new Set(file.grammaire.map((m) => m.lesson))).toEqual(lessons)
  })
  it('signale les erreurs', () => {
    const bad: MarchesFile = {
      version: 'x',
      grammaire: [{ ...file.grammaire[0], lesson: 'gram.inconnue', exercises: [{ fr: 'x', ro: 'sans trou', a: 'doi', w: ['doi', 'trei'] }] }],
      conjugaison: [{ ...file.conjugaison[0], id: file.grammaire[0].id, verbs: ['verb.conj.inconnu'], barza: { fr: 'Ţ' } }],
    }
    const errs = checkMarches(bad, { lessons, verbs }).join('\n')
    expect(errs).toMatch(/id en double/)
    expect(errs).toMatch(/leçon inconnue/)
    expect(errs).toMatch(/1 exercices au lieu de 6/)
    expect(errs).toMatch(/seul trou/)
    expect(errs).toMatch(/aussi dans les mauvaises/)
    expect(errs).toMatch(/verbe inconnu/)
    expect(errs).toMatch(/cédille/)
  })
})

describe('niveaux des marches', () => {
  it('B1, B1+, B2 puis C1 dans l’ordre du fichier', () => {
    const rank = (l?: string) => (l === 'C1' ? 3 : l === 'B2' ? 2 : l === 'B1+' ? 1 : 0)
    for (const list of [file.grammaire, file.conjugaison]) {
      const r = list.map((m) => rank(m.level))
      expect(r).toEqual([...r].sort())
      expect(r).toContain(1)
      expect(r).toContain(2)
    }
  })
})

describe('temps avancés', () => {
  const adv = ['plusCaPerfect', 'conditionalPerfect', 'conjunctivPerfect', 'viitorAnterior', 'prezumtiv']
  it('22 verbes ont les formes composées dérivées de leur participe et gérondif', () => {
    const have = [...verbs.values()].filter((v) => v.forms.plusCaPerfect)
    expect(have).toHaveLength(22)
    for (const v of have) {
      const part = v.forms.participiu as string
      const ger = v.forms.gerunziu as string
      expect((v.forms.conditionalPerfect as string[])[0]).toBe(`aș fi ${part}`)
      expect((v.forms.conjunctivPerfect as string[])[5]).toBe(`să fi ${part}`)
      expect((v.forms.viitorAnterior as string[])[2]).toBe(`va fi ${part}`)
      if (v.forms.prezumtiv) expect((v.forms.prezumtiv as string[])[2]).toBe(`va fi ${ger}`)
      for (const k of adv.filter((k) => k !== 'prezumtiv')) expect((v.forms[k] as string[]).length, `${v.id} ${k}`).toBe(6)
    }
  })
  it('les marches avancées passent les contrôles et produisent 10 questions', () => {
    for (const id of ['c.pp.1', 'c.cp.1', 'c.fa.1', 'c.pz.1']) {
      const m = file.conjugaison.find((x) => x.id === id)!
      expect(conjQuestions(m, verbs, rng())).toHaveLength(10)
    }
  })
})

describe('questions de grammaire', () => {
  const m = file.grammaire[0]
  const qs = gramQuestions(m, rng())
  it('suivent l’échelle : 2 avec aide (2 choix), 2 tout seul (3 choix), 2 à taper', () => {
    expect(qs.slice(0, 6).map((q) => q.phase)).toEqual(PHASES)
    expect(qs.slice(0, 6).map((q) => q.choices?.length ?? 0)).toEqual([2, 2, 3, 3, 0, 0])
    for (const q of qs) if (q.choices) expect(q.choices).toContain(q.answer)
  })
  it('lisent la phrase complète et notent une tentative de grammaire', () => {
    expect(qs[0].speak).not.toContain('___')
    expect(qs[0].exercise).toBe('gram:marche')
  })
  it('corrigent la saisie (diacritiques oubliés = presque, accepté)', () => {
    const q = qs[5]
    expect(gradeMarche(q, q.answer)).toBe('juste')
    expect(gradeMarche(q, 'doua')).toBe('presque')
    expect(gradeMarche(q, 'trei')).toBe('faux')
  })
})

describe('questions de conjugaison', () => {
  it('sont construites à partir des formes du pack', () => {
    const m = file.conjugaison.find((x) => x.id === 'c.pr.5')!
    const qs = conjQuestions(m, verbs, rng())
    expect(qs).toHaveLength(MARCHE_SIZE + AUTRE_SIZE)
    const lucra = verbs.get('verb.conj.lucra')!.forms.prezent as string[]
    for (const q of qs.slice(0, MARCHE_SIZE)) {
      expect(lucra.slice(0, 3)).toContain(q.answer)
      if (q.choices) expect(new Set(q.choices).size).toBe(q.choices.length)
      expect(q.exercise).toBe('conj-marche:prezent')
    }
  })
  it('acceptent les trois futurs en saisie (marche « o să »)', () => {
    const m = file.conjugaison.find((x) => x.id === 'c.vi.1')!
    const q = conjQuestions(m, verbs, rng()).find((x) => !x.choices)!
    expect(q.answer.startsWith('o să ')).toBe(true)
    expect(q.accepted.some((a) => !a.startsWith('o să'))).toBe(true)
  })
  it('acceptent « e » pour « este »', () => {
    const m = file.conjugaison.find((x) => x.id === 'c.pr.1')!
    const qs = conjQuestions({ ...m, persons: [2] }, verbs, rng())
    expect(gradeMarche({ ...qs[4] }, 'e')).toBe('juste')
  })
})

describe('exercices « Autrement »', () => {
  it('grammaire : 4 exercices (ordre, erreur) bien corrigés', () => {
    const m = file.grammaire[0]
    const qs = gramQuestions(m, rng()).slice(6)
    expect(qs.map((q) => q.kind)).toEqual(['order', 'order', 'error', 'error'])
    expect(qs.every((q) => q.phase === 'autre')).toBe(true)
    const order = qs[0]
    expect(order.tiles).toContain('doi')
    expect(gradeMarche(order, order.answer)).toBe('juste')
    expect(gradeMarche(order, 'Am două surori și frate un')).toBe('faux')
    const err = qs[2]
    expect(err.choices).toHaveLength(3)
    expect(gradeMarche(err, err.answer)).toBe('juste')
    expect(gradeMarche(err, err.choices!.find((c) => c !== err.answer)!)).toBe('faux')
  })
  it('conjugaison : temps en contexte et tableau, corrigés cases par cases', () => {
    const m = file.conjugaison.find((x) => x.id === 'c.pc.1')!
    const qs = conjQuestions(m, verbs, rng()).slice(6)
    expect(qs.map((q) => q.kind)).toEqual(['tense', 'table', 'tense', 'table'])
    const t = qs[0]
    expect(t.choices).toContain('Passé composé')
    expect(gradeMarche(t, 'Passé composé')).toBe('juste')
    const tab = qs[1]
    const blanks = tab.cells!.filter((c) => c.blank)
    expect(blanks).toHaveLength(2)
    expect(gradeMarche(tab, blanks.map((c) => c.form).join('|'))).toBe('juste')
    expect(gradeMarche(tab, 'x|y')).toBe('faux')
  })
  it('l’impératif n’a pas de question de temps (seulement des tableaux)', () => {
    const m = file.conjugaison.find((x) => x.id === 'c.ip.1')!
    expect(conjQuestions(m, verbs, rng()).slice(6).every((q) => q.kind === 'table')).toBe(true)
  })
  it('le seuil de réussite est aux deux tiers', () => {
    expect([passFor(6), passFor(10)]).toEqual([4, 7])
  })
})

describe('motif de conjugaison', () => {
  it('garde le radical en clair', () => {
    expect(stemOf(['lucrez', 'lucrezi', 'lucrează'])).toBe('lucre')
    expect(formParts('lucrezi', ['lucrez', 'lucrezi', 'lucrează'])).toEqual([{ t: 'lucre' }, { t: 'zi', hi: true }])
  })
  it('met en valeur le mot qui change dans les formes composées', () => {
    expect(formParts('ai lucrat', ['am lucrat', 'ai lucrat', 'a lucrat'])).toEqual([{ t: 'ai', hi: true }, { t: ' ' }, { t: 'lucrat' }])
    const m = file.conjugaison.find((x) => x.id === 'c.vi.1')!
    const rows = conjPattern(verbs.get('verb.conj.merge')!, m)
    expect(rows[0].parts.map((p) => p.t).join('')).toBe('o să merg')
    expect(rows[0].parts.find((p) => p.hi)?.t).toBe('rg')
  })
})

describe('déroulé', () => {
  const qs = gramQuestions(file.grammaire[0], rng())
  it('une erreur revient une seule fois, en fin de marche', () => {
    let r = startRun(qs)
    r = answerRun(r, 'faux')
    expect(r.queue).toHaveLength(10)
    expect(r.queue.at(-1)?.retry).toBe(true)
    for (let i = 0; i < 9; i++) r = answerRun(r, 'juste')
    expect(r.answered).toBe(10)
    r = answerRun(r, 'faux')
    expect(r.queue).toHaveLength(0)
    expect(r.firstTry).toBe(9)
  })
  it('compte le combo et l’échelle', () => {
    let r = startRun(qs)
    r = answerRun(answerRun(r, 'juste'), 'juste')
    expect(r.combo).toBe(2)
    expect(ladderStep(r.queue[0], true)).toBe(0)
    expect(ladderStep(qs[0], false)).toBe(1)
    expect(ladderStep(qs[4], false)).toBe(2)
    expect(ladderStep(qs[6], false)).toBe(3)
    expect(ladderStep(undefined, false)).toBe(4)
  })
  it('propose la première marche pas encore réussie', () => {
    expect(nextMarche(file.grammaire, new Set())?.id).toBe('g.nb.1')
    expect(nextMarche(file.grammaire, new Set(['g.nb.1']))?.id).toBe('g.gd.1')
    expect(nextMarche([{ id: 'a' }], new Set(['a']))).toBeUndefined()
  })
})

describe('explication approfondie (champ deep)', () => {
  it('chaque marche a son « Pourquoi ici »', () => {
    for (const m of [...file.grammaire, ...file.conjugaison]) {
      expect(m.deep, m.id).toBeTruthy()
      expect((m.deep as { fr: string }).fr.length, m.id).toBeGreaterThan(80)
    }
  })

  it('les explications respectent les diacritiques à virgule et l’apostrophe courbe', () => {
    for (const m of [...file.grammaire, ...file.conjugaison]) {
      const txt = (m.deep as { fr?: string } | undefined)?.fr
      if (!txt) continue
      expect(txt, `${m.id} : cédille interdite (ş, ţ)`).not.toMatch(/[şţŞŢ]/)
      expect(txt, `${m.id} : apostrophe droite`).not.toContain("'")
    }
  })
})
