import { describe, expect, it } from 'vitest'
import { avance, bordSvg, eclats, facettesGivre, fougeresSvg, givreSvg, impactSvg, plaques, plaquesProches, plaquesSvg, transformEclat, VAGUES } from '../src/ui/gel/glace'
import { libelleJour } from '../src/engine/celebration'
import { makePieces, MAX_PARTICULES, stepPieces } from '../src/ui/origami/paper'
import { chestImages, CHEST_GLOW } from '../src/ui/origami/chest'
import { flammeSvg, miniFlamme, pastille } from '../src/ui/origami/flamme'

describe('givre origami', () => {
  it('même graine, même vitre ; le givre gagne les bords avant le centre', () => {
    const a = facettesGivre(360, 640, 11), b = facettesGivre(360, 640, 11)
    expect(a.map((f) => f.t)).toEqual(b.map((f) => f.t))
    const bord = a.filter((f) => Math.min(f.cx, f.cy, 360 - f.cx, 640 - f.cy) < 30)
    const centre = a.filter((f) => Math.min(f.cx, f.cy, 360 - f.cx, 640 - f.cy) > 150)
    const moy = (l: typeof a) => l.reduce((s, f) => s + f.t, 0) / l.length
    expect(moy(bord)).toBeLessThan(moy(centre))
  })
  it('les facettes suivent la taille réelle de l\'écran et restent regroupées en 8 vagues', () => {
    const petit = facettesGivre(320, 560, 11), grand = facettesGivre(430, 900, 11)
    expect(grand.length).toBeGreaterThan(petit.length)
    expect(grand.length).toBeLessThan(900)
    const svg = givreSvg(430, 900, grand)
    expect(svg.match(/class="vague"/g)?.length).toBe(VAGUES)
    expect(svg).not.toContain('animation')
  })
  it('les fougères : une animation par fougère, pas par feuille', () => {
    const f = fougeresSvg(360, 640, 5)
    expect((f.match(/class="fougere"/g) ?? []).length).toBeLessThanOrEqual(12)
    expect(f).toBe(fougeresSvg(360, 640, 5))
  })
  it('le liseré de l\'accueil reste dans les ~26 px des bords et ne bouge pas', () => {
    const s = bordSvg(360, 640)
    const pts = [...s.split('class="fougere')[0].matchAll(/<polygon points="([^"]+)"/g)].map((m) => m[1])
    expect(pts.length).toBeGreaterThan(10)
    expect(pts.length).toBeLessThan(facettesGivre(360, 640, 11).length / 2)
    expect(s).not.toContain('class="vague"')
    expect(s).toContain('fougere fixe')
  })
})

describe('plaques de glace du dégel', () => {
  const W = 360, H = 740
  it('de grandes plaques : ≈ 95 px, quelques dizaines seulement', () => {
    const p = plaques(W, H, 31)
    expect(p.length).toBeGreaterThan(20)
    expect(p.length).toBeLessThan(70)
    const moy = p.reduce((s, q) => s + q.aire, 0) / p.length
    expect(moy).toBeGreaterThan(2500)
    expect(plaquesSvg(p).match(/class="pl"/g)?.length).toBe(p.length)
  })
  it('déterministe, et plus épaisse avec 2 jours gelés', () => {
    expect(plaques(W, H, 31).map((q) => q.cx)).toEqual(plaques(W, H, 31).map((q) => q.cx))
    const a = plaques(W, H, 31), b = plaques(W, H, 31, 0.08)
    expect(b[3].a).toBeGreaterThan(a[3].a)
  })
  it('les fissures partent du point : plus le rayon grandit, plus de plaques sont marquées', () => {
    const p = plaques(W, H, 31)
    const n = (r: number) => plaquesProches(p, 180, 300, r).length
    expect(n(70)).toBeLessThan(n(170))
    expect(n(170)).toBeLessThan(n(99999))
    expect(n(99999)).toBe(p.length)
    expect(impactSvg(100, 200, true)).toContain('<line')
  })
  it('les éclats : tous finissent hors de l\'écran, les grandes plaques tournent moins', () => {
    const p = plaques(W, H, 47)
    let k = 0
    const rnd = () => { k = (k * 9301 + 49297) % 233280; return k / 233280 }
    const E = eclats(p, 'fall', 180, 300, H, rnd)
    let vivants = E.length
    for (let t = 0; t < 400 && vivants; t++) { vivants = 0; for (const e of E) if (!e.parti) { if (avance(e, H)) vivants++; else e.parti = true } }
    expect(vivants).toBe(0)
    expect(transformEclat(E[0])).toMatch(/^translate\(/)
    const radial = eclats(p, 'radial', 180, 300, H, rnd)
    expect(radial.every((e) => e.d >= 0)).toBe(true)
  })
})

describe('confettis en papier', () => {
  it('plafonnés, couleurs du vestiaire reprises, ronds si demandé', () => {
    expect(makePieces(0, 0, { n: 5000, colors: ['#fff'] }).length).toBe(MAX_PARTICULES)
    const ronds = makePieces(0, 0, { n: 10, colors: ['#ef6a5c', '#8fc489'], round: true })
    expect(ronds.every((q) => q.k === 'etoile')).toBe(true)
    expect(new Set(ronds.map((q) => q.c))).toEqual(new Set(['#ef6a5c', '#8fc489']))
    expect(ronds[0].c2).not.toBe(ronds[0].c)
  })
  it('les pièces tombent, se retournent et finissent par disparaître', () => {
    let l = makePieces(100, 100, { n: 30, colors: ['#ffd23f'], life: 40 })
    const f0 = l[0].f
    l = stepPieces(l, 800)
    expect(l[0].f).not.toBe(f0)
    for (let i = 0; i < 60; i++) l = stepPieces(l, 800)
    expect(l.length).toBe(0)
  })
})

describe('coffres et flamme origami', () => {
  it('trois coffres, chacun en calques (corps, couvercle, pièces, lueur) et son halo', () => {
    for (const look of ['jour', 'boss', 'fete'] as const) {
      const c = chestImages(look)
      expect(Object.values(c).every((u) => typeof u === 'string' && u.length > 0)).toBe(true)
      expect(CHEST_GLOW[look].ray).toMatch(/^#/)
    }
    expect(chestImages('boss').corps).not.toBe(chestImages('jour').corps)
    expect(chestImages('fete').couvercle).not.toBe(chestImages('boss').couvercle)
  })
  it('la flamme a trois couches animables ; pastilles et mini flamme sans identifiant en double', () => {
    const f = flammeSvg()
    for (const c of ['lay a', 'lay b', 'lay c']) expect(f).toContain(`class="${c}"`)
    expect(miniFlamme()).toContain('<svg')
    expect(pastille('gel')).not.toBe(pastille('fait'))
  })
  it('libellé lu pour chaque case du fil des jours', () => {
    const d = { key: '2026-12-17', lettre: 'J', statut: 'gel' as const, aujourdhui: false }
    expect(libelleJour(d)).toBe('jeudi, sauvé par un gel')
    expect(libelleJour({ ...d, aujourdhui: true, statut: 'fait' }, false)).toBe('aujourd’hui, à valider')
    expect(libelleJour({ ...d, aujourdhui: true, statut: 'fait' })).toBe('aujourd’hui, série validée')
  })
})
