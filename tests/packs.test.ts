import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { Rating } from 'ts-fsrs'
import type { Pack } from '../src/engine/content-types'
import { cardsToCreate, compareSemver, indexItems, packsOfLang, themeOf, withEnglishGlosses } from '../src/engine/packs'
import { setTargetLang } from '../src/engine/langs'
import { checkPacks } from '../scripts/content-check'
import { BarzaDB } from '../src/db/db'
import { recordReview, setSuspended, syncEmbeddedPacks } from '../src/db/reviews'

const demo: Pack = JSON.parse(readFileSync('content/demo/demo.json', 'utf8'))
const now = new Date('2026-12-10T10:00:00')

describe('packs → cartes', () => {
  it('le jeu d’exemple passe les contrôles du contenu', () => {
    expect(checkPacks([demo])).toEqual([])
  })

  it('crée une carte RO→FR par mot ou expression, sans doublon, dans l’ordre du pack', () => {
    const cards = cardsToCreate(demo, new Set(), now)
    const n = demo.items.filter((i) => i.type === 'vocab' || i.type === 'phrase').length
    expect(cards).toHaveLength(n)
    expect(cards.every((c) => c.direction === 'rec')).toBe(true)
    expect(cards[0].createdAt.getTime()).toBeLessThan(cards[1].createdAt.getTime())
    expect(cardsToCreate(demo, new Set(cards.map((c) => c.id)), now)).toHaveLength(0)
  })

  it('ignore les éléments retirés (deprecated)', () => {
    const p: Pack = { ...demo, items: demo.items.map((it, i) => (i === 0 ? { ...it, deprecated: true } : it)) }
    expect(cardsToCreate(p, new Set(), now).some((c) => c.itemId === demo.items[0].id)).toBe(false)
    expect(indexItems([p]).has(demo.items[0].id)).toBe(false)
  })

  it('compare les versions et lit le thème', () => {
    expect(compareSemver('1.2.0', '1.10.0')).toBeLessThan(0)
    expect(compareSemver('2.0.0', '2.0.0')).toBe(0)
    expect(themeOf({ tags: ['gram:nom', 'theme:vie-courante'] })).toBe('vie courante')
  })
})

describe('base locale', () => {
  it('installe les packs puis ne touche jamais à la progression existante', async () => {
    const db = new BarzaDB('t-sync')
    expect((await syncEmbeddedPacks([demo], db, now)).created).toBeGreaterThan(0)
    const card = (await db.cards.get('voc.demo.socru#rec'))!
    await recordReview(card, Rating.Good, { now, base: db })
    const after = (await db.cards.get(card.id))!

    // Nouvelle version du pack avec un mot en plus : seul ce mot est ajouté.
    const v2: Pack = {
      ...demo,
      pack: { ...demo.pack, version: '1.1.0' },
      items: [...demo.items, { ...demo.items[0], id: 'voc.demo.bunic', text: 'bunic', fr: 'grand-père' } as Pack['items'][number]],
    }
    expect((await syncEmbeddedPacks([v2], db, now)).created).toBe(1)
    expect(await db.cards.get(card.id)).toEqual(after)
    expect((await db.packs.get('demo.reviser'))!.version).toBe('1.1.0')
    expect((await syncEmbeddedPacks([v2], db, now)).created).toBe(0)
    db.close()
  })

  it('enregistre la note, journalise, et crée la carte FR→RO une seule fois', async () => {
    const db = new BarzaDB('t-review')
    await syncEmbeddedPacks([demo], db, now)
    let card = (await db.cards.get('voc.demo.piata#rec'))!
    let t = now
    for (let i = 0; i < 12; i++) {
      const r = await recordReview(card, Rating.Easy, { now: t, base: db })
      card = r.card
      t = new Date(card.due.getTime() + 60_000)
    }
    expect(await db.reviewLog.where('cardId').equals(card.id).count()).toBe(12)
    expect(await db.cards.where('itemId').equals('voc.demo.piata').count()).toBe(2)
    db.close()
  })

  it('suspend et réactive sans perdre l’historique', async () => {
    const db = new BarzaDB('t-suspend')
    await syncEmbeddedPacks([demo], db, now)
    const card = (await db.cards.get('voc.demo.nora#rec'))!
    await recordReview(card, Rating.Again, { now, base: db })
    await setSuspended([card.id], true, db)
    expect((await db.cards.get(card.id))!.suspended).toBe(true)
    await setSuspended([card.id], false, db)
    const back = (await db.cards.get(card.id))!
    expect(back.suspended).toBe(false)
    expect(back.reps).toBe(1)
    expect(await db.reviewLog.where('cardId').equals(card.id).count()).toBe(1)
    db.close()
  })
})

describe('langue apprise : packs filtrés', () => {
  const en = (): Pack => ({
    formatVersion: 3, lang: 'en', sources: ['fr'],
    pack: { id: 'en.core.a1.salutations', version: '1.0.0', title: { fr: 'Salutations' }, level: 'A1', tags: [], reviewedAt: '2026-12-22', changelog: [{ version: '1.0.0', date: '2026-12-22', note: 'test' }] },
    items: [{ type: 'vocab', id: 'en.voc.salutations.hello', level: 'A1', tags: [], text: 'hello', fr: 'bonjour', pos: 'interjection', examples: [] }],
  } as Pack)

  it('packsOfLang ne garde que les packs de la langue demandée', () => {
    expect(packsOfLang([demo, en()], 'en').map((p) => p.lang)).toEqual(['en'])
    expect(packsOfLang([demo, en()], 'ro').map((p) => p.pack.id)).toEqual([demo.pack.id])
  })

  it('les cartes ne naissent que pour la langue apprise', async () => {
    const base = new BarzaDB('lang-ro')
    await syncEmbeddedPacks([demo, en()], base)
    expect((await base.cards.toArray()).some((c) => c.itemId.startsWith('en.'))).toBe(false)
    setTargetLang('en')
    try {
      await syncEmbeddedPacks([demo, en()], base)
      expect((await base.cards.toArray()).some((c) => c.itemId === 'en.voc.salutations.hello')).toBe(true)
    } finally {
      setTargetLang('ro')
    }
  })
})

describe('IDs de pack par langue', () => {
  it('un pack non roumain doit avoir un ID préfixé par sa langue', () => {
    const p = JSON.parse(JSON.stringify(demo)) as Pack
    p.lang = 'en'
    expect(checkPacks([p]).map((x) => x.message).join()).toMatch(/doit commencer par « en\. »/)
  })
})

describe('traductions anglaises des packs', () => {
  const pack = {
    lang: 'ro',
    items: [{ type: 'vocab', id: 'v1', fr: 'maison', en: 'house', examples: [{ text: 'Casa.', fr: 'La maison.', en: 'The house.' }] }, { type: 'vocab', id: 'v2', fr: 'chat', examples: [] }],
  } as unknown as Pack
  it('remplace fr par en quand il existe, jusque dans les exemples, et laisse le reste', () => {
    const out = withEnglishGlosses(pack) as unknown as { items: { fr: string; examples: { fr: string }[] }[] }
    expect(out.items[0].fr).toBe('house')
    expect(out.items[0].examples[0].fr).toBe('The house.')
    expect(out.items[1]).toBe((pack as unknown as { items: unknown[] }).items[1])
  })
  it('ne modifie pas le pack d’origine', () => {
    withEnglishGlosses(pack)
    expect((pack as unknown as { items: { fr: string }[] }).items[0].fr).toBe('maison')
  })
})

describe('traductions anglaises des contenus chargés à l’import', () => {
  it('titleFr prend titleEn quand il existe', async () => {
    const { swapFrForEn } = await import('../src/engine/gloss')
    expect(swapFrForEn({ titleFr: 'Le matin', titleEn: 'The morning' })).toEqual({ titleFr: 'The morning', titleEn: 'The morning' })
    expect(swapFrForEn({ titleFr: 'Le matin' })).toEqual({ titleFr: 'Le matin' })
  })
})

describe('gloses dans les autres langues d’interface', () => {
  it('prend la glose de la langue d’interface, puis l’anglais, puis le français', async () => {
    const { swapFrForGloss } = await import('../src/engine/gloss')
    const node = { items: [{ fr: 'maison', en: 'house', de: 'Haus' }, { fr: 'chat', en: 'cat' }, { fr: 'chien' }] }
    expect(swapFrForGloss(node, 'de')).toEqual({ items: [{ fr: 'Haus', en: 'house', de: 'Haus' }, { fr: 'cat', en: 'cat' }, { fr: 'chien' }] })
    expect(swapFrForGloss(node, 'it')).toEqual({ items: [{ fr: 'house', en: 'house', de: 'Haus' }, { fr: 'cat', en: 'cat' }, { fr: 'chien' }] })
  })
  it('titleFr suit la même règle', async () => {
    const { swapFrForGloss } = await import('../src/engine/gloss')
    expect(swapFrForGloss({ titleFr: 'Le matin', titleEn: 'The morning', titleEs: 'La mañana' }, 'es')).toMatchObject({ titleFr: 'La mañana' })
  })
  it('needsGloss : ni le français ni la langue apprise', async () => {
    const { needsGloss } = await import('../src/engine/gloss')
    expect(needsGloss('fr', 'ro')).toBe(false)
    expect(needsGloss('ro', 'ro')).toBe(false)
    expect(needsGloss('de', 'ro')).toBe(true)
    expect(needsGloss('en', 'es')).toBe(true)
  })
})
