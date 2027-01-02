import { describe, expect, it } from 'vitest'
import ja from '../content/placement/test-positionnement.ja.json'
import { normalizePlacementTest, placementDepart, ressentiCecr, sansTest, scorePlacement, startLevelFromRessenti, type Outcome } from '../src/engine/placement'
import { bandeDe, RESSENTIS } from '../src/engine/parcours'

const test_ = normalizePlacementTest(ja)
const ids = test_.blocks.flatMap((b) => b.questions.map((q) => q.id))

describe('« jamais pratiqué » (ressenti 0)', () => {
  it('est le premier choix, saute le test et part de A1', () => {
    expect(RESSENTIS[0]).toBe(0)
    expect(sansTest(0)).toBe(true)
    expect(sansTest(1)).toBe(false)
    expect(startLevelFromRessenti(0, 'ja')).toBe('A1')
    expect(bandeDe(0)).toBe('debut')
    expect(ressentiCecr(0, 'ja')).toBe('A1')
  })
  it('garde les anciens niveaux ressentis 1 à 5', () => {
    expect([1, 2, 3, 4, 5].map((r) => startLevelFromRessenti(r as 1, 'ja'))).toEqual(['A1', 'A2', 'B1', 'B2', 'B2'])
    expect([1, 2, 3, 4, 5].map((r) => startLevelFromRessenti(r as 1, 'ro'))).toEqual(['B1', 'B1', 'B1', 'B2', 'C1'])
    expect([1, 2, 3, 4, 5].map((r) => ressentiCecr(r as 1, 'ro'))).toEqual(['A1', 'A1–A2', 'A2–B1', 'B1–B2', 'B2–C1'])
  })
  it('enregistre A1 palier 1 sans rien prétendre mesurer', () => {
    const p = placementDepart(new Date('2027-01-02'))
    expect([p.level, p.tier, p.sansTest, p.total]).toEqual(['A1', 1, true, 0])
  })
})

describe('bilan fondé sur les réponses', () => {
  it('zéro bonne réponse : « aucune », A1 palier 1, tous les blocs vides', () => {
    const answers = Object.fromEntries(ids.map((id) => [id, 'ne-sait-pas' as Outcome]))
    const r = scorePlacement(test_, answers)
    expect(r.aucune).toBe(true)
    expect([r.level, r.tier]).toEqual(['A1', 1])
    expect(r.blocs?.every((b) => b.zero)).toBe(true)
  })
  it('au moins une bonne réponse : pas « aucune », le bloc réussi n’est pas vide', () => {
    const answers = Object.fromEntries(ids.map((id) => [id, 'faux' as Outcome]))
    const b = test_.blocks[0]
    answers[b.questions[0].id] = 'juste'
    const r = scorePlacement(test_, answers)
    expect(r.aucune).toBeUndefined()
    expect(r.blocs?.find((x) => x.id === b.id)?.zero).toBeUndefined()
    expect(r.blocs?.filter((x) => x.id !== b.id).every((x) => x.zero)).toBe(true)
  })
})
