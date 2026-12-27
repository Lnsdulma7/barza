import { describe, expect, it } from 'vitest'
import { ADRESSE_SIGNALEMENT, MAX_SIGNALEMENTS, ajouter, corps, creer, mailto, retirer } from '../src/engine/signalement'

const meta = { langue: 'ro', interface: 'fr', version: '0.271.0' }
const un = (n = 'x') => creer({ ecran: 'quiz', itemId: `vocab.${n}`, prompt: 'Mă doare capul', attendu: 'J’ai mal à la tête', donnee: 'Ma tête me fait mal' }, 'refusee', '  ok  ', meta, new Date('2026-12-27T08:00:00Z'))

describe('signalement', () => {
  it('garde la note rognée et la date', () => {
    const s = un()
    expect(s.note).toBe('ok')
    expect(s.date).toBe('2026-12-27T08:00:00.000Z')
  })
  it('omet les champs vides et reprend la carte', () => {
    const t = corps(creer({ ecran: 'jour' }, 'autre', '', meta))
    expect(t).not.toContain('Note')
    expect(t).not.toContain('Carte')
    expect(corps(un('a'))).toContain('Carte : vocab.a')
  })
  it('mailto va à l’adresse dédiée, encodé', () => {
    const u = mailto(un())
    expect(u.startsWith(`mailto:${ADRESSE_SIGNALEMENT}?subject=`)).toBe(true)
    expect(u).not.toContain(' ')
    expect(decodeURIComponent(u)).toContain('Question : Mă doare capul')
  })
  it('ajoute en tête, plafonne, retire', () => {
    let l = ajouter([], un('1'))
    l = ajouter(l, un('2'))
    expect(l[0].itemId).toBe('vocab.2')
    for (let i = 0; i < MAX_SIGNALEMENTS + 5; i++) l = ajouter(l, un(String(i)))
    expect(l).toHaveLength(MAX_SIGNALEMENTS)
    expect(retirer(l, l[0].id)).toHaveLength(MAX_SIGNALEMENTS - 1)
  })
})
