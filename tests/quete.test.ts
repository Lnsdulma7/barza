import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import quete from '../content/quete/quete.json'
import queteEn from '../content/quete/quete.en.json'
import voyage from '../content/voyage/voyage.json'
import { cityOf, defiDialogue, normalizeQuete, openStageIndex, souvenirsFound, validateQuete, type QueteFile } from '../src/engine/quete'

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

describe('quête du monde anglais', () => {
  const EN = normalizeQuete(queteEn)
  const stages = ['london', 'windsor', 'sherwood', 'fens', 'durham', 'cornwall', 'yorkshire', 'highlands']

  it('8 villes, 16 boss, répliques complètes, sans « text » oublié', () => {
    expect(validateQuete(EN, stages)).toEqual([])
    expect(EN.cities).toHaveLength(8)
    expect(EN.cities.flatMap((c) => [c.superBoss.id, c.apprendreBoss.id])).toHaveLength(16)
  })

  it('chaque boss a ses 4 dessins et ses répliques ont une traduction française', () => {
    const files = readdirSync('src/assets/boss')
    for (const c of EN.cities) {
      for (const b of [c.superBoss, c.apprendreBoss]) {
        for (const m of ['defi', 'moqueur', 'touche', 'vaincu']) expect(files, `${b.id}-${m}`).toContain(`${b.id}-${m}.svg`)
        for (const l of Object.values(b.lines)) expect(l.fr.length).toBeGreaterThan(3)
      }
    }
  })

  it('aucun identifiant de boss anglais ne recoupe un boss roumain', () => {
    const ro = new Set(Q.cities.flatMap((c) => [c.superBoss.id, c.apprendreBoss.id]))
    for (const c of EN.cities) for (const id of [c.superBoss.id, c.apprendreBoss.id]) expect(ro.has(id)).toBe(false)
  })

  it('le défi anglais se lit dans les bulles existantes', () => {
    const d = defiDialogue(EN, EN.cities[0].superBoss)
    expect(d[0].ro).toBe('Two heads, two questions. Who are you?')
    expect(d[1].ro).toBe('I’m looking for my brother. Will you let me through?')
  })
})
