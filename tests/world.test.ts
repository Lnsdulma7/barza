import { describe, expect, it } from 'vitest'
import { voyageOf, queteOfLang, VOYAGE_EN, VOYAGE_RO, QUETE_EN, QUETE_RO, WORLD_VOYAGE } from '../src/db/world-all'
import { bootTargetLang } from '../src/engine/langs'

describe('monde de la langue apprise', () => {
  it('choisit le voyage et la quête selon la langue', () => {
    expect(voyageOf('ro')).toBe(VOYAGE_RO)
    expect(voyageOf('en')).toBe(VOYAGE_EN)
    expect(queteOfLang('ro')).toBe(QUETE_RO)
    expect(queteOfLang('en')).toBe(QUETE_EN)
    expect(voyageOf('fr')).toBe(VOYAGE_RO)
  })
  it('reste roumain tant qu’aucune langue n’est enregistrée', () => {
    expect(bootTargetLang()).toBe('ro')
    expect(WORLD_VOYAGE).toBe(VOYAGE_RO)
  })
  it('les identifiants des deux mondes ne se recouvrent pas (progression sûre)', () => {
    const ro = new Set(VOYAGE_RO.stages.map((s) => s.id))
    for (const s of VOYAGE_EN.stages) expect(ro.has(s.id)).toBe(false)
  })
})
