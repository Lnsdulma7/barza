// Garde-fous de qualité du contenu : orthographe, typographie, exemples, relecture indépendante.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { misspelled, plainText, qualityReport } from '../scripts/content-quality'
import type { Pack } from '../src/engine/content-types'

const en = (): Pack => JSON.parse(readFileSync('content/packs/en.core.a1.salutations.json', 'utf8'))
const msgs = (p: Pack) => qualityReport([p]).errors.map((e) => e.message).join('\n')

describe('orthographe (dictionnaires Hunspell)', () => {
  it('repère les fautes en anglais, français, espagnol et allemand', { timeout: 60_000 }, () => {
    expect(misspelled('Good morning, evryone.', 'en')).toEqual(['evryone'])
    expect(misspelled('Je ne comprends pas la grammaire.', 'fr')).toEqual([])
    expect(misspelled('Je ne comprend pas la gramaire.', 'fr')).toEqual(['gramaire'])
    expect(misspelled('Buenos días, ¿cómo estás?', 'es')).toEqual([])
    expect(misspelled('Buenos dias, ¿comoo estas?', 'es')).toContain('comoo')
    expect(misspelled('Guten Morgen, wie geht es dir?', 'de')).toEqual([])
    expect(misspelled('Guten Morgn, wie geht es dir?', 'de')).toEqual(['Morgn'])
    expect(misspelled('Buongiorno, come sta? Un\'amica è qui perché.', 'it')).toEqual([])
    expect(misspelled('Buongiorno, come stta?', 'it')).toEqual(['stta'])
    expect(misspelled('Das Kinderzimmer ist klein.', 'de')).toEqual([]) // mot composé
  })

  it('accepte les contractions anglaises, les élisions françaises et les mots du lexique', () => {
    expect(misspelled("I'm fine, thank you. Don't worry.", 'en')).toEqual([])
    expect(misspelled("L'eau s'écoule, qu'est-ce que c'est ?", 'fr')).toEqual([])
    expect(misspelled('Hello, Zorblax!', 'en')).toEqual(['Zorblax'])
    expect(misspelled('Hello, Zorblax!', 'en', new Set(['zorblax']))).toEqual([])
  })

  it('ignore le Markdown et les mots étrangers cités entre « » ou en italique', () => {
    expect(plainText('**am** et *is* : « to be » {{are}}')).toContain('are')
    expect(misspelled('Avec « I » on dit **am**, *is* et {{are}}.', 'fr')).toEqual([])
  })
})

describe('qualité du pack anglais', () => {
  it('le pack du dépôt passe tous les contrôles', { timeout: 60_000 }, () => {
    expect(qualityReport([en()]).errors).toEqual([])
  })

  it('bloque une faute d’anglais', () => {
    const p = en()
    ;(p.items[0] as { text: string }).text = 'helo'
    expect(msgs(p)).toMatch(/inconnu\(s\) du dictionnaire en : helo/)
  })

  it('bloque une faute de français dans une traduction', () => {
    const p = en()
    p.items[1].fr = 'salutt'
    expect(msgs(p)).toMatch(/dictionnaire fr : salutt/)
  })

  it('bloque la typographie française fautive (espace avant ?, trois points, guillemets droits)', () => {
    const p = en()
    p.items[0].fr = 'Bonjour?'
    expect(msgs(p)).toMatch(/espace/)
    p.items[0].fr = 'Bonjour...'
    expect(msgs(p)).toMatch(/…/)
    p.items[0].fr = 'Bonjour "toi"'
    expect(msgs(p)).toMatch(/guillemets/)
  })

  it('bloque un exemple qui ne contient pas le mot', () => {
    const p = en()
    const v = p.items.find((i) => i.type === 'vocab' && i.text === 'friend')!
    if (v.type === 'vocab') v.examples = [{ text: 'This is my sister.', fr: 'Voici ma sœur.' }]
    expect(msgs(p)).toMatch(/ne contient pas le mot « friend »/)
  })

  it('bloque une phrase sans majuscule et une fuite de la réponse', () => {
    const p = en()
    const ph = p.items.find((i) => i.type === 'phrase')!
    if (ph.type === 'phrase') ph.examples = [{ text: 'hello there.', fr: 'Bonjour.' }]
    expect(msgs(p)).toMatch(/majuscule/)
    const v = en()
    v.items[0].fr = 'bonjour (hello)'
    expect(msgs(v)).toMatch(/fuite/)
  })

  it('exige une relecture indépendante notée dans le journal du pack', () => {
    const p = en()
    p.pack.changelog = p.pack.changelog.filter((c) => !/relecture/i.test(c.note))
    expect(msgs(p)).toMatch(/relecture indépendante/)
  })
})

describe('tout le contenu du dépôt', () => {
  it('passe les garde-fous de qualité (bloquant en CI)', { timeout: 60_000 }, async () => {
    const { readdirSync } = await import('node:fs')
    const packs = readdirSync('content/packs').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')) as Pack)
    expect(qualityReport(packs).errors).toEqual([])
  })
})

describe('cas limites des garde-fous', () => {
  it('une citation française de la phrase apprise n’est pas contrôlée comme du français', () => {
    const p = en()
    p.items[0].fr = 'On dit « How are you? » pour demander des nouvelles.'
    expect(msgs(p)).toBe('')
  })

  it('une citation longue est vérifiée', () => {
    expect(misspelled('Dis « Je ne comprend pas la gramaire » en classe.', 'fr')).toContain('gramaire')
  })

  it('l’exemple doit contenir le mot entier ou une terminaison, pas une simple sous-chaîne', () => {
    const p = en()
    const v = p.items.find((i) => i.type === 'vocab' && i.text === 'night')!
    if (v.type === 'vocab') v.examples = [{ text: 'It is a knightly story.', fr: 'C’est une histoire de chevalier.' }]
    expect(msgs(p)).toMatch(/ne contient pas le mot « night »/)
  })

  it('un vrai cognat du lexique n’est pas une fuite', () => {
    const p = en()
    const v = p.items[0] as { text: string; fr: string; examples: { text: string; fr: string }[] }
    v.text = 'restaurant'
    v.fr = 'restaurant'
    v.examples = [{ text: 'A good restaurant.', fr: 'Un bon restaurant.' }]
    expect(msgs(p)).not.toMatch(/fuite/)
  })

  it('les packs roumains : la traduction française n’est qu’un avertissement', () => {
    const p = en()
    p.lang = 'ro'
    p.items[1].fr = 'salutt'
    const r = qualityReport([p])
    expect(r.errors.map((e) => e.message).join()).not.toMatch(/salutt/)
    expect(r.warnings.map((e) => e.message).join()).toMatch(/salutt/)
  })
})

describe('phrases pour le correcteur de grammaire', () => {
  it('ne garde que les vraies phrases des packs non roumains', async () => {
    const { grammarSegments } = await import('../scripts/content-quality.ts')
    const en = JSON.parse(readFileSync('content/packs/en.core.a1.salutations.json', 'utf8'))
    const ro = JSON.parse(readFileSync('content/packs/core.b1.famille-quotidien.json', 'utf8'))
    const segs = grammarSegments([en, ro])
    expect(segs.length).toBeGreaterThan(50)
    expect(segs.every((s) => s.id.startsWith('en.'))).toBe(true)
    expect(segs.every((s) => s.text.split(/\s+/).length >= 3)).toBe(true)
  })
})
