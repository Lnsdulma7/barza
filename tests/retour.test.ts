// Scène « Le retour » : déroulé, images et traductions.
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import paquet from '../src/assets/retour/retour.json'
import { decouper } from '../src/ui/film/pellicule'
import { FPS } from '../src/ui/film/temps'
import { bulleRetour, demiTour, depliage, deroulerRetour, etapeSuivante, hauteurRetour, imageFixeRetour, imageRetour, placement, type BullesRetour, type SegmentsRetour } from '../src/ui/retour/deroule'
import { retourPage as en } from '../src/i18n/en/arrivee'
import { retourPage as fr } from '../src/i18n/fr/arrivee'
import { retour as de } from '../src/i18n/de/retour'
import { retour as es } from '../src/i18n/es/retour'
import { retour as it_ } from '../src/i18n/it/retour'
import { retour as ro } from '../src/i18n/ro/retour'
import { retour as ru } from '../src/i18n/ru/retour'
import { retour as pl } from '../src/i18n/pl/retour'
import { UI_LANGS } from '../src/engine/langs'
import { BATTEMENT, composerRetour, type NoteRetour } from '../src/engine/retour-musique'
import type { ArriveeAudio } from '../src/ui/arrivee/audio'
import { MusiqueRetour } from '../src/ui/retour/musique'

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
    expect(images).toHaveLength(total + 2)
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
    const textes = { fr, en, ro, es, de, it: it_, ru, pl }
    expect(Object.keys(textes).sort()).toEqual(UI_LANGS.map((l) => l.code).sort())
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

describe('musique', () => {
  const notes = composerRetour(d, 5)
  const longue = composerRetour(deroulerRetour(segments, ['x'.repeat(70), fr.bulle2], 5), 5)

  it('suit les constantes du déroulé : un battement = une demi-boucle de « ravi »', () => {
    expect(BATTEMENT).toBeCloseTo(segments.ravi[1] / FPS / 2)
  })
  it('est rangée dans le temps et tient dans la scène', () => {
    expect(notes.map((n) => n.t)).toEqual(notes.map((n) => n.t).sort((a, b) => a - b))
    expect(notes[0].t).toBeGreaterThanOrEqual(0)
    expect(notes.at(-1)!.t).toBeLessThan(d.bouton + 0.5)
    for (const n of notes) {
      expect(n.v).toBeGreaterThan(0)
      expect(n.v).toBeLessThan(0.6)
      if (n.voix !== 'souffle') expect(n.m).toBeGreaterThanOrEqual(36)
    }
  })
  it('joue une note par mot, qui monte, à l’instant où l’étiquette se déplie', () => {
    const mots = notes.filter((n) => n.voix === 'tambal' && n.t >= d.liste && n.t < d.bouton - 0.4)
    expect(mots).toHaveLength(5)
    expect(mots.map((n) => n.m)).toEqual([...mots.map((n) => n.m!)].sort((a, b) => a - b))
    expect(mots[0].t).toBeCloseTo(d.liste + 0.45)
    expect(depliage(d, mots[0].t, 0)).toBeCloseTo(0)
  })
  it('suit la grille des battements d’ailes quand la première bulle dure plus longtemps', () => {
    const pose = longue.find((n) => n.voix === 'tambal' && n.m === 62)!.t
    const basses = longue.filter((n) => n.voix === 'tambal' && n.m! < 60 && n.t > pose + 1.4)
    expect(basses.length).toBeGreaterThan(0)
    for (const b of basses.slice(0, 2)) expect((b.t - pose) / BATTEMENT).toBeCloseTo(Math.round((b.t - pose) / BATTEMENT))
  })
  it('sans mot, la liste reste muette : ni note de mot ni clochette de fin de liste', () => {
    const sans = deroulerRetour(segments, bulles(fr), 0)
    expect(composerRetour(sans, 0).filter((n) => n.t >= sans.liste && n.t < sans.bouton)).toEqual([])
  })

  /** Un faux ArriveeAudio qui note la méthode et tous les arguments reçus. */
  function joueur(liste: readonly NoteRetour[] = notes) {
    const joues: string[] = []
    const enregistre = (nom: string) => (...args: unknown[]) => { joues.push(`${nom}(${args.join(',')})`) }
    const faux = Object.fromEntries(['tambal', 'flute', 'bell', 'whoosh'].map((nom) => [nom, enregistre(nom)])) as unknown as ArriveeAudio
    return { joues, musique: new MusiqueRetour(faux, liste) }
  }
  it('envoie à ArriveeAudio les bons arguments, dans l’ordre de ses méthodes', () => {
    const essai = (n: NoteRetour) => { const { joues, musique } = joueur([n]); musique.avance(99); return joues[0] }
    expect(essai({ t: 0, voix: 'tambal', m: 62, v: 0.4 })).toBe('tambal(62,0,0.4)')
    expect(essai({ t: 0, voix: 'flute', m: 74, v: 0.1, sec: 0.5 })).toBe('flute(74,0,0.5,0.1)')
    expect(essai({ t: 0, voix: 'cloche', m: 86, v: 0.1, sec: 1.8 })).toBe('bell(86,0,0.1,3.5,1.8)')
    expect(essai({ t: 0, voix: 'souffle', v: 0.1, sec: 0.55 })).toBe('whoosh(0,0.55,0.1,400,2600)')
  })
  it('joue chaque note une seule fois, quand l’horloge la dépasse', () => {
    const { joues, musique } = joueur()
    for (let t = 0; t <= d.bouton + 1; t += 1 / 24) musique.avance(t)
    expect(joues).toHaveLength(notes.length)
  })
  it('ne rejoue pas ce qu’un saut a passé, mais joue ce qui tombe sur l’étape visée', () => {
    for (const vers of [d.pivote, d.bulles[1], d.liste]) {
      const { joues, musique } = joueur()
      musique.avance(1)
      const avant = joues.length
      musique.saute(vers)
      const surEtape = notes.filter((n) => Math.abs(n.t - vers) < 1e-3).length
      expect(joues.length).toBe(avant + surEtape)
      musique.avance(vers + 0.2)
      expect(joues.length).toBe(avant + notes.filter((n) => n.t >= vers - 1e-3 && n.t <= vers + 0.2).length)
    }
  })
  it('animations réduites : partir de la première bulle joue l’accord de joie, pas le souffle du demi-tour', () => {
    const { joues, musique } = joueur()
    musique.saute(d.bulles[0])
    musique.avance(d.bulles[0] + 0.2)
    expect(joues.some((j) => j.startsWith('whoosh'))).toBe(false)
    expect(joues.some((j) => j.startsWith('tambal(62,'))).toBe(true)
  })
  it('une note qui échoue ne casse pas la suite', () => {
    const faux = { tambal: () => { throw new Error('refusée') }, flute: () => {}, bell: () => {}, whoosh: () => {} } as unknown as ArriveeAudio
    const musique = new MusiqueRetour(faux, notes)
    const silence = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => musique.avance(99)).not.toThrow()
    silence.mockRestore()
  })
})
