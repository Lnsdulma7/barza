import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { checkPacks } from '../scripts/content-check'
import type { Pack } from '../src/engine/content-types'

const load = (): Pack => JSON.parse(readFileSync('tests/fixtures/pack-exemple.json', 'utf8'))

describe('validation du contenu', () => {
  it('accepte le pack d’exemple', () => {
    expect(checkPacks([load()])).toEqual([])
  })

  it('refuse un pack au format 1 (à convertir avec scripts/convert-content-v2.ts)', () => {
    const p = JSON.parse(JSON.stringify(load())) as Record<string, unknown>
    p.formatVersion = 1
    expect(checkPacks([p as unknown as Pack]).map((x) => x.message).join()).toMatch(/formatVersion/)
  })

  it('exige la langue apprise sur chaque mot et les explications dans chaque langue de sources', () => {
    const p = load()
    delete (p.items[0] as { text?: string }).text
    p.pack.title = { en: 'Only English' }
    const msgs = checkPacks([p]).map((x) => x.message).join('\n')
    expect(msgs).toMatch(/champ « text »/)
    expect(msgs).toMatch(/traduction « fr » manquante/)
  })

  it('applique les règles de chaque langue : cyrillique seul dans un pack russe, pas dans une glose russe', () => {
    const p = load()
    p.items.push({ type: 'phrase', id: 'exp.ru.test', level: 'A1', tags: [], fr: 'Bonjour', text: 'Salut', ru: 'Привет hello', examples: [{ text: 'Salut', fr: 'Bonjour' }] } as never)
    // Pack roumain : la glose russe peut citer un mot roumain en lettres latines.
    expect(checkPacks([p]).map((x) => x.message).join()).not.toMatch(/cyrillique seul/)
    // Pack dont la langue apprise est le russe : cyrillique seul.
    const pr = { ...p, lang: 'ru' } as typeof p
    expect(checkPacks([pr]).map((x) => x.message).join()).toMatch(/cyrillique seul/)
  })

  it('bloque les diacritiques à cédille', () => {
    const p = load()
    ;(p.items[0] as { text: string }).text = 'şcoală'
    expect(checkPacks([p]).map((x) => x.message).join()).toMatch(/cédille/)
  })

  it('bloque les IDs en double et les mauvais préfixes', () => {
    const p = load()
    p.items.push({ ...p.items[0] })
    p.items.push({ ...p.items[0], id: 'exp.mauvais.prefixe' })
    const msgs = checkPacks([p]).map((x) => x.message).join('\n')
    expect(msgs).toMatch(/déjà utilisé/)
    expect(msgs).toMatch(/doit commencer par « voc\. »/)
  })

  it('bloque un renvoi vers un ID inexistant', () => {
    const p = load()
    p.items[0].see = ['gram.nexiste.pas']
    expect(checkPacks([p]).map((x) => x.message).join()).toMatch(/inexistant/)
  })

  it('bloque un ID publié puis supprimé', () => {
    expect(checkPacks([load()], ['voc.disparu.mot']).map((x) => x.message).join()).toMatch(/deprecated/)
  })

  it('rejette un élément incomplet (schéma)', () => {
    const p = load()
    delete (p.items[0] as Partial<{ examples: unknown }>).examples
    expect(checkPacks([p]).length).toBeGreaterThan(0)
  })

  it('vérifie qu’un jeu de rôle mène toujours à une fin', () => {
    const p = load()
    const jdr = p.items.find((i) => i.type === 'roleplay')!
    if (jdr.type !== 'roleplay') throw new Error()
    jdr.nodes.fin.choices = [{ ro: 'Da.', fr: 'Oui.', next: 'debut', ok: true }]
    jdr.nodes.debut.choices = jdr.nodes.debut.choices.map((c) => ({ ...c, next: 'fin' }))
    expect(checkPacks([p]).map((x) => x.message).join()).toMatch(/aucun chemin/)
  })
})

describe('pack anglais « Salutations »', () => {
  const en = JSON.parse(readFileSync('content/packs/en.core.a1.salutations.json', 'utf8')) as Pack
  it('passe les contrôles et porte une leçon avec ses exercices', () => {
    expect(checkPacks([en])).toEqual([])
    const lesson = en.items.find((i) => i.type === 'lesson')
    expect(lesson?.type === 'lesson' && lesson.exercises.length).toBe(6)
    expect(en.items.filter((i) => i.type === 'vocab' || i.type === 'phrase').length).toBeGreaterThanOrEqual(50)
  })
})
