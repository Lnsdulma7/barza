import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { withAccessory } from '../src/ui/accessoires'

describe('accessoires de la cigogne', () => {
  const svg = readFileSync('src/assets/cigogne/contente.svg', 'utf8')
  it('ajoute le calque origami du sac en fin de dessin', () => {
    const out = withAccessory(svg, 'sac')
    expect(out.endsWith('</g></svg>')).toBe(true)
    expect(out).toContain('<g class="acc"')
    expect(out.length).toBeGreaterThan(svg.length)
  })
  it('v0.15 : les 5 accessoires d’exploit ont un calque', () => {
    for (const a of ['martisor', 'caciula', 'couronne', 'raisin', 'toque']) expect(withAccessory(svg, a)).toContain('<g class="acc"')
  })
  it('les 13 accessoires ont un calque origami dans le repère de Barza', () => {
    for (const a of ['fluier', 'batista', 'spice', 'sac', 'chapeau', 'lunettes', 'ghiocel', 'cozonac', 'martisor', 'caciula', 'couronne', 'raisin', 'toque']) {
      const out = withAccessory(svg, a)
      expect(out).toMatch(/<g class="acc" transform="rotate\([^"]+\)"><svg x="[\d.]+" y="[\d.]+" width="\d+" height="\d+" viewBox="0 0 40 40"/)
    }
  })
  it('sans accessoire ou accessoire inconnu : sprite inchangé', () => {
    expect(withAccessory(svg)).toBe(svg)
    expect(withAccessory(svg, 'inconnu')).toBe(svg)
  })
})
