import { tx } from '../src/engine/langs'
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import type { Pack } from '../src/engine/content-types'
import {
  buildRows, cardStatus, EMPTY_FILTERS, filterRows, itemHistory, itemStatus, MASTERED_DAYS, nextDue,
} from '../src/engine/cards-list'
import { cardId, newCard, Rating, resetCard, review, State, type StoredCard } from '../src/engine/srs'
import { BarzaDB } from '../src/db/db'
import { recordReview, resetItem, setSuspended, syncEmbeddedPacks } from '../src/db/reviews'

const demo: Pack = JSON.parse(readFileSync('content/demo/demo.json', 'utf8'))
const now = new Date('2026-12-10T10:00:00')
const DAY = 86_400_000

function seen(over: Partial<StoredCard> = {}): StoredCard {
  return { ...newCard('voc.x.y', 'rec', now), state: State.Review, reps: 3, stability: 5, due: new Date(now.getTime() + DAY), ...over }
}

describe('état d’une carte', () => {
  it('distingue nouvelle, en cours, à revoir, maîtrisée, point faible, suspendue', () => {
    expect(cardStatus(newCard('voc.x.y', 'rec', now), now)).toBe('nouvelle')
    expect(cardStatus(seen(), now)).toBe('en-cours')
    expect(cardStatus(seen({ due: new Date(now.getTime() - 1) }), now)).toBe('a-revoir')
    expect(cardStatus(seen({ stability: MASTERED_DAYS }), now)).toBe('maitrisee')
    expect(cardStatus(seen({ stability: MASTERED_DAYS - 0.1 }), now)).toBe('en-cours')
    expect(cardStatus(seen({ leech: true, due: new Date(now.getTime() - 1) }), now)).toBe('point-faible')
    expect(cardStatus(seen({ suspended: true, leech: true }), now)).toBe('suspendue')
  })

  it('résume l’état d’un mot à deux sens', () => {
    const mastered = seen({ stability: 30 })
    const fresh = newCard('voc.x.y', 'prod', now)
    expect(itemStatus([mastered, fresh], now)).toBe('en-cours')
    expect(itemStatus([mastered, { ...fresh, suspended: true }], now)).toBe('maitrisee')
    expect(itemStatus([mastered, seen({ due: new Date(0) })], now)).toBe('a-revoir')
    expect(itemStatus([{ ...mastered, suspended: true }, { ...fresh, suspended: true }], now)).toBe('suspendue')
  })
})

describe('liste et filtres', () => {
  const items = demo.items.filter((i) => i.type === 'vocab' || i.type === 'phrase') as { id: string; text: string; fr: string; level: string; tags: string[] }[]
  const cards = items.map((it) => newCard(it.id, 'rec', now))
  const rows = buildRows([demo], cards, now)

  it('une ligne par mot, dans l’ordre du pack', () => {
    expect(rows.map((r) => r.item.id)).toEqual(items.map((i) => i.id))
    expect(rows.every((r) => r.packTitle === tx(demo.pack.title))).toBe(true)
  })

  it('regroupe RO→FR et FR→RO sur la même ligne, RO→FR en premier', () => {
    const extra = [newCard(items[0].id, 'prod', now), ...cards]
    const r = buildRows([demo], extra, now)
    expect(r).toHaveLength(rows.length)
    expect(r[0].cards.map((c) => c.direction)).toEqual(['rec', 'prod'])
  })

  it('cherche en roumain ou en français, sans tenir compte des diacritiques', () => {
    const withDia = items.find((i) => /[ăâîșț]/.test(i.text))!
    const plain = withDia.text.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()
    expect(filterRows(rows, { ...EMPTY_FILTERS, query: plain }).map((r) => r.item.id)).toContain(withDia.id)
    expect(filterRows(rows, { ...EMPTY_FILTERS, query: items[1].fr }).map((r) => r.item.id)).toContain(items[1].id)
    expect(filterRows(rows, { ...EMPTY_FILTERS, query: 'zzzzqx' })).toEqual([])
  })

  it('filtre par niveau, thème, pack et état', () => {
    const theme = items[0].tags.find((t) => t.startsWith('theme:'))!.slice(6)
    const byTheme = filterRows(rows, { ...EMPTY_FILTERS, theme })
    expect(byTheme.length).toBeGreaterThan(0)
    expect(byTheme.every((r) => r.item.tags.includes(`theme:${theme}`))).toBe(true)
    expect(filterRows(rows, { ...EMPTY_FILTERS, level: 'C1' }).every((r) => r.item.level === 'C1')).toBe(true)
    expect(filterRows(rows, { ...EMPTY_FILTERS, pack: 'autre.pack' })).toEqual([])
    expect(filterRows(rows, { ...EMPTY_FILTERS, status: 'nouvelle' })).toHaveLength(rows.length)
    expect(filterRows(rows, { ...EMPTY_FILTERS, status: 'maitrisee' })).toEqual([])
  })
})

describe('réinitialiser', () => {
  it('remet la carte à zéro en gardant son identité et sa place', () => {
    const c = seen({ lapses: 7, leech: true, createdAt: new Date(0) })
    const r = resetCard(c, now)
    expect(r).toMatchObject({ id: c.id, state: State.New, reps: 0, lapses: 0, leech: false, resetAt: now })
    expect(r.createdAt).toEqual(new Date(0))
    expect(cardStatus(r, now)).toBe('nouvelle')
  })

  it('en base : RO→FR repart à zéro, FR→RO est retirée, le journal est gardé', async () => {
    const base = new BarzaDB('test-reset-' + Math.random())
    await syncEmbeddedPacks([demo], base, now)
    const itemId = demo.items[0].id
    let card = (await base.cards.get(cardId(itemId, 'rec')))!
    for (let i = 0; i < 3; i++) {
      const at = new Date(now.getTime() + i * 10 * DAY)
      card = (await recordReview(card, Rating.Good, { now: at, base })).card
    }
    await base.cards.put(newCard(itemId, 'prod', now))
    const before = await base.reviewLog.count()
    await resetItem(itemId, { now, base })
    const after = await base.cards.where('itemId').equals(itemId).toArray()
    expect(after).toHaveLength(1)
    expect(after[0]).toMatchObject({ direction: 'rec', state: State.New, resetAt: now })
    expect(await base.reviewLog.count()).toBe(before)
    base.close()
  })

  it('suspendre puis réactiver garde la progression', async () => {
    const base = new BarzaDB('test-susp-' + Math.random())
    await syncEmbeddedPacks([demo], base, now)
    const id = cardId(demo.items[0].id, 'rec')
    const card = (await base.cards.get(id))!
    const reviewed = (await recordReview(card, Rating.Good, { now, base })).card
    await setSuspended([id], true, base)
    expect(cardStatus((await base.cards.get(id))!, now)).toBe('suspendue')
    await setSuspended([id], false, base)
    expect(await base.cards.get(id)).toMatchObject({ reps: reviewed.reps, stability: reviewed.stability, suspended: false })
    base.close()
  })
})

describe('historique', () => {
  it('du plus récent au plus ancien, avec la réinitialisation et la première vue', () => {
    const c = newCard('voc.x.y', 'rec', now)
    const r1 = review(c, Rating.Again, new Date(now.getTime() + 1000))
    const r2 = review(r1.card, Rating.Good, new Date(now.getTime() + DAY))
    const reset = resetCard(r2.card, new Date(now.getTime() + 2 * DAY))
    const h = itemHistory([reset], [r1.log, r2.log])
    expect(h.map((e) => e.kind)).toEqual(['reset', 'review', 'review'])
    expect(h[1]).toMatchObject({ label: 'Bien', first: false })
    expect(h[2]).toMatchObject({ label: 'À revoir', first: true, direction: 'rec' })
  })

  it('prochaine échéance = la plus proche des cartes déjà vues et actives', () => {
    const a = seen({ due: new Date(now.getTime() + 5 * DAY) })
    const b = seen({ due: new Date(now.getTime() + 2 * DAY), suspended: true })
    expect(nextDue([a, b, newCard('voc.x.y', 'prod', now)])).toEqual(a.due)
    expect(nextDue([newCard('voc.x.y', 'rec', now)])).toBeUndefined()
  })
})
