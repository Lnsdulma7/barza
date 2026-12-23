// Scène « Le retour » : déroulé, images et traductions.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import paquet from '../src/assets/retour/retour.json'
import { FPS } from '../src/ui/intro/deroule'
import { decouper } from '../src/ui/intro/images'
import { bulleRetour, demiTour, depliage, deroulerRetour, etapeSuivante, hauteurRetour, imageFixeRetour, imageRetour, placement, type BullesRetour, type SegmentsRetour } from '../src/ui/retour/deroule'
import { retourPage as en } from '../src/i18n/en/arrivee'
import { retourPage as fr } from '../src/i18n/fr/arrivee'
import { retour as de } from '../src/i18n/de/retour'
import { retour as es } from '../src/i18n/es/retour'
import { retour as it_ } from '../src/i18n/it/retour'
import { retour as ro } from '../src/i18n/ro/retour'
import { retour as ru } from '../src/i18n/ru/retour'
import { LANGS } from '../src/engine/langs'

const segments = paquet.segments as unknown as SegmentsRetour
const bulles = (x: { bulle1: string; bulle2: string }): BullesRetour => [x.bulle1, x.bulle2]
const d = deroulerRetour(segments, bulles(fr), 5)
/** Deux ombres (de dos, de face) puis les images de Barza. */
const total = paquet.tailles.length - 2

describe('déroulé', () => {
  it('enchaîne l’attente, le demi-tour, deux bulles, la liste puis le bouton', () => {
    const instants = [d.entend, d.tourne, d.pivote, ...d.bulles, d.liste, d.bouton]
    expect(instants).toEqual([...instants].sort((a, b) => a - b))
    expect(d.bulles[0]).toBeLessThan(5)
    expect(d.bouton).toBeLessThan(11)
  })

  it('laisse plus de temps à une première bulle plus longue, et plus de mots allongent la liste', () => {
    const long = deroulerRetour(segments, [fr.bulle1.repeat(4), fr.bulle2], 5)
    expect(long.liste - long.bulles[1]).toBeCloseTo(d.liste - d.bulles[1])
    expect(long.bulles[1] - long.bulles[0]).toBeGreaterThan(d.bulles[1] - d.bulles[0])
    expect(deroulerRetour(segments, bulles(fr), 3).bouton).toBeLessThan(d.bouton)
  })

  it('passe à l’étape suivante par un toucher, jusqu’au bouton', () => {
    expect(bulleRetour(d, 0)).toBe(0)
    let t = 0
    const etapes: number[] = []
    for (let suivante = etapeSuivante(d, t); suivante !== undefined; suivante = etapeSuivante(d, t)) {
      etapes.push(suivante)
      t = suivante
    }
    expect(etapes).toEqual([d.pivote, d.bulles[0], d.bulles[1], d.liste])
    expect(bulleRetour(d, d.bulles[0])).toBe(1)
    expect(bulleRetour(d, d.liste)).toBe(2)
  })

  it('demande toujours une image qui existe, et finit posé au sol', () => {
    for (let t = 0; t < d.bouton + 5; t += 1 / FPS / 3) {
      const i = imageRetour(segments, d, t)
      expect(Number.isInteger(i) && i >= 0 && i < total, `t = ${t}, image ${i}`).toBe(true)
      expect(hauteurRetour(d, t)).toBeGreaterThanOrEqual(0)
    }
    expect(hauteurRetour(d, d.bouton)).toBe(0)
    for (const t of [0, d.bulles[1] + 1]) expect(imageFixeRetour(segments, d, t)).toBeLessThan(total)
  })

  it('déplie les mots un à un, puis range la scène au-dessus de la liste', () => {
    expect(depliage(d, d.liste, 0)).toBe(0)
    expect(depliage(d, d.bouton, 4)).toBe(1)
    expect(depliage(d, d.liste + 0.8, 0)).toBeGreaterThan(depliage(d, d.liste + 0.8, 3))
    expect(placement(d, d.liste - 1)).toBe(0)
    expect(placement(d, d.liste + 1)).toBe(1)
    expect(demiTour(d, d.pivote)).toBe(0)
    expect(demiTour(d, d.pivote + 1)).toBe(1)
  })
})

describe('images', () => {
  it('le fichier contient toutes les images annoncées', () => {
    const octets = readFileSync('src/assets/retour/retour.bin')
    const donnees = octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength) as ArrayBuffer
    expect(Object.values(segments).reduce((somme, [, nombre]) => somme + nombre, 0)).toBe(total)
    const images = decouper(donnees, paquet.tailles)
    expect(images.barza).toHaveLength(total + 1)
    let debut = 0
    for (const taille of paquet.tailles) {
      expect(octets.toString('latin1', debut + 8, debut + 12)).toBe('WEBP')
      debut += taille
    }
    expect(() => decouper(donnees.slice(1), paquet.tailles)).toThrow()
  })
})

describe('dialogue traduit', () => {
  it('existe dans les 7 langues prévues, sans texte vide ni trop long pour une bulle', () => {
    const textes = { fr, en, ro, es, de, it: it_, ru }
    expect(Object.keys(textes).sort()).toEqual([...LANGS].sort())
    for (const [langue, x] of Object.entries(textes)) {
      for (const cle of ['bulle1', 'bulle2', 'commencer'] as const) {
        const texte = x[cle]
        expect(texte.trim(), `${langue}.${cle}`).not.toBe('')
        expect(texte.length, `${langue}.${cle}`).toBeLessThanOrEqual(cle === 'commencer' ? 20 : 120)
        expect(texte, `${langue}.${cle}`).not.toMatch(/\w'\w|[şţŞŢ]/)
      }
    }
  })
})
