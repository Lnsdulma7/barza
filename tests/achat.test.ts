import { describe, expect, it } from 'vitest'
import { CATALOGUE, priceOf } from '../src/engine/boutique'
import { annonceAchat, isFestive, REVEAL_AT, SEUIL_FETE, TIMELINE } from '../src/engine/achat'
import { horaNoce } from '../src/engine/achat-music'

const o = (id: string, prix: number) => ({ id, prix })

describe('isFestive', () => {
  it('seuil 600 au prix catalogue', () => {
    expect(SEUIL_FETE).toBe(600)
    expect(isFestive(o('acc:chapeau', 350))).toBe(false)
    expect(isFestive(o('tenue:lilia', 600))).toBe(true)
    expect(isFestive(o('theme:cricova', 1600))).toBe(true)
  })
  it('un objet soldé garde sa fête (prix catalogue)', () => {
    const son = CATALOGUE.find((x) => x.id === 'timbre:tambal')!
    expect(priceOf(son, son)).toBeLessThan(600)
    expect(isFestive(son)).toBe(true)
  })
  it('le gel ne fait jamais la fête', () => {
    expect(isFestive(o('gel', 300))).toBe(false)
    expect(isFestive(o('gel', 900), 'gel')).toBe(false)
  })
  it('un souhait fait la fête même sous le seuil', () => {
    expect(isFestive(o('cadre:dore', 300), 'cadre:dore')).toBe(true)
    expect(isFestive(o('cadre:dore', 300), 'autre')).toBe(false)
  })
  it('le catalogue : 8 objets font la fête (sans souhait)', () => {
    expect(CATALOGUE.filter((x) => isFestive(x)).length).toBe(8)
  })
})

describe('animation', () => {
  it('révélation autour de 1,5 s', () => {
    expect(REVEAL_AT).toBe(TIMELINE.monte + TIMELINE.tampon + TIMELINE.reste + TIMELINE.sortie + TIMELINE.plie)
    expect(REVEAL_AT).toBeGreaterThan(1000)
    expect(REVEAL_AT).toBeLessThan(1800)
  })
  it('annonce lisible', () => {
    expect(annonceAchat('Chapeau de paille', 1800)).toBe('Chapeau de paille acheté. Solde : 1\u202f800 lei.')
  })
})

describe('Hora de noce', () => {
  const { events, ms } = horaNoce()
  it('dure environ 6,6 s (celle entendue sur la planche)', () => {
    expect(ms).toBeGreaterThan(6000)
    expect(ms).toBeLessThan(7200)
  })
  it('notes valides et dans le temps', () => {
    for (const e of events) {
      expect(e.t).toBeGreaterThanOrEqual(0)
      expect(e.t * 1000).toBeLessThanOrEqual(ms)
      if ('m' in e) expect(e.m).toBeGreaterThan(30)
      expect(e.v).toBeGreaterThan(0)
    }
    expect(events.filter((e) => e.k === 'tambal').length).toBeGreaterThan(25)
  })
})
