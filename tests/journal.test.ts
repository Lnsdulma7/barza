import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { addJournalUse, correctedText, correctText, countSentences, journalLeft, DAILY_JOURNAL_CORRECTIONS, parseCorrection, serializeCorrection, topicOf, verdictOf } from '../src/engine/journal'
import { simulatedJournalProvider } from '../src/engine/journal-ai'
import { BarzaDB } from '../src/db/db'
import { addJournalKeep, listJournal, saveJournalEntry } from '../src/db/journal-data'

const SAMPLE = 'Ieri am mergut la piață cu bunica. Am cumpărat două kilogram de struguri. A fost foarte frumos!'

describe('correction simulée du Journal', () => {
  it('corrige le texte de la maquette et garde ce qui est juste', () => {
    const c = correctText(SAMPLE)
    expect(correctedText(c)).toBe('Ieri am mers la piață cu bunica. Am cumpărat două kilograme de struguri. A fost foarte frumos!')
    expect(c.parts.filter((p) => p.from).map((p) => [p.from, p.text])).toEqual([['mergut', 'mers'], ['kilogram', 'kilograme']])
    expect(c.keep).toEqual([{ text: 'am mers', fr: 'je suis allé' }, { text: 'kilograme', fr: 'kilos' }])
    expect(verdictOf(c)).toBe('presque')
  })
  it('laisse un texte juste tel quel', () => {
    const c = correctText('Mi-e foame.')
    expect(c.parts).toEqual([{ text: 'Mi-e foame.' }])
    expect(verdictOf(c)).toBe('perfect')
  })
  it('« am foame » devient « mi-e foame », la cédille devient une virgule, les accents manquants reviennent', () => {
    expect(correctedText(correctText('Am foame si am sete.'))).toBe('Mi-e foame și mi-e sete.')
    expect(correctedText(correctText('Şcoala e frumoasă.'))).toBe('Școala e frumoasă.')
    expect(correctedText(correctText('Merg la piata.'))).toBe('Merg la piață.')
  })
  it('ne retient pas deux fois la même forme et note « bien » au-delà de 2 fautes', () => {
    const c = correctText('Am foame. Am foame. Am sete. Mult frumos.')
    expect(c.keep.map((k) => k.text)).toEqual(['mi-e foame', 'mi-e sete', 'foarte frumos'])
    expect(verdictOf(c)).toBe('bien')
  })
  it('se sérialise et se relit, et refuse un texte abîmé', () => {
    const c = correctText(SAMPLE)
    expect(parseCorrection(serializeCorrection(c))).toEqual(c)
    expect(parseCorrection('pas du json')).toBeUndefined()
    expect(parseCorrection(undefined)).toBeUndefined()
  })
  it('met « litru » au pluriel et garde la casse de la phrase', () => {
    expect(correctedText(correctText('Trei litru de lapte. Am Frig.'))).toBe('Trei litri de lapte. Mi-e frig.')
  })
  it('compte les phrases', () => expect(countSentences(SAMPLE)).toBe(3))
})

describe('plafond et sujet du jour', () => {
  it('compte les corrections du jour et repart à zéro le lendemain', () => {
    let u = addJournalUse(undefined, '2026-12-22')
    u = addJournalUse(u, '2026-12-22')
    expect(journalLeft(u, '2026-12-22')).toBe(DAILY_JOURNAL_CORRECTIONS - 2)
    expect(journalLeft(u, '2026-12-23')).toBe(DAILY_JOURNAL_CORRECTIONS)
  })
  it('change de sujet chaque jour, en boucle', () => {
    expect(topicOf(new Date(2026, 11, 22))).not.toBe(topicOf(new Date(2026, 11, 23)))
    expect(topicOf(new Date(2026, 11, 22))).toBe(topicOf(new Date(2026, 11, 28)))
  })
  it('le fournisseur simulé répond et sait être annulé', async () => {
    const p = simulatedJournalProvider(1)
    expect((await p.correct('Am foame')).keep[0].text).toBe('mi-e foame')
    const ctl = new AbortController()
    const pending = simulatedJournalProvider(200).correct('x', ctl.signal)
    ctl.abort()
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  })
})

describe('Journal dans la base', () => {
  it('garde un brouillon, puis sa correction sur la même entrée', async () => {
    const base = new BarzaDB('journal-test-1')
    const draft = await saveJournalEntry({ prompt: 's0', text: 'Am foame' }, new Date('2026-12-22T10:00:00Z'), base)
    const done = await saveJournalEntry({ id: draft.id, text: 'Am foame', correction: correctText('Am foame') }, new Date('2026-12-22T10:05:00Z'), base)
    expect(done.id).toBe(draft.id)
    expect(done.prompt).toBe('s0')
    expect(done.createdAt).toEqual(draft.createdAt)
    const all = await listJournal(base)
    expect(all).toHaveLength(1)
    expect(parseCorrection(all[0].correction)?.keep[0].text).toBe('mi-e foame')
  })
  it('ajoute les formes aux révisions une seule fois, sans toucher aux autres cartes', async () => {
    const base = new BarzaDB('journal-test-2')
    const keep = correctText(SAMPLE).keep
    expect(await addJournalKeep(keep, new Date('2026-12-22T10:00:00Z'), base)).toBe(2)
    expect(await addJournalKeep(keep, new Date('2026-12-22T11:00:00Z'), base)).toBe(0)
    const pack = await base.packs.get('user.journal.ro')
    expect(pack?.data.items.map((i) => i.id)).toEqual(['exp.user.journal.am-mers', 'exp.user.journal.kilograme'])
    expect(await base.cards.count()).toBe(2)
    expect((await base.cards.toArray()).every((c) => c.picked)).toBe(true)
  })
})
