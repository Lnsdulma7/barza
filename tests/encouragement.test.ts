import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import paquet from '../src/assets/encourager/encourager.json'
import { LANGS } from '../src/engine/langs'
import { encouragement as de } from '../src/i18n/de/encouragement'
import { encouragement as en } from '../src/i18n/en/accueilScene'
import { encouragement as es } from '../src/i18n/es/encouragement'
import { encouragement as fr } from '../src/i18n/fr/accueilScene'
import { encouragement as italien } from '../src/i18n/it/encouragement'
import { encouragement as ro } from '../src/i18n/ro/encouragement'
import { encouragement as ru } from '../src/i18n/ru/encouragement'
import { derouler, imageA, imageFixe, positionA, type Segments } from '../src/ui/encourager/deroule'
import { decouper } from '../src/ui/film/pellicule'
import { FPS } from '../src/ui/film/temps'
import { ENCOURAGEMENT_MIN, encouragementAt, encouragementTag, shouldEncourage } from '../src/engine/encouragement'
import { MOTIFS, VIBRATIONS } from '../src/engine/sfx-motifs'

describe('encouragement aux trois quarts', () => {
  it('tombe après la réponse n° arrondi(¾ × total)', () => {
    expect(encouragementAt(8)).toBe(6)
    expect(encouragementAt(6)).toBe(5)
    expect(encouragementAt(10)).toBe(8)
    expect(encouragementAt(12)).toBe(9)
  })

  it('surgit une seule fois, jamais avant, jamais à la dernière question', () => {
    const total = 8
    const fired = Array.from({ length: total + 1 }, (_, a) => shouldEncourage(a, total, false))
    expect(fired.filter(Boolean).length).toBe(2) // a = 6 et 7 : le moteur demande, l'écran marque « déjà vu » dès la 1re
    expect(fired[5]).toBe(false)
    expect(fired[6]).toBe(true)
    expect(fired[8]).toBe(false)
    expect(shouldEncourage(6, total, true)).toBe(false)
    expect(shouldEncourage(7, total, true)).toBe(false)
  })

  it('saute les sessions très courtes', () => {
    for (let total = 0; total < ENCOURAGEMENT_MIN; total++) {
      for (let a = 0; a <= total; a++) expect(shouldEncourage(a, total, false)).toBe(false)
    }
    expect(shouldEncourage(5, ENCOURAGEMENT_MIN, false)).toBe(true)
  })

  it('en tout cas il reste toujours au moins une question à faire', () => {
    for (let total = ENCOURAGEMENT_MIN; total <= 40; total++) expect(encouragementAt(total)).toBeLessThan(total)
  })

  it('étiquette au singulier et au pluriel', () => {
    expect(encouragementTag(1)).toBe('Plus qu’une question')
    expect(encouragementTag(2)).toBe('Plus que 2 questions')
    expect(encouragementTag()).toBe('Presque au bout')
  })

  it('son propre : claquements de bec puis notes, distinct des autres sons', () => {
    const m = MOTIFS.encouragement
    expect(m.rafales?.length).toBe(2)
    expect(MOTIFS.fin.rafales).toBeUndefined()
    expect(VIBRATIONS.encouragement).not.toEqual(VIBRATIONS.fin)
  })
})

describe('scène : roulé-boulé, bulle, départ en courant', () => {
  const segments = paquet.segments as unknown as Segments
  const textes = { ro, en, fr, es, de, it: italien, ru }
  const d = derouler(segments, fr.bulle)
  const DEMI_ECRAN = 3.3

  it('entre par la gauche, s’arrête au milieu, repart par la droite', () => {
    expect(positionA(d, 0, DEMI_ECRAN)).toBeLessThan(-DEMI_ECRAN - 2)
    expect(positionA(d, d.bulle, DEMI_ECRAN)).toBeCloseTo(0)
    expect(positionA(d, d.bond, DEMI_ECRAN)).toBeCloseTo(0)
    expect(positionA(d, d.sorti, DEMI_ECRAN)).toBeGreaterThan(DEMI_ECRAN + 2)
  })

  it('ne saute jamais : pas plus d’une unité par image, sauf à l’entrée et à la sortie', () => {
    for (let t = d.pose; t < d.depart; t += 1 / FPS) {
      expect(Math.abs(positionA(d, t + 1 / FPS, DEMI_ECRAN) - positionA(d, t, DEMI_ECRAN))).toBeLessThan(1)
    }
  })

  it('commence chaque mouvement par sa première image', () => {
    const debuts = [['voila', d.pose], ['allez', d.bulle], ['bondit', d.bond], ['surplace', d.course], ['file', d.depart]] as const
    for (const [mouvement, instant] of debuts) expect(imageA(segments, d, instant), mouvement).toBe(segments[mouvement][0])
  })

  it('demande toujours une image qui existe, et joue chaque mouvement en entier', () => {
    const vues = new Set<number>()
    for (let i = 0; i < (d.sorti + 1) * FPS; i++) {
      const image = imageA(segments, d, i / FPS)
      expect(Number.isInteger(image) && image >= 0 && image < paquet.tailles.length, `image ${image}`).toBe(true)
      vues.add(image)
    }
    expect(vues.size).toBe(paquet.tailles.length)
    expect(imageFixe(segments)).toBeLessThan(paquet.tailles.length)
  })

  it('reste courte : la bulle s’ouvre avant 2 s, il est reparti avant 6 s dans toutes les langues', () => {
    expect(Object.keys(textes).sort()).toEqual([...LANGS].sort())
    for (const [langue, { bulle }] of Object.entries(textes)) {
      const x = derouler(segments, bulle)
      expect(x.bulle, langue).toBeLessThan(2)
      expect(x.bond - x.bulle, langue).toBeGreaterThanOrEqual(1.7)
      expect(x.sorti, langue).toBeLessThan(6)
    }
  })

  it('la bulle n’accuse pas et ne parle pas du temps', () => {
    for (const [langue, { bulle, continuer }] of Object.entries(textes)) {
      expect(bulle.trim().length, langue).toBeGreaterThan(0)
      expect(bulle + continuer, langue).not.toMatch(/\w'\w|[şţŞŢ]|erreur|faute|raté|minute|temps|vite/i)
    }
  })

  it('le fichier contient toutes les images annoncées, et reste léger (gardé hors connexion)', () => {
    const octets = readFileSync('src/assets/encourager/encourager.bin')
    const donnees = octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength) as ArrayBuffer
    expect(decouper(donnees, paquet.tailles)).toHaveLength(Object.values(segments).reduce((somme, [, nombre]) => somme + nombre, 0))
    expect(octets.byteLength).toBeLessThan(1.8 * 1024 * 1024)
  })
})
