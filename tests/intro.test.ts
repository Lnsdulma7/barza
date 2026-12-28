// Scène d'intro du premier lancement : déroulé, images et traductions.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import paquet from '../src/assets/intro/barza.json'
import { decouper } from '../src/ui/film/pellicule'
import { FPS } from '../src/ui/film/temps'
import { bulleOuverte, bulleSuivante, derouler, hauteurA, imageA, imageFixe, type Bulles, type Segments } from '../src/ui/intro/deroule'
import { intro as de } from '../src/i18n/de/intro'
import { intro as en } from '../src/i18n/en/intro'
import { intro as es } from '../src/i18n/es/intro'
import { intro as fr } from '../src/i18n/fr/intro'
import { intro as it_ } from '../src/i18n/it/intro'
import { intro as ro } from '../src/i18n/ro/intro'
import { intro as ru } from '../src/i18n/ru/intro'
import { intro as pl } from '../src/i18n/pl/intro'
import { UI_LANGS } from '../src/engine/langs'

const segments = paquet.segments as unknown as Segments
const TEXTES = { ro, en, fr, es, de, it: it_, ru, pl }
const bulles = (x: Record<keyof typeof fr, string>): Bulles => [x.bulle1, x.bulle2, x.bulle3, x.bulle4]
const d = derouler(segments, bulles(fr))
const total = paquet.tailles.length - 1

describe('déroulé', () => {
  it('enchaîne chute, choc, douleur, surprise, quatre bulles puis le bouton', () => {
    const instants = [d.chute, d.choc, d.douleur, d.surprise, ...d.bulles, d.bouton]
    expect(instants).toEqual([...instants].sort((a, b) => a - b))
    expect(d.bulles[0]).toBeLessThan(3)
  })

  it('laisse plus de temps à un texte plus long', () => {
    const long = derouler(segments, [fr.bulle1, fr.bulle2.repeat(3), fr.bulle3, fr.bulle4])
    expect(long.bulles[2] - long.bulles[1]).toBeGreaterThan(d.bulles[2] - d.bulles[1])
  })

  it('passe à la bulle suivante, puis s’arrête à la quatrième', () => {
    expect(bulleOuverte(d, 0)).toBe(0)
    let t = d.choc
    for (const n of [1, 2, 3, 4]) {
      t = bulleSuivante(d, t)!
      expect(bulleOuverte(d, t)).toBe(n)
    }
    expect(bulleSuivante(d, t)).toBeUndefined()
    // Un toucher juste avant une ouverture automatique n’en saute aucune.
    expect(bulleSuivante(d, d.bulles[1] - 0.01)).toBe(d.bulles[1])
  })

  it('demande toujours une image qui existe, et finit posé au sol', () => {
    for (let t = 0; t < d.bouton + 5; t += 1 / FPS / 3) {
      const i = imageA(segments, d, t)
      expect(Number.isInteger(i) && i >= 0 && i < total, `t = ${t}, image ${i}`).toBe(true)
      expect(hauteurA(d, t)).toBeGreaterThanOrEqual(0)
    }
    expect(hauteurA(d, d.bouton)).toBe(0)
    expect([0, 1, 2, 3, 4].map((n) => imageFixe(segments, n)).every((i) => i >= 0 && i < total)).toBe(true)
  })
})

describe('images', () => {
  it('le fichier contient toutes les images annoncées', () => {
    const octets = readFileSync('src/assets/intro/barza.bin')
    const donnees = octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength) as ArrayBuffer
    expect(Object.values(segments).reduce((somme, [, nombre]) => somme + nombre, 0)).toBe(total)
    const images = decouper(donnees, paquet.tailles)
    expect(images).toHaveLength(total + 1)
    let debut = 0
    for (const taille of paquet.tailles) {
      expect(octets.toString('latin1', debut + 8, debut + 12)).toBe('WEBP')
      debut += taille
    }
    expect(() => decouper(donnees.slice(1), paquet.tailles)).toThrow()
  })
})

describe('dialogue traduit', () => {
  it('existe dans toutes les langues d’interface, sans texte vide ni trop long pour une bulle', () => {
    expect(Object.keys(TEXTES).sort()).toEqual(UI_LANGS.map((l) => l.code).sort())
    for (const [langue, textes] of Object.entries(TEXTES)) {
      for (const [cle, texte] of Object.entries(textes)) {
        expect(texte.trim(), `${langue}.${cle}`).not.toBe('')
        expect(texte.length, `${langue}.${cle}`).toBeLessThanOrEqual(cle === 'commencer' ? 20 : 120)
        expect(texte, `${langue}.${cle}`).not.toMatch(/\w'\w|[şţŞŢ]/)
      }
    }
  })
})
