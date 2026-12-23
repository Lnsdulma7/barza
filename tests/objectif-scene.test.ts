import { describe, expect, it } from 'vitest'
import paquet from '../src/assets/objectif/barza.json'
import { bulleA } from '../src/ui/celebration/objectif/scene'
import { hasard } from '../src/ui/celebration/objectif/papier'
import { borne, cadreA, doux, freine, pop, cheminA, imageA, lumiereA, MONTEE, T, vitesseA, type Segments } from '../src/ui/celebration/objectif/deroule'

const segments = paquet.segments as unknown as Segments
const total = paquet.tailles.length - 3 // trois nuages devant les images de Barza

describe('scène « Objectif atteint » : horloge', () => {
  it('le paquet contient une image par numéro de segment, plus 3 nuages', () => {
    const images = Object.values(segments).reduce((n, [, nombre]) => n + nombre, 0)
    expect(images).toBe(total)
    expect(paquet.etoile).toHaveLength(total)
  })

  it('chaque instant tombe sur une image qui existe, de 0 à 20 s', () => {
    for (let t = 0; t < 20; t += 1 / 60) {
      const i = imageA(segments, t)
      expect(i).toBeGreaterThanOrEqual(0)
      expect(i).toBeLessThan(total)
    }
  })

  it('les segments se suivent dans l’ordre et la pose finale boucle', () => {
    expect(imageA(segments, 0)).toBe(segments.elan[0])
    expect(imageA(segments, T.depart + 0.001)).toBe(segments.depart[0])
    expect(imageA(segments, T.tour + 0.001)).toBe(segments.tour[0])
    const boucle = segments.gloire[1] / 24
    expect(imageA(segments, T.gloire + 0.1)).toBe(imageA(segments, T.gloire + 0.1 + boucle))
  })

  it('la montée accélère au départ, ralentit à la prise et ne recule jamais', () => {
    expect(vitesseA(0)).toBe(0)
    expect(vitesseA(T.depart + 0.3)).toBeGreaterThan(0.9)
    expect(vitesseA(T.prise + 0.7)).toBe(0)
    let avant = 0
    for (let t = 0; t < 6; t += 0.05) {
      const x = cheminA(t)
      expect(x).toBeGreaterThanOrEqual(avant)
      avant = x
    }
    expect(cheminA(6)).toBeCloseTo(MONTEE, 5)
  })

  it('la lumière s’allume à la prise, jamais avant, et ne s’éteint plus', () => {
    expect(lumiereA(T.eclat - 0.01)).toBe(0)
    expect(lumiereA(T.gloire)).toBeGreaterThan(0.8)
    for (let t = T.gloire; t < T.gloire + 5; t += 0.05) expect(lumiereA(t)).toBeGreaterThan(0.7)
  })

  it('le cadre revient à plat à la pose finale', () => {
    expect(Math.abs(cadreA(T.gloire + 3).angle)).toBeLessThan(0.01)
    expect(Math.abs(cadreA(T.gloire + 3).zoom - 1)).toBeLessThan(0.01)
  })

  it('l’annonce arrive avant le compteur, puis la ligne d’objectif, puis le bouton', () => {
    expect(T.bulle).toBeLessThan(T.compteur)
    expect(T.compteur).toBeLessThan(T.compteurFin)
    expect(T.compteurFin).toBeLessThan(T.objectif + 1)
    expect(T.objectif).toBeLessThan(T.gain)
  })
})

describe('scène « Objectif atteint » : petites fonctions', () => {
  it('borne, doux, freine et pop restent entre 0 et 1 aux extrémités', () => {
    expect(borne(-3)).toBe(0)
    expect(borne(7)).toBe(1)
    for (const f of [doux, freine]) {
      expect(f(0)).toBeCloseTo(0)
      expect(f(1)).toBeCloseTo(1)
      expect(f(-1)).toBeCloseTo(0)
      expect(f(2)).toBeCloseTo(1)
    }
    expect(pop(0)).toBeCloseTo(0)
  })

  it('le hasard est stable et dans [0, 1[', () => {
    for (let i = 0; i < 500; i++) {
      const x = hasard(i)
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
      expect(hasard(i)).toBe(x)
    }
  })

  it('la bulle est cachée avant T.bulle et pleine ensuite', () => {
    expect(bulleA(T.bulle - 0.1).opacite).toBe(0)
    expect(bulleA(T.bulle + 1).opacite).toBe(1)
  })
})
