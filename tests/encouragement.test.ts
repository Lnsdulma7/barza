import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import paquetDrapeau from '../src/assets/encourager/encourager-drapeau.json'
import paquetElastique from '../src/assets/encourager/encourager-elastique.json'
import paquet from '../src/assets/encourager/encourager.json'
import { UI_LANGS } from '../src/engine/langs'
import { encouragement as de } from '../src/i18n/de/encouragement'
import { encouragement as en } from '../src/i18n/en/accueilScene'
import { encouragement as es } from '../src/i18n/es/encouragement'
import { encouragement as fr } from '../src/i18n/fr/accueilScene'
import { encouragement as italien } from '../src/i18n/it/encouragement'
import { encouragement as ro } from '../src/i18n/ro/encouragement'
import { encouragement as ru } from '../src/i18n/ru/encouragement'
import { encouragement as pl } from '../src/i18n/pl/encouragement'
import { derouler, imageA, positionA, type Segments } from '../src/ui/encourager/deroule'
import { drapeauScene } from '../src/ui/encourager/drapeau'
import { elastiqueScene } from '../src/ui/encourager/elastique'
import { roulade } from '../src/ui/encourager/roulade'
import { decouper } from '../src/ui/film/pellicule'
import { FPS } from '../src/ui/film/temps'
import { ENCOURAGEMENT_MIN, encouragementAt, encouragementTag, SCENES_ENCOURAGEMENT, shouldEncourage, tirerScene } from '../src/engine/encouragement'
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
  const textes = { ro, en, fr, es, de, it: italien, ru, pl }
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
  })

  it('reste courte : la bulle s’ouvre avant 2 s, il est reparti avant 6 s dans toutes les langues', () => {
    expect(Object.keys(textes).sort()).toEqual(UI_LANGS.map((l) => l.code).sort())
    for (const [langue, { bulle }] of Object.entries(textes)) {
      const x = derouler(segments, bulle)
      expect(x.bulle, langue).toBeLessThan(2)
      expect(x.bond - x.bulle, langue).toBeGreaterThanOrEqual(1.7)
      expect(x.sorti, langue).toBeLessThan(6)
    }
  })

  it('la bulle n’accuse pas et ne parle pas du temps', () => {
    for (const [langue, { bulle, bulleElastique, bulleDrapeau, continuer }] of Object.entries(textes)) {
      for (const texte of [bulle, bulleElastique, bulleDrapeau]) expect(texte.trim().length, langue).toBeGreaterThan(0)
      expect(bulle + bulleElastique + bulleDrapeau + continuer, langue).not.toMatch(/\w'\w|[şţŞŢ]|erreur|faute|raté|minute|temps|vite/i)
    }
  })

  it('le fichier contient toutes les images annoncées, et reste léger (gardé hors connexion)', () => {
    const octets = readFileSync('src/assets/encourager/encourager.bin')
    const donnees = octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength) as ArrayBuffer
    expect(decouper(donnees, paquet.tailles)).toHaveLength(Object.values(segments).reduce((somme, [, nombre]) => somme + nombre, 0))
    expect(octets.byteLength).toBeLessThan(1.8 * 1024 * 1024)
  })
})

describe('trois scènes en boucle, dans un ordre aléatoire', () => {
  /** Hasard reproductible. */
  const des = (graine: number) => () => (graine = (graine * 16807) % 2147483647) / 2147483647
  const tirer = (nombre: number, alea: () => number) => {
    let suite: unknown = null
    return Array.from({ length: nombre }, () => {
      const tirage = tirerScene(suite, alea)
      suite = JSON.parse(JSON.stringify(tirage.suite))
      return tirage.scene
    })
  }

  it('les trois passent à chaque tour, jamais deux fois la même de suite', () => {
    const scenes = tirer(300, des(7))
    for (let i = 0; i < scenes.length; i += 3) expect(new Set(scenes.slice(i, i + 3)).size).toBe(3)
    for (let i = 1; i < scenes.length; i++) expect(scenes[i]).not.toBe(scenes[i - 1])
  })

  it('l’ordre change d’un tour à l’autre et chaque scène peut ouvrir la boucle', () => {
    const scenes = tirer(300, des(11))
    const tours = new Set(Array.from({ length: 100 }, (_, i) => scenes.slice(i * 3, i * 3 + 3).join()))
    expect(tours.size).toBe(6)
    expect(new Set(Array.from({ length: 40 }, (_, i) => tirer(1, des(i * 7919 + 1))[0])).size).toBe(3)
  })

  it('un état illisible ou périmé ne bloque rien', () => {
    for (const abime of [null, 3, 'x', [], { reste: 'roulade' }, { reste: ['disparue'], derniere: 4 }]) {
      expect(SCENES_ENCOURAGEMENT).toContain(tirerScene(abime, des(3)).scene)
    }
  })
})

describe('les scènes, de la première à la dernière image', () => {
  const DEMI_ECRAN = 3.3
  const scenes = { roulade: roulade(fr.bulle), elastique: elastiqueScene(fr.bulleElastique), drapeau: drapeauScene(fr.bulleDrapeau) }
  const paquets = { roulade: paquet, elastique: paquetElastique, drapeau: paquetDrapeau }

  it.each(SCENES_ENCOURAGEMENT)('%s : images existantes, toutes utiles, dessins sans trou', (nom) => {
    const scene = scenes[nom]
    const { tailles } = paquets[nom]
    const vues = new Set<number>()
    for (let i = 0; i <= Math.ceil(scene.repos * FPS); i++) {
      const t = i / FPS
      for (const calque of scene.calques) {
        const image = calque.image(t)
        expect(tailles[image], `image ${image} à ${t} s`).toBeGreaterThan(0)
        vues.add(image)
        expect(Object.values(calque.pose(t, DEMI_ECRAN)).every(Number.isFinite)).toBe(true)
      }
      expect(scene.dessous(t, DEMI_ECRAN) + (scene.dessus?.(t, DEMI_ECRAN) ?? '')).not.toMatch(/NaN|undefined|Infinity/)
    }
    expect(vues.size).toBe(tailles.length)
  })

  it.each(SCENES_ENCOURAGEMENT)('%s : la bulle s’ouvre vite et laisse le temps de lire ; les sons sont dans l’ordre', (nom) => {
    const { bulle, sons, repos } = scenes[nom]
    expect(bulle.ouvre).toBeLessThan(2.5)
    expect((bulle.ferme ?? repos) - bulle.ouvre).toBeGreaterThanOrEqual(1.7)
    const instants = sons.map((s) => s.a)
    expect(instants).toEqual([...instants].sort((a, b) => a - b))
    expect(repos).toBeLessThan(15)
  })

  it('drapeau et élastique : aucun saut d’une image à l’autre pendant que Barza est en scène', () => {
    const ecart = (nom: 'elastique' | 'drapeau', de: number, a: number) => {
      const poses = scenes[nom].calques.map((c) => (t: number) => c.pose(t, DEMI_ECRAN))
      let plusGrand = 0
      for (let t = de; t < a; t += 1 / FPS) {
        for (const pose of poses) {
          const [avant, apres] = [pose(t), pose(t + 1 / FPS)]
          plusGrand = Math.max(plusGrand, Math.hypot(apres.x - avant.x, (apres.y ?? 0) - (avant.y ?? 0)))
        }
      }
      return plusGrand
    }
    expect(ecart('drapeau', 0, 4)).toBeLessThan(1)
    // La chute elle-même est rapide ; ensuite, seulement le ressort.
    expect(ecart('elastique', 0.45, scenes.elastique.bulle.ferme!)).toBeLessThan(1.3)
  })

  it('animations réduites : une pose où la bulle est ouverte et Barza en scène', () => {
    const attendues = { roulade: ['scande'], elastique: ['signe'], drapeau: ['flotte', 'montre'] }
    for (const nom of SCENES_ENCOURAGEMENT) {
      const { fixe, bulle, calques } = scenes[nom]
      expect(fixe, nom).toBeGreaterThan(bulle.ouvre)
      expect(fixe, nom).toBeLessThan(bulle.ferme ?? Infinity)
      const mouvements = calques.map((c) => {
        const image = c.image(fixe)
        return Object.entries(paquets[nom].segments).find(([, [debut, nombre]]) => image >= debut && image < debut + nombre)?.[0]
      })
      expect(mouvements).toEqual(attendues[nom])
    }
  })

  it.each(['elastique', 'drapeau'] as const)('%s : fichier complet et léger (gardé hors connexion)', (nom) => {
    const octets = readFileSync(`src/assets/encourager/encourager-${nom}.bin`)
    const donnees = octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength) as ArrayBuffer
    const { tailles, ancres } = paquets[nom]
    expect(decouper(donnees, tailles)).toHaveLength(tailles.length)
    // Un point d'attache par image de Barza (le drapeau seul n'en a pas).
    expect(ancres).toHaveLength(tailles.length - (nom === 'drapeau' ? paquetDrapeau.segments.flotte[1] : 0))
    expect(octets.byteLength).toBeLessThan(2 * 1024 * 1024)
  })
})
