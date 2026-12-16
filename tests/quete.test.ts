import { describe, expect, it } from 'vitest'
import quete from '../content/quete/quete.json'
import voyage from '../content/voyage/voyage.json'
import { cityOf, defiDialogue, openStageIndex, souvenirsFound, validateQuete, type QueteFile } from '../src/engine/quete'

const Q = quete as QueteFile
const stageIds = voyage.stages.map((s) => s.id)

describe('quête de Barza', () => {
  it('le fichier est valide : 8 villes, répliques complètes, diacritiques, ponctuation roumaine', () => {
    expect(validateQuete(Q, stageIds)).toEqual([])
    expect(Q.cities.map((c) => c.superBoss.id)).toHaveLength(8)
  })

  it('repère les erreurs de contenu', () => {
    const bad = structuredClone(Q)
    bad.cities[0].superBoss.lines.defi.ro = 'Încotro, păsărică !'
    bad.cities[1].apprendreBoss.lines.vaincu.ro = 'Aşa'
    delete (bad.cities[2].superBoss.lines as Partial<typeof bad.cities[0]['superBoss']['lines']>).touche
    expect(validateQuete(bad, stageIds)).toHaveLength(3)
  })

  it('le dialogue de défi tient en 3 bulles, et le boss se souvient au rejeu', () => {
    const c = cityOf(Q, 'soroca')!
    const d = defiDialogue(Q, c.superBoss)
    expect(d.map((b) => b.who)).toEqual(['boss', 'barza', 'boss'])
    expect(d[0].ro).toBe(c.superBoss.lines.defi.ro)
    expect(defiDialogue(Q, c.superBoss, true)[0].ro).toBe(c.superBoss.lines.moqueur.ro)
  })

  it('une ville exige l’XP et le super boss de la précédente', () => {
    const s = (...ids: string[]) => new Set(ids)
    expect(openStageIndex(Q, 3, s())).toBe(0)
    expect(openStageIndex(Q, 0, s('statu'))).toBe(0)
    expect(openStageIndex(Q, 3, s('statu'))).toBe(1)
    expect(openStageIndex(Q, 3, s('statu', 'muma', 'capcaun'))).toBe(3)
    expect(openStageIndex(Q, 7, s(...Q.cities.map((c) => c.superBoss.id)))).toBe(7)
  })

  it('un souvenir du frère par super boss vaincu', () => {
    expect(souvenirsFound(Q, new Set(['muma']))).toEqual(['ruban'])
  })
})
