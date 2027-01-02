import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { courte, fichierSalutations, glose, NB_MOTS, preparerDecouverte, type MotPack } from '../src/engine/decouverte'
import { LEARN_LANGS, UI_LANGS } from '../src/engine/langs'

const items: MotPack[] = [
  { type: 'phrase', text: 'こんにちは', fr: 'bonjour (en journée)', en: 'hello (during the day)' },
  { type: 'phrase', text: 'おはよう', fr: 'bonjour (le matin)', en: 'good morning' },
  { type: 'phrase', text: 'ありがとう', fr: 'merci', en: 'thank you' },
  { type: 'phrase', text: 'さようなら', fr: 'au revoir (assez formel)', en: 'goodbye' },
  { type: 'vocab', text: 'はい', fr: 'oui', en: 'yes' },
  { type: 'vocab', text: 'いいえ', fr: 'non', en: 'no' },
  { type: 'phrase', text: 'とてもとてもとても長い文章ですよね', fr: 'phrase longue', en: 'long' },
]

describe('premiers mots du pur débutant', () => {
  it('garde le sens court et suit la langue de l’interface', () => {
    expect(courte('bonjour (en journée)')).toBe('bonjour')
    expect(courte('prier, inviter ; s’il vous plaît')).toBe('prier')
    expect(glose(items[0], 'fr')).toBe('bonjour (en journée)')
    expect(glose(items[0], 'de')).toBe('hello (during the day)')
  })
  it('prend 3 mots de sens distincts, en sautant le doublon et le mot trop long', () => {
    const d = preparerDecouverte(items, 'fr')!
    expect(d.mots.map((m) => m.sens)).toEqual(['bonjour', 'merci', 'au revoir'])
    expect(d.mots).toHaveLength(NB_MOTS)
  })
  it('pose chaque mot une fois, avec 3 choix distincts dont le bon', () => {
    const d = preparerDecouverte(items, 'fr')!
    expect(d.questions.map((q) => q.mot.text).sort()).toEqual(d.mots.map((m) => m.text).sort())
    for (const q of d.questions) {
      expect(new Set(q.choix).size).toBe(3)
      expect(q.choix).toContain(q.mot.sens)
    }
  })
  it('pas assez de mots distincts : pas d’exercice', () => {
    expect(preparerDecouverte(items.slice(0, 2), 'fr')).toBeNull()
  })
  it('retrouve le pack de chaque langue apprise', () => {
    const fichiers = readdirSync('content/packs').map((f) => `../../../content/packs/${f}`)
    for (const l of LEARN_LANGS) expect(fichierSalutations(l.code, fichiers), l.code).toBeDefined()
  })
  it('donne un exercice complet pour chaque langue apprise et chaque langue d’interface', () => {
    const fichiers = readdirSync('content/packs').map((f) => `../../../content/packs/${f}`)
    for (const l of LEARN_LANGS) {
      const f = fichierSalutations(l.code, fichiers)!.replace('../../../', '')
      const pack = JSON.parse(readFileSync(f, 'utf8')) as { items: MotPack[] }
      for (const ui of UI_LANGS.filter((u) => u.code !== l.code)) expect(preparerDecouverte(pack.items, ui.code), `${l.code} / ${ui.code}`).not.toBeNull()
    }
  })
})
