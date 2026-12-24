import { describe, expect, it } from 'vitest'
import { bandeDe, capacites, encouragement, raisonsDuTest, semaine } from '../src/engine/parcours'

describe('parcours d\'entrée', () => {
  it('niveau ressenti → bande', () => {
    expect([1, 2, 3, 4, 5].map((r) => bandeDe(r as 1))).toEqual(['debut', 'debut', 'a2', 'b1', 'b1'])
  })
  it('« Autre raison » ne choisit aucune question du test', () => {
    expect(raisonsDuTest(['autre', 'travail'])).toEqual(['travail'])
  })
  it('encouragement : une raison, une paire dédiée, un modèle, beaucoup', () => {
    expect(encouragement(['voyage'], () => 0.99)).toEqual({ kind: 'une', raison: 'voyage', variante: 2 })
    expect(encouragement(['travail', 'famille'])).toMatchObject({ kind: 'paire', paire: 'famille-travail' })
    expect(encouragement(['plaisir', 'etudes'])).toMatchObject({ kind: 'modele' })
    expect(encouragement(['famille', 'travail', 'voyage'])).toMatchObject({ kind: 'beaucoup', a: 'famille', b: 'travail' })
    expect(encouragement([])).toMatchObject({ kind: 'une', raison: 'autre' })
    expect(encouragement(['autre'])).toMatchObject({ kind: 'une', raison: 'autre' })
  })
  it('chiffres de la semaine : ceux du moteur', () => {
    expect(semaine(10)).toEqual({ mots: 28, scenes: 7, phrases: 0 }) // oral fermé (2026-12-24)
    expect(semaine(5)).toEqual({ mots: 21, scenes: 7, phrases: 0 })
  })
  it('promesse : raisons puis écoute, lecture, culture (oral fermé) ; toujours trois lignes', () => {
    expect(capacites(['travail', 'famille'])).toEqual(['famille', 'travail', 'ecoute'])
    expect(capacites(['voyage'])).toEqual(['voyage', 'ecoute', 'lecture'])
    expect(capacites([])).toEqual(['ecoute', 'lecture', 'culture'])
    expect(capacites(['culture'])).toEqual(['culture', 'ecoute', 'lecture'])
    expect(capacites(['famille', 'travail', 'voyage'])).toHaveLength(3)
  })
})
