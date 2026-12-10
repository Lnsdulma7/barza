import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { State } from 'ts-fsrs'
import pack from '../content/packs/core.b1.famille-quotidien.json'
import type { Pack } from '../src/engine/content-types'
import { indexItems, type CardItem } from '../src/engine/packs'
import { newCard, type StoredCard } from '../src/engine/srs'
import { BarzaDB } from '../src/db/db'
import { addItemToReviews, loadQuizConfig, recordQuizAnswer, saveQuizConfig } from '../src/db/quiz-data'
import {
  acceptedForms, addToReviews, answerQuiz, buildQuestion, buildQuiz, DEFAULT_QUIZ_CONFIG, dueNowAfterMiss, findCloze,
  grade, gradeText, isRetry, kindsFor, normalize, orderExtras, pickDistractors, QUIZ_KINDS, RETRY_GAP, seededRng, selectItems,
  sentenceTiles, startQuiz, stripDiacritics, themeLabel, themeSlugs, WEAK_THEME, type Question,
} from '../src/engine/quiz'

const items = [...indexItems([pack as unknown as Pack]).values()]
const byId = (id: string) => items.find((i) => i.id === id) as CardItem
const now = new Date('2026-12-10T10:00:00')
const cards = items.map((i) => newCard(i.id, 'ro-fr', now))

function seen(c: StoredCard, extra: Partial<StoredCard> = {}): StoredCard {
  return { ...c, state: State.Review, reps: 2, stability: 4, due: new Date(now.getTime() + 3 * 86_400_000), ...extra }
}

describe('correction des réponses tapées', () => {
  it('ignore la casse, la ponctuation et les espaces', () => {
    expect(gradeText('  te descurci cu româna ', ['Te descurci cu româna?'])).toBe('juste')
    expect(normalize('Cât costă biletul până la…?')).toBe('cât costă biletul până la')
  })

  it('compte les diacritiques manquants comme « presque juste »', () => {
    expect(gradeText('soacra', ['soacră'])).toBe('presque')
    expect(gradeText('multumesc', ['mulțumesc'])).toBe('presque')
    expect(gradeText('mulțumesc', ['mulțumesc'])).toBe('juste')
  })

  it('accepte ş et ţ à cédille comme ș et ț à virgule', () => {
    expect(gradeText('mulţumesc', ['mulțumesc'])).toBe('juste')
  })

  it('refuse une autre réponse et une réponse vide', () => {
    expect(gradeText('socru', ['soacră'])).toBe('faux')
    expect(gradeText('   ', ['soacră'])).toBe('faux')
  })

  it('accepte les verbes avec ou sans « a »', () => {
    expect(acceptedForms('a se grăbi')).toEqual(['a se grăbi', 'se grăbi'])
    expect(gradeText('se grabi', acceptedForms('a se grăbi'))).toBe('presque')
    expect(gradeText('a se grăbi', acceptedForms('a se grăbi'))).toBe('juste')
  })

  it('retire tous les diacritiques roumains', () => {
    expect(stripDiacritics('ăâîșțĂÂÎȘȚ')).toBe('aaistaaist')
  })
})

describe('construction des questions', () => {
  const rng = seededRng(1)

  it('QCM : 4 propositions distinctes dont la bonne', () => {
    const it = byId('voc.famille.socru')
    for (const kind of ['qcm-ro-fr', 'qcm-fr-ro'] as const) {
      const q = buildQuestion(it, kind, items, rng, 'k')
      expect(q.choices).toHaveLength(4)
      expect(new Set(q.choices!.map(normalize)).size).toBe(4)
      expect(q.choices![q.answerIndex!]).toBe(kind === 'qcm-ro-fr' ? it.fr : it.ro)
      expect(grade(q, q.answerIndex!)).toBe('juste')
      expect(grade(q, (q.answerIndex! + 1) % 4)).toBe('faux')
    }
  })

  it('les distracteurs sont de même nature (nom avec nom)', () => {
    const it = byId('voc.famille.socru')
    const d = pickDistractors(it, items, 'ro', seededRng(3))
    const pos = d.map((ro) => items.find((i) => i.ro === ro)).map((i) => (i?.type === 'vocab' ? i.pos : i?.type))
    expect(pos).toEqual(['nom', 'nom', 'nom'])
  })

  it('phrase à trous : retrouve une forme fléchie dans l’exemple', () => {
    const c = findCloze(byId('voc.famille.socru'))
    expect(c?.word).toBe('Socrul')
    expect(c?.after).toBe(' meu ne așteaptă la gară.')
    const q = buildQuestion(byId('voc.famille.socru'), 'trous', items, rng, 'k')
    expect(grade(q, 'socrul')).toBe('juste')
    expect(grade(q, 'socru')).toBe('faux')
  })

  it('mots dans l’ordre : les tuiles ne sont jamais déjà en ordre, et se recomposent', () => {
    const it = byId('voc.famille.socru')
    for (let seed = 0; seed < 30; seed++) {
      const q = buildQuestion(it, 'ordre', items, seededRng(seed), 'k')
      expect(q.tiles!.join(' ')).not.toBe(q.answer)
      expect([...q.tiles!].sort()).toEqual([...sentenceTiles(it.examples[0].ro)].sort())
      expect(grade(q, q.answer)).toBe('juste')
    }
  })

  it('chaque élément du pack 1 peut donner au moins 3 types de questions', () => {
    for (const it of items) expect(kindsFor(it, items).length, it.id).toBeGreaterThanOrEqual(3)
  })

  it('chaque question générée pour tout le pack est cohérente', () => {
    const r = seededRng(7)
    for (const it of items) {
      for (const kind of kindsFor(it, items)) {
        const q = buildQuestion(it, kind, items, r, 'k')
        if (q.choices) expect(grade(q, q.answerIndex!)).toBe('juste')
        else expect(grade(q, q.answer), `${it.id} ${kind}`).toBe('juste')
      }
    }
  })
})

describe('choix des éléments', () => {
  it('donne la priorité aux mots déjà vus', () => {
    const c = [...cards]
    c[5] = seen(c[5])
    c[9] = seen(c[9])
    const out = selectItems(items, c, [], seededRng(2))
    expect(new Set(out.slice(0, 2).map((i) => i.id))).toEqual(new Set([items[5].id, items[9].id]))
    expect(out).toHaveLength(items.length)
  })

  it('filtre par thème et par points faibles', () => {
    const c = [...cards]
    c[0] = seen(c[0], { leech: true })
    const marche = selectItems(items, c, ['marche'], seededRng(2))
    expect(marche.every((i) => i.tags.includes('theme:marche'))).toBe(true)
    const weak = selectItems(items, c, [WEAK_THEME], seededRng(2))
    expect(weak.map((i) => i.id)).toEqual([items[0].id])
  })

  it('écarte les cartes suspendues', () => {
    const c = cards.map((x, i) => (i === 0 ? { ...x, suspended: true } : x))
    expect(selectItems(items, c, [], seededRng(2)).some((i) => i.id === items[0].id)).toBe(false)
  })

  it('thèmes tirés des tags, avec libellés lisibles', () => {
    expect(themeSlugs(items)).toEqual(['famille', 'marche', 'politesse', 'repas', 'transport'])
    expect(themeLabel('marche')).toBe('Au marché')
    expect(themeLabel('loisirs-plein-air')).toBe('Loisirs plein air')
  })
})

describe('quiz complet', () => {
  it('respecte la longueur, varie les types et n’enchaîne pas deux fois le même type', () => {
    for (const length of [10, 20, 30]) {
      const qs = buildQuiz(items, items, { ...DEFAULT_QUIZ_CONFIG, length }, seededRng(length))
      expect(qs).toHaveLength(length)
      expect(new Set(qs.map((q) => q.key)).size).toBe(length)
      for (let i = 1; i < qs.length; i++) expect(qs[i].kind).not.toBe(qs[i - 1].kind)
      expect(new Set(qs.map((q) => q.kind)).size).toBeGreaterThanOrEqual(3)
    }
  })

  it('n’utilise que les types cochés quand le mélange auto est coupé', () => {
    const qs = buildQuiz(items, items, { auto: false, kinds: ['taper'], themes: [], length: 10 }, seededRng(4))
    expect(qs.every((q) => q.kind === 'taper')).toBe(true)
  })

  it('fait tourner les éléments si le pool est petit', () => {
    const qs = buildQuiz(items.slice(0, 3), items, { ...DEFAULT_QUIZ_CONFIG, length: 10 }, seededRng(4))
    expect(qs).toHaveLength(10)
  })

  it('rien à interroger → quiz vide', () => {
    expect(buildQuiz([], items, DEFAULT_QUIZ_CONFIG, seededRng(1))).toEqual([])
  })

  it('les types annoncés couvrent R5', () => {
    expect(QUIZ_KINDS.map((k) => k.id)).toEqual(DEFAULT_QUIZ_CONFIG.kinds)
  })
})

describe('déroulé de session', () => {
  const qs: Question[] = buildQuiz(items, items, { ...DEFAULT_QUIZ_CONFIG, length: 10 }, seededRng(9))

  it('juste : combo +1 ; faux : combo à 0 et la question revient plus loin, une fois', () => {
    let s = startQuiz(qs)
    s = answerQuiz(s, 'juste')
    s = answerQuiz(s, 'juste')
    expect(s.combo).toBe(2)
    const missed = s.queue[0]
    s = answerQuiz(s, 'faux')
    expect(s.combo).toBe(0)
    expect(s.bestCombo).toBe(2)
    expect(s.missed).toEqual([missed.itemId])
    expect(s.queue[RETRY_GAP].itemId).toBe(missed.itemId)
    expect(isRetry(s.queue[RETRY_GAP])).toBe(true)
    // Le retour raté ne revient pas une 3e fois.
    for (let i = 0; i < RETRY_GAP; i++) s = answerQuiz(s, 'juste')
    const len = s.queue.length
    s = answerQuiz(s, 'faux', true)
    expect(s.queue.length).toBe(len - 1)
  })

  it('presque juste : compté réussi, sans bonus de combo, revient plus loin', () => {
    let s = startQuiz(qs)
    s = answerQuiz(s, 'juste')
    s = answerQuiz(s, 'presque')
    expect(s.combo).toBe(1)
    expect(s.firstTry).toBe(2)
    expect(s.queue).toHaveLength(qs.length - 1)
  })

  it('les retours ne comptent pas dans la progression ni dans les premières réussites', () => {
    let s = startQuiz(qs)
    s = answerQuiz(s, 'faux')
    while (s.queue.length) s = answerQuiz(s, 'juste', isRetry(s.queue[0]))
    expect(s.answered).toHaveLength(qs.length + 1)
    expect(s.firstTry).toBe(qs.length - 1 + 1)
  })
})

describe('effet sur les révisions', () => {
  it('une erreur rend due tout de suite une carte déjà apprise, sans toucher sa mémoire', () => {
    const c = seen(cards[0])
    const r = dueNowAfterMiss(c, now)!
    expect(r.due).toEqual(now)
    expect(r.stability).toBe(c.stability)
    expect(r.reps).toBe(c.reps)
  })

  it('une erreur ne change rien à une carte nouvelle, suspendue ou déjà due', () => {
    expect(dueNowAfterMiss(cards[0], now)).toBeUndefined()
    expect(dueNowAfterMiss(seen(cards[0], { suspended: true }), now)).toBeUndefined()
    expect(dueNowAfterMiss(seen(cards[0], { due: new Date(now.getTime() - 1000) }), now)).toBeUndefined()
  })

  it('« Ajouter aux révisions » : carte vue → due maintenant ; nouvelle → en tête des nouvelles', () => {
    expect(addToReviews(seen(cards[0]), now).due).toEqual(now)
    expect(addToReviews(cards[0], now).createdAt.getTime()).toBe(0)
  })
})

describe('quiz et base locale', () => {
  const q = buildQuestion(byId('voc.famille.socru'), 'taper', items, seededRng(1), 'k')

  it('garde les réglages de R5', async () => {
    const base = new BarzaDB('quiz-cfg')
    expect((await loadQuizConfig(base)).auto).toBe(true)
    await saveQuizConfig({ auto: false, kinds: ['taper'], themes: ['marche'], length: 20 }, base)
    expect(await loadQuizConfig(base)).toEqual({ auto: false, kinds: ['taper'], themes: ['marche'], length: 20 })
  })

  it('une erreur : tentative, journal d’erreurs, et carte apprise due maintenant', async () => {
    const base = new BarzaDB('quiz-err')
    const c = seen(newCard(q.itemId, 'ro-fr', now))
    await base.cards.put(c)
    await recordQuizAnswer(q, 'faux', 'socrul', now, base)
    await recordQuizAnswer(q, 'faux', 'socri', now, base)
    expect(await base.attempts.count()).toBe(2)
    expect((await base.errors.get(`${q.itemId}|taper`))?.count).toBe(2)
    const after = await base.cards.get(c.id)
    expect(after?.due).toEqual(now)
    expect(after?.stability).toBe(c.stability)
  })

  it('une réussite ne touche pas au planning', async () => {
    const base = new BarzaDB('quiz-ok')
    const c = seen(newCard(q.itemId, 'ro-fr', now))
    await base.cards.put(c)
    await recordQuizAnswer(q, 'juste', 'socru', now, base)
    expect((await base.cards.get(c.id))?.due).toEqual(c.due)
    expect(await base.errors.count()).toBe(0)
  })

  it('« Ajouter aux révisions » réactive aussi une carte suspendue', async () => {
    const base = new BarzaDB('quiz-add')
    const c = seen(newCard(q.itemId, 'ro-fr', now), { suspended: true })
    await base.cards.put(c)
    expect(await addItemToReviews(q.itemId, now, base)).toBe(true)
    const after = await base.cards.get(c.id)
    expect(after?.suspended).toBe(false)
    expect(after?.due).toEqual(now)
    expect(await addItemToReviews('voc.x.inconnu', now, base)).toBe(false)
  })
})

describe('mots en trop dans « mots dans l’ordre » (2026-12-10)', () => {
  const withOrder = items.filter((it) => kindsFor(it, items).includes('ordre'))

  it('la difficulté monte : 0, puis 1, puis 2 mots en trop', () => {
    expect([0, 1, 2, 3, 7].map(orderExtras)).toEqual([0, 1, 2, 2, 2])
    const qs = buildQuiz(withOrder.slice(0, 6), items, { ...DEFAULT_QUIZ_CONFIG, auto: false, kinds: ['ordre'], length: 6 }, seededRng(3))
    expect(qs.map((q) => q.extra ?? 0)).toEqual([0, 1, 2, 2, 2, 2])
  })

  it('les mots en trop ne sont pas dans la phrase, et la phrase reste faisable', () => {
    for (const [i, it] of withOrder.slice(0, 20).entries()) {
      const q = buildQuestion(it, 'ordre', items, seededRng(i + 1), 'k', { extra: 2 })
      const words = q.answer.split(' ')
      expect(q.tiles!.length).toBe(words.length + (q.extra ?? 0))
      expect(q.extra).toBe(2)
      const rest = [...q.tiles!]
      for (const w of words) rest.splice(rest.indexOf(w), 1)
      expect(rest).toHaveLength(2)
      for (const w of rest) expect(words.map(normalize)).not.toContain(normalize(w))
    }
  })
})

describe('variantes acceptées (verișor, verișoară)', () => {
  it('la traduction tapée accepte la variante', () => {
    const q = buildQuestion(byId('voc.famille.vara-cousine'), 'taper', items, seededRng(1), 'k')
    expect(gradeText('verișoară', q.accepted!)).toBe('juste')
    expect(gradeText('vară', q.accepted!)).toBe('juste')
  })
})

describe('erreur de quiz : en révision d’office (2026-12-10)', () => {
  const q = buildQuestion(byId('voc.famille.socru'), 'taper', items, seededRng(1), 'k')

  it('une carte nouvelle passe en tête des nouvelles', async () => {
    const base = new BarzaDB('quiz-auto-new')
    const c = newCard(q.itemId, 'ro-fr', now)
    await base.cards.put(c)
    expect(await recordQuizAnswer(q, 'faux', 'x', now, base)).toBe(true)
    expect((await base.cards.get(c.id))?.createdAt.getTime()).toBe(0)
  })

  it('une carte suspendue reste suspendue, une réussite ne l’ajoute pas', async () => {
    const base = new BarzaDB('quiz-auto-susp')
    const c = seen(newCard(q.itemId, 'ro-fr', now), { suspended: true })
    await base.cards.put(c)
    expect(await recordQuizAnswer(q, 'faux', 'x', now, base)).toBe(false)
    expect((await base.cards.get(c.id))?.suspended).toBe(true)
    expect(await recordQuizAnswer(q, 'juste', 'socru', now, base)).toBe(false)
  })
})
