// Sons de la scène d'intro : partition calée sur les bulles, et lecture au passage de l'horloge.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import paquet from '../src/assets/intro/barza.json'
import type { Motif } from '../src/engine/sfx-motifs'
import { intro as fr } from '../src/i18n/fr/intro'
import { intro as ru } from '../src/i18n/ru/intro'
import { derouler, type Segments } from '../src/ui/intro/deroule'
import { Orchestre } from '../src/ui/intro/orchestre'
import { composer } from '../src/ui/intro/sons'

const son = vi.hoisted(() => ({ permis: true, attente: undefined as Promise<void> | undefined, panne: false, joues: [] as { motif: unknown; coupe: boolean }[] }))
vi.mock('../src/ui/sfx', () => ({
  unlockAudio: async () => {
    await son.attente
    return son.permis
  },
  motifCoupable: async (motif: unknown) => {
    if (son.panne) throw new Error('réglages illisibles')
    const joue = { motif, coupe: false }
    son.joues.push(joue)
    return () => { joue.coupe = true }
  },
}))

const segments = paquet.segments as unknown as Segments
const pour = (x: Record<keyof typeof fr, string>) => derouler(segments, [x.bulle1, x.bulle2, x.bulle3, x.bulle4])
const d = pour(fr)
const partition = composer(d)
const melodies = partition.filter((r) => r.voix === 'melodie').map((r) => r.motif)
const attendre = () => new Promise((r) => setTimeout(r))
const joues = () => son.joues.map((j) => j.motif)
const actifs = () => son.joues.filter((j) => !j.coupe && melodies.includes(j.motif as Motif)).map((j) => j.motif)

describe('partition', () => {
  it('donne un bruitage à chaque plan et une phrase de mélodie à chaque bulle', () => {
    const bruitages = partition.filter((r) => r.voix === 'bruitage')
    const plans = [d.chute, d.choc, d.douleur, d.surprise, ...d.bulles]
    plans.forEach((debut, i) => {
      const fin = plans[i + 1] ?? Infinity
      expect(bruitages.filter((r) => r.at >= debut && r.at < fin)).toHaveLength(1)
    })
    expect(partition.filter((r) => r.voix === 'melodie').map((r) => r.at)).toEqual([...d.bulles])
  })

  it('finit chaque phrase avant la bulle suivante, dans toutes les longueurs de texte', () => {
    for (const deroule of [d, pour(ru)]) {
      const phrases = composer(deroule).filter((r) => r.voix === 'melodie')
      phrases.slice(0, 3).forEach((r, i) => {
        const derniere = Math.max(...[...r.motif.notes, ...(r.motif.tambal ?? [])].map((n) => n[1]))
        expect(r.at + derniere).toBeLessThan(deroule.bulles[i + 1])
      })
    }
  })

  it('reste discrète et se pose sur la tonique', () => {
    for (const { motif } of partition) for (const [, , vel] of motif.notes) expect(vel).toBeLessThan(0.5)
    const fin = melodies[3].notes
    const dernier = Math.max(...fin.map((n) => n[1]))
    expect(fin.filter((n) => n[1] === dernier).map((n) => n[0] % 12)).toContain(2) // ré
  })
})

describe('orchestre', () => {
  beforeEach(() => {
    son.permis = true
    son.attente = undefined
    son.panne = false
    son.joues = []
  })

  it('joue chaque son une seule fois, au passage de l’horloge', async () => {
    const o = new Orchestre(partition)
    o.avancer(d.chute - 0.01)
    await attendre()
    expect(son.joues).toHaveLength(0)
    for (let t = 0; t < d.bouton; t += 0.05) {
      o.avancer(t)
      await attendre()
    }
    expect(joues()).toEqual(partition.map((r) => r.motif))
    expect(actifs()).toEqual([melodies[3]])
  })

  it('au toucher, oublie les sons sautés et ne garde que la mélodie de la bulle ouverte', async () => {
    const o = new Orchestre(partition)
    o.avancer(d.choc)
    await attendre()
    son.joues = []
    o.avancer(d.bulles[0], true)
    await attendre()
    expect(joues()).toEqual(partition.filter((r) => r.at === d.bulles[0]).map((r) => r.motif))
    o.avancer(d.bulles[1], true)
    o.avancer(d.bulles[2], true)
    await attendre()
    expect(actifs()).toEqual([melodies[2]])
  })

  it('reste muet tant que le son n’est pas permis, sans rattraper ensuite', async () => {
    const o = new Orchestre(partition)
    son.permis = false
    o.avancer(d.bulles[0])
    await attendre()
    son.permis = true
    o.avancer(d.bulles[1], true)
    await attendre()
    expect(actifs()).toEqual([melodies[1]])
    expect(son.joues).toHaveLength(2)
  })

  it('abandonne un son qui attendait la permission quand le toucher arrive', async () => {
    const o = new Orchestre(partition)
    let permettre = () => {}
    son.attente = new Promise((r) => { permettre = r })
    o.avancer(d.choc)
    o.avancer(d.bulles[0], true)
    permettre()
    await attendre()
    expect(joues()).toEqual(partition.filter((r) => r.at === d.bulles[0]).map((r) => r.motif))
  })

  it('coupe les rebonds encore programmés quand on touche juste après le choc', async () => {
    const o = new Orchestre(partition)
    o.avancer(d.choc)
    await attendre()
    const avant = [...son.joues]
    o.avancer(d.bulles[0], true)
    expect(avant.every((j) => j.coupe)).toBe(true)
  })

  it('reste silencieux si le son ou les réglages sont en panne', async () => {
    const o = new Orchestre(partition)
    son.panne = true
    o.avancer(d.bulles[0])
    await attendre()
    expect(son.joues).toHaveLength(0)
  })

  it('fait tout taire à la fermeture, même un son en préparation', async () => {
    const o = new Orchestre(partition)
    o.avancer(d.bulles[0])
    await attendre()
    o.avancer(d.bulles[1])
    o.fermer()
    await attendre()
    expect(son.joues.every((j) => j.coupe)).toBe(true)
  })
})
