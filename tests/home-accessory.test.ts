import { describe, expect, it } from 'vitest'
import { withAccessory } from '../src/ui/accessoires'
import { CALQUES } from '../src/ui/accessoires-origami'
import jour from '../src/ui/home/scenes/printemps-jour.svg?raw'
import nuit from '../src/ui/home/scenes/hiver-colinde-nuit.svg?raw'

describe('accessoire dans la scène de l’accueil (origami)', () => {
  it('sans accessoire, la scène ne change pas', () => {
    expect(withAccessory(jour)).toBe(jour)
  })
  it('chaque scène a une Barza qui saute (stork) avec une place sur la tête et une sur le corps', () => {
    for (const svg of [jour, nuit]) {
      const barza = svg.indexOf('<g class="stork"><svg x="46" y="78" width="76" height="76" viewBox="-2 8 80 80"')
      expect(barza).toBeGreaterThan(0)
      for (const zone of ['<!--ACC-TETE-->', '<!--ACC-CORPS-->']) {
        expect(svg.split(zone)).toHaveLength(2)
        expect(svg.indexOf(zone)).toBeGreaterThan(barza)
      }
    }
  })
  it('le calque est posé dans la Barza de la scène, jour comme nuit', () => {
    for (const svg of [jour, nuit]) for (const acc of ['chapeau', 'sac'] as const) {
      expect(withAccessory(svg, acc, CALQUES[acc])).toContain(CALQUES[acc])
    }
  })
})

// Scène épurée de l'accueil (v0.56) : mêmes garanties, et les couleurs liées au thème passent par les variables --scn-*.
const epurees = import.meta.glob<string>('../src/ui/home/scenes-min/*.svg', { query: '?raw', import: 'default', eager: true })

describe('scène épurée de l’accueil (v0.56)', () => {
  const noms = Object.keys(epurees)
  it('20 scènes : 5 habillages × 4 moments', () => {
    expect(noms).toHaveLength(20)
    for (const h of ['printemps', 'ete', 'automne', 'hiver', 'hiver-colinde']) for (const m of ['aube', 'jour', 'soir', 'nuit']) {
      expect(noms).toContain(`../src/ui/home/scenes-min/${h}-${m}.svg`)
    }
  })
  it('chaque scène a une Barza agrandie qui saute, avec une place pour l’accessoire', () => {
    for (const svg of Object.values(epurees)) {
      for (const zone of ['<!--ACC-TETE-->', '<!--ACC-CORPS-->']) expect(svg.split(zone)).toHaveLength(2)
      expect(svg).toContain('<g class="stork"><svg x="-9" y="40" width="136" height="136" viewBox="-2 8 80 80"')
      expect(withAccessory(svg, 'chapeau', CALQUES.chapeau)).toContain(CALQUES.chapeau)
    }
  })
  it('aucun décor plein cadre ni filtre « papier » sur toute la scène', () => {
    for (const svg of Object.values(epurees)) {
      expect(svg).not.toMatch(/<rect width="260" height="182"/)
      expect(svg).not.toContain('mix-blend-mode')
      expect(svg).toContain('var(--scn-')
    }
  })
})
