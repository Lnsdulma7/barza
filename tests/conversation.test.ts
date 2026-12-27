import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { addAiExchange, aiLeft, answer, answered, chooseMode, DAILY_AI_EXCHANGES, EXCHANGES, newConversation, recordFinished, rightCount, shuffledChoices, toReview, validateConversations, type ConversationsFile } from '../src/engine/conversation'
import { simulatedProvider } from '../src/engine/conversation-ai'
import { seededRng } from '../src/engine/quiz'

const file = JSON.parse(readFileSync('content/conversations/bunica-visite-a2.json', 'utf8')) as ConversationsFile
const conv = file.conversations[0]

describe('contenu de la conversation', () => {
  it('est valide', () => expect(validateConversations(file)).toEqual([]))
  it('refuse une cédille, un tour de trop et une réponse juste en double', () => {
    const bad = structuredClone(file)
    bad.conversations[0].turns[0].say.ro = 'Ce faci, bunică ş?'
    bad.conversations[0].turns[1].choices[1].quality = 'juste'
    bad.conversations[0].turns.pop()
    const errs = validateConversations(bad).join('\n')
    expect(errs).toContain('cédille')
    expect(errs).toContain('2 réponse(s) « juste »')
    expect(errs).toContain('9 tours')
  })
  it('mélange les trois réponses sans en perdre', () => {
    const out = shuffledChoices(conv.turns[0], seededRng(3))
    expect(out.map((c) => c.quality).sort()).toEqual(['faux', 'juste', 'presque'])
  })
  it('place la bonne réponse partout à peu près aussi souvent', () => {
    const rng = seededRng(11)
    const counts = [0, 0, 0]
    for (let i = 0; i < 3000; i++) counts[shuffledChoices(conv.turns[0], rng).findIndex((c) => c.quality === 'juste')]++
    for (const c of counts) expect(Math.abs(c / 3000 - 1 / 3)).toBeLessThan(0.04)
  })
})

describe('avancement', () => {
  it('compte les justes et liste les échanges à revoir', () => {
    let s = newConversation()
    for (const q of ['juste', 'presque', 'juste', 'faux'] as const) s = answer(s, q)
    expect(rightCount(s)).toBe(2)
    expect(toReview(s)).toEqual([1, 3])
    expect(answered(s)).toBe(false)
    for (let i = 0; i < EXCHANGES - 4; i++) s = answer(s, 'juste')
    expect(answered(s)).toBe(true)
  })
  it('ne modifie pas l\'état reçu', () => {
    const s = newConversation()
    answer(s, 'juste')
    expect(s.marks).toEqual([])
  })
  it('garde la meilleure note et compte les conversations finies', () => {
    const a = recordFinished(undefined, 8, '2026-12-22')
    const b = recordFinished(a, 6, '2026-12-23')
    expect(b).toEqual({ done: 2, best: 8, lastDay: '2026-12-23' })
  })
})

describe('plafond du jour et choix du mode', () => {
  const base = { aiAvailable: true, consent: true, online: true, day: '2026-12-22' }
  it('compte les échanges du jour et repart de zéro le lendemain', () => {
    let u = addAiExchange(undefined, '2026-12-22')
    u = addAiExchange(u, '2026-12-22')
    expect(aiLeft(u, '2026-12-22')).toBe(DAILY_AI_EXCHANGES - 2)
    expect(aiLeft(u, '2026-12-23')).toBe(DAILY_AI_EXCHANGES)
    expect(addAiExchange(u, '2026-12-23')).toEqual({ day: '2026-12-23', n: 1 })
  })
  it('reste guidé sans IA, sans réseau ou sans plafond, sans jamais bloquer', () => {
    expect(chooseMode({ ...base, aiAvailable: false })).toEqual({ mode: 'guide', why: 'off' })
    expect(chooseMode({ ...base, online: false })).toEqual({ mode: 'guide', why: 'offline' })
    expect(chooseMode({ ...base, usage: { day: base.day, n: DAILY_AI_EXCHANGES } })).toEqual({ mode: 'guide', why: 'quota' })
  })
  it('demande l\'accord avant le premier envoi, puis passe en IA', () => {
    expect(chooseMode({ ...base, consent: false })).toEqual({ mode: 'consent' })
    expect(chooseMode(base)).toEqual({ mode: 'ia' })
  })
  it('hors connexion passe avant l\'accord', () => {
    expect(chooseMode({ ...base, consent: false, online: false })).toEqual({ mode: 'guide', why: 'offline' })
  })
})

describe('IA simulée', () => {
  const ai = simulatedProvider(() => 0.5, 0)
  const ask = (text: string, turn = 1) => ai.reply(conv, turn, [{ role: 'me', text }], 'fr')
  const right = conv.turns[1].choices.find((c) => c.quality === 'juste')!.ro
  const near = conv.turns[1].choices.find((c) => c.quality === 'presque')!
  it('reconnaît la bonne réponse et annonce la suite', async () => {
    const r = await ask(right)
    expect(r.verdict).toBe('juste')
    expect(r.next?.ro).toBe(conv.turns[2].say.ro)
  })
  it('« presque » quand les accents manquent, sans note', async () => {
    const r = await ask('Da, mi-e foame! Multumesc!')
    expect(r.verdict).toBe('presque')
    expect(r.fix).toBe(right)
    expect(r.note).toBeUndefined()
  })
  it('« presque » avec la note de la faute prévue', async () => {
    const r = await ask(near.ro)
    expect(r.verdict).toBe('presque')
    expect(r.fix).toBe(near.fix)
    expect(r.note).toBe(near.note!.fr)
  })
  it('« faux » donne la bonne réponse', async () => {
    const r = await ask('xyz')
    expect(r.verdict).toBe('faux')
    expect(r.fix).toBe(right)
  })
  it('ne propose rien après le dernier échange', async () => {
    const r = await ask(conv.turns[9].choices[0].ro, 9)
    expect(r.next).toBeUndefined()
  })
  it('peut être annulée', async () => {
    const slow = simulatedProvider(() => 0.5, 5000)
    const c = new AbortController()
    const p = slow.reply(conv, 0, [{ role: 'me', text: 'a' }], 'fr', c.signal)
    c.abort()
    await expect(p).rejects.toThrow()
  })
})

describe('diffWords (correction soulignée)', () => {
  it('souligne les mots de la bonne phrase qui manquent à la réponse', async () => {
    const { diffWords } = await import('../src/engine/conversation')
    expect(diffWords('Da, ea place mierea.', 'Da, îi place mierea.').filter((w) => w.changed).map((w) => w.text)).toEqual(['îi'])
    expect(diffWords('Da, îi place mierea.', 'Da, îi place mierea.').some((w) => w.changed)).toBe(false)
  })
})
