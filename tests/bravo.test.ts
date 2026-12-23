// « Bravo ! » entre le test de niveau et son résultat : déroulé et sons.
import { describe, expect, it } from 'vitest'
import paquet from '../src/assets/bravo/bravo.json'
import { composer } from '../src/ui/bravo/sons'
import { derouler, imageA, imageFixe, placeA, type Segments } from '../src/ui/bravo/deroule'
import { derriere, devant } from '../src/ui/bravo/dessins'
import { FPS } from '../src/ui/film/temps'

const segments = paquet.segments as unknown as Segments
const d = derouler(segments)
const total = Object.values(segments).reduce((n, [, nombre]) => n + nombre, 0)

describe('scène « Bravo ! »', () => {
  it('reste très courte : la bulle s’ouvre en moins d’une seconde et demie, le bouton suit', () => {
    expect(d.bulle).toBeLessThan(1.5)
    expect(d.bouton).toBeLessThan(2.2)
  })

  it('montre toutes les images dans l’ordre, puis boucle sur le vol sur place', () => {
    const debutBoucle = segments.plane[0]
    for (let i = 0; i < total; i++) expect(imageA(segments, d, i / FPS)).toBe(i)
    expect(imageA(segments, d, total / FPS)).toBe(debutBoucle)
    expect(imageFixe(segments)).toBe(debutBoucle)
  })

  it('part hors de l’écran et finit à sa place, sans saut', () => {
    const [demi, bas] = [3.3, 7]
    const depart = placeA(d, 0, demi, bas)
    expect(depart.y - 2.6).toBeGreaterThan(bas)
    let avant = depart
    for (let t = 0; t < 6; t += 1 / 60) {
      const place = placeA(d, t, demi, bas)
      expect(Math.hypot(place.x - avant.x, place.y - avant.y)).toBeLessThan(0.8)
      expect(derriere(d, t, demi, bas) + devant(d, t, demi, bas)).not.toContain('NaN')
      avant = place
    }
    expect(Math.hypot(avant.x, avant.y)).toBeLessThan(0.15)
  })

  it('joue les sons dans l’ordre, une seule mélodie, quand il nous fait face', () => {
    const partition = composer(d)
    expect(partition.map((r) => r.at)).toEqual(partition.map((r) => r.at).sort((a, b) => a - b))
    expect(partition.filter((r) => r.voix === 'melodie').map((r) => r.at)).toEqual([d.face])
  })
})
