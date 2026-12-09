import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { checkPacks } from '../scripts/content-check'
import type { Pack } from '../src/engine/content-types'

const load = (): Pack => JSON.parse(readFileSync('tests/fixtures/pack-exemple.json', 'utf8'))

describe('validation du contenu', () => {
  it('accepte le pack d’exemple', () => {
    expect(checkPacks([load()])).toEqual([])
  })

  it('bloque les diacritiques à cédille', () => {
    const p = load()
    ;(p.items[0] as { ro: string }).ro = 'şcoală'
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
