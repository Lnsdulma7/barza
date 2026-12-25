import { describe, expect, it } from 'vitest'
import {
  MOUVEMENTS, RANGS, TAILLE_GROUPE, classer, defiGagne, jourDeSemaine, joursRestants, rangSuivant, xpParJour, xpPourMonter, zoneDe,
} from '../src/engine/social'
import { groupeExemple } from '../src/engine/social-exemples'

describe('ligue', () => {
  it('garde un groupe de 20, avec une seule ligne « moi » au pseudo choisi', () => {
    const g = groupeExemple('Barza34', 'leo')
    expect(g).toHaveLength(TAILLE_GROUPE)
    expect(g.filter((j) => j.moi)).toEqual([expect.objectContaining({ nom: 'Barza34', xp: 1480 })])
  })

  it('classe par XP sans toucher à la liste reçue', () => {
    const liste = [{ xp: 1 }, { xp: 3 }, { xp: 2 }]
    expect(classer(liste).map((j) => j.xp)).toEqual([3, 2, 1])
    expect(liste.map((j) => j.xp)).toEqual([1, 3, 2])
  })

  it('en Or, les 5 premiers montent et les 3 derniers descendent', () => {
    expect([1, 5, 6, 17, 18, 20].map((p) => zoneDe(p, 'or'))).toEqual(['montee', 'montee', 'maintien', 'maintien', 'descente', 'descente'])
  })

  it('ne fait jamais descendre sous Bronze ni monter au-dessus de Diamant', () => {
    expect(MOUVEMENTS.bronze.descendent).toBe(0)
    expect(MOUVEMENTS.diamant.montent).toBe(0)
    for (const rang of RANGS) {
      for (let p = 1; p <= TAILLE_GROUPE; p++) expect(RANGS).toContain(rangSuivant(rang, p))
    }
    expect(rangSuivant('bronze', 20)).toBe('bronze')
    expect(rangSuivant('diamant', 1)).toBe('diamant')
    expect(rangSuivant('or', 4)).toBe('platine')
    expect(rangSuivant('or', 19)).toBe('argent')
  })

  it('dit combien d’XP il manque pour monter', () => {
    const c = classer(groupeExemple('Moi', 'leo'))
    expect(xpPourMonter(c, 'or')).toBe(81)
    expect(xpPourMonter(c, 'argent')).toBe(0)
    expect(xpPourMonter(c, 'diamant')).toBe(0)
  })
})

describe('semaine de ligue', () => {
  const lundi = new Date(2026, 11, 21)
  const dimanche = new Date(2026, 11, 27)

  it('va du lundi au dimanche', () => {
    expect(jourDeSemaine(lundi)).toBe(0)
    expect(jourDeSemaine(dimanche)).toBe(6)
    expect(joursRestants(lundi)).toBe(6)
    expect(joursRestants(dimanche)).toBe(0)
  })

  it('répartit le total sur les jours écoulés seulement', () => {
    for (let jour = 0; jour < 7; jour++) {
      const jours = xpParJour(1480, 240, jour)
      expect(jours.reduce((a, b) => a + b, 0)).toBe(1480)
      expect(jours.slice(jour + 1).every((x) => x === 0)).toBe(true)
    }
    expect(xpParJour(1480, 240, 3)[3]).toBeGreaterThanOrEqual(240)
  })
})

describe('défi à deux', () => {
  it('ouvre le coffre à 8 réussites sur 10', () => {
    expect(defiGagne(7)).toBe(false)
    expect(defiGagne(8)).toBe(true)
  })
})
