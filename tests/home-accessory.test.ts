import { describe, expect, it } from 'vitest'
import { dressScene, STORK_AT } from '../src/ui/home/accessory'
import { ACCESSOIRES } from '../src/ui/accessoires'
import jour from '../src/ui/home/scenes/printemps-jour.svg?raw'
import nuit from '../src/ui/home/scenes/hiver-colinde-nuit.svg?raw'

describe('accessoire dans la scène de l’accueil', () => {
  it('sans accessoire, la scène ne change pas', () => {
    expect(dressScene(jour)).toBe(jour)
    expect(dressScene(jour, '')).toBe(jour)
  })
  it('le calque est posé juste après la cigogne, jour comme nuit', () => {
    for (const svg of [jour, nuit]) {
      const habillee = dressScene(svg, ACCESSOIRES.chapeau.calque)
      const i = habillee.indexOf(`<g transform="translate(${STORK_AT.x},${STORK_AT.y})">`)
      expect(i).toBeGreaterThan(habillee.indexOf('<use href="#st-'))
      expect(habillee).toContain(ACCESSOIRES.chapeau.calque)
      expect(habillee.length).toBe(svg.length + ACCESSOIRES.chapeau.calque.length + `<g transform="translate(${STORK_AT.x},${STORK_AT.y})"></g>`.length)
    }
  })
  it('la cigogne des scènes est bien à la position annoncée', () => {
    expect(jour).toContain(`<use href="#st-c" x="${STORK_AT.x}" y="${STORK_AT.y}"`)
    expect(nuit).toContain(`<use href="#st-s" x="${STORK_AT.x}" y="${STORK_AT.y}"`)
  })
})
