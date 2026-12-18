import { describe, expect, it } from 'vitest'
import { dressScene } from '../src/ui/home/accessory'
import { ACCESSOIRES } from '../src/ui/accessoires'
import jour from '../src/ui/home/scenes/printemps-jour.svg?raw'
import nuit from '../src/ui/home/scenes/hiver-colinde-nuit.svg?raw'

describe('accessoire dans la scène de l’accueil (origami)', () => {
  it('sans accessoire, la scène ne change pas', () => {
    expect(dressScene(jour)).toBe(jour)
    expect(dressScene(jour, '')).toBe(jour)
  })
  it('chaque scène a une Barza qui saute (stork) avec une place pour l’accessoire', () => {
    for (const svg of [jour, nuit]) {
      expect(svg.match(/<!--ACC-->/g)).toHaveLength(1)
      expect(svg.indexOf('<g class="stork"><svg x="46" y="78" width="76" height="76" viewBox="-2 8 80 80"')).toBeGreaterThan(0)
      expect(svg.indexOf('<!--ACC-->')).toBeGreaterThan(svg.indexOf('<g class="stork">'))
    }
  })
  it('le calque est posé dans la Barza de la scène, jour comme nuit', () => {
    for (const svg of [jour, nuit]) {
      const habillee = dressScene(svg, ACCESSOIRES.chapeau.calque)
      expect(habillee).toContain(ACCESSOIRES.chapeau.calque)
      expect(habillee).not.toContain('<!--ACC-->')
      expect(habillee.length).toBe(svg.length - '<!--ACC-->'.length + ACCESSOIRES.chapeau.calque.length)
    }
  })
})
