// Abonnement Plus : prix, dates de l'essai et du rappel, parcours fermé tant que la vente n'est pas ouverte.
import { describe, expect, it } from 'vitest'
import { acheter, ajouterJours, dateRappel, ESSAI_JOURS, finEssai, FORMULES, joursEntre, ORDRE_FORMULES, prixParMois, RAPPELS_JOURS } from '../src/engine/abonnement'
import { PLUS_OUVERT } from '../src/engine/offre'

const jour = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

describe('abonnement Plus', () => {
  it('garde les prix décidés', () => {
    expect(FORMULES).toEqual({ annuel: { prix: 49.99, periode: 'an' }, mensuel: { prix: 7.99, periode: 'mois' }, famille: { prix: 79.99, periode: 'an' } })
    expect(ORDRE_FORMULES[0]).toBe('annuel')
  })

  it('calcule le prix par mois de l’annuel', () => {
    expect(prixParMois('annuel')).toBe(4.17)
    expect(prixParMois('mensuel')).toBe(7.99)
  })

  it('fixe la fin de l’essai à 7 jours et le rappel 3 ou 2 jours avant', () => {
    const debut = new Date(2026, 11, 25, 18, 30)
    expect(ESSAI_JOURS).toBe(7)
    expect(jour(finEssai(debut))).toBe('2027-01-01')
    expect(RAPPELS_JOURS).toEqual([3, 2])
    expect(jour(dateRappel(debut, 3))).toBe('2026-12-29')
    expect(jour(dateRappel(debut, 2))).toBe('2026-12-30')
  })

  it('compte les jours sans être gêné par le changement d’heure', () => {
    const debut = new Date(2027, 2, 25, 23, 0)
    expect(jour(finEssai(debut))).toBe('2027-04-01')
    expect(joursEntre(debut, finEssai(debut))).toBe(7)
    expect(jour(ajouterJours(new Date(2026, 0, 30), 3))).toBe('2026-02-02')
  })

  it('reste fermé : la vente n’est pas ouverte et le paiement n’est pas branché', async () => {
    expect(PLUS_OUVERT).toBe(false)
    expect(await acheter('annuel')).toBe('indisponible')
  })
})
