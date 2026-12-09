import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { withAccessory } from '../src/ui/accessoires'

describe('accessoires de la cigogne', () => {
  const svg = readFileSync('src/assets/cigogne/contente.svg', 'utf8')
  it('ajoute le calque du sac en fin de sprite, en pixel art', () => {
    const out = withAccessory(svg, 'sac')
    expect(out.endsWith('</g></svg>')).toBe(true)
    expect(out).toContain('<g class="acc">')
    expect(out.length).toBeGreaterThan(svg.length)
  })
  it('sans accessoire ou accessoire inconnu : sprite inchangé', () => {
    expect(withAccessory(svg)).toBe(svg)
    expect(withAccessory(svg, 'martisor')).toBe(svg)
  })
})
