import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { CALQUES, ZONES } from '../src/ui/accessoires-origami'
import { withAccessory } from '../src/ui/accessoires'

describe('accessoires de la cigogne', () => {
  const svg = readFileSync('src/assets/cigogne/contente.svg', 'utf8')
  it('les 7 humeurs portent le foulard rouge et ont une place sur la tête et une sur le corps', () => {
    for (const humeur of ['contente', 'encourage', 'surprise', 'fiere', 'endormie', 'triste', 'hourra']) {
      const dessin = readFileSync(`src/assets/cigogne/${humeur}.svg`, 'utf8')
      expect(dessin).toContain('class="scarf"')
      expect(dessin.split('<!--ACC-TETE-->')).toHaveLength(2)
      expect(dessin.split('<!--ACC-CORPS-->')).toHaveLength(2)
    }
  })
  it('chaque accessoire prend la place prévue ; une coiffe cache la huppe', () => {
    for (const [acc, zone] of Object.entries(ZONES)) {
      const out = withAccessory(svg, acc, CALQUES[acc])
      expect(out).toContain('<g class="acc"')
      expect(out.includes('<!--ACC-CORPS-->')).toBe(zone !== 'corps')
      expect(out.includes('<g class="tuft" display="none"')).toBe(zone === 'coiffe')
    }
  })
  it('v0.15 : les 5 accessoires d’exploit ont un calque', () => {
    for (const a of ['martisor', 'caciula', 'couronne', 'raisin', 'toque']) expect(withAccessory(svg, a, CALQUES[a])).toContain('<g class="acc"')
  })
  it('les 13 accessoires ont un calque origami dans le repère de Barza', () => {
    for (const a of ['fluier', 'batista', 'spice', 'sac', 'chapeau', 'lunettes', 'ghiocel', 'cozonac', 'martisor', 'caciula', 'couronne', 'raisin', 'toque']) {
      const out = withAccessory(svg, a, CALQUES[a])
      expect(out).toMatch(/<g class="acc" transform="rotate\([^"]+\)"><svg x="[\d.]+" y="[\d.]+" width="\d+" height="[\d.]+" (?:preserveAspectRatio="none" )?viewBox="0 0 40 40"/)
    }
  })
  it('sans accessoire ou accessoire inconnu : sprite inchangé', () => {
    expect(withAccessory(svg)).toBe(svg)
    expect(withAccessory(svg, 'inconnu')).toBe(svg)
  })
})
