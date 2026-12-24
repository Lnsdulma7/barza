// « La promesse » et « Vulpita accueille » : un picto différent par promesse, un déroulé qui suit le texte, et des images
// livrées qui correspondent aux déroulés.
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import paquetPromesse from '../src/assets/onboarding/promesse.json'
import paquetVulpita from '../src/assets/onboarding/vulpita.json'
import { bandeDe, capacites, CAPACITES, RAISON_CHOIX } from '../src/engine/parcours'
import { vulpita as de } from '../src/i18n/de/vulpita'
import { vulpita as en } from '../src/i18n/en/vulpita'
import { vulpita as es } from '../src/i18n/es/vulpita'
import { vulpita as fr } from '../src/i18n/fr/vulpita'
import { vulpita as italien } from '../src/i18n/it/vulpita'
import { vulpita as ro } from '../src/i18n/ro/vulpita'
import { vulpita as ru } from '../src/i18n/ru/vulpita'
import { decouper } from '../src/ui/film/pellicule'
import { FONDS, PICTOS, urlPicto } from '../src/ui/onboarding/etapes/pictos-promesse'
import { deroulerPromesse, imagesPromesse, SEGMENTS as PROMESSE, sonsPromesse } from '../src/ui/onboarding/scenes/promesse'
import { deroulerVulpita, imagesVulpita, SEGMENTS as VULPITA, sonsVulpita } from '../src/ui/onboarding/scenes/vulpita'

const BANDES = ['debut', 'a2', 'b1'] as const
const LANGUES = { fr, en, ro, es, de, it: italien, ru }

describe('pictos de la promesse', () => {
  it('existent tous, avec un fond', () => {
    for (const c of CAPACITES) {
      expect(FONDS[c], c).toMatch(/^#[0-9a-f]{6}$/)
      for (const b of BANDES) expect(urlPicto(PICTOS[c][b]), `${c} ${b}`).toBeTruthy()
    }
  })

  it('sont tous différents sur un même écran, sans étoile', () => {
    for (const a of RAISON_CHOIX) for (const b of RAISON_CHOIX) for (const ressenti of [1, 3, 5] as const) {
      const pictos = capacites([a, b]).map((c) => PICTOS[c][bandeDe(ressenti)])
      expect(new Set(pictos).size, `${a} + ${b} (${ressenti}) : ${pictos}`).toBe(3)
      expect(pictos.join()).not.toContain('etoile')
    }
  })
})

describe('déroulé de la promesse', () => {
  const textes = ['Dans un mois, tu pourras…', 'Raconter ta journée', 'Te débrouiller au marché et au restaurant', 'Suivre une conversation']
  const d = deroulerPromesse(textes)

  it('ouvre les bulles une à une, la demande en dernier, quand les yeux se rouvrent', () => {
    expect(d.bulles).toHaveLength(5)
    expect([...d.bulles].sort((a, b) => a - b)).toEqual(d.bulles)
    expect(d.bulles[4]).toBeGreaterThan(d.yeux)
    expect(d.paroles).toHaveLength(5)
  })

  it('laisse plus de temps à un texte plus long', () => {
    expect(d.bulles[3] - d.bulles[2]).toBeGreaterThan(d.bulles[2] - d.bulles[1])
  })

  it('a toujours une image, et finit sur la boucle de la demande', () => {
    const image = imagesPromesse(d)
    for (let t = 0; t < d.supplie + 5; t += 1 / 24) expect(paquetPromesse.tailles[image(t)], `à ${t}`).toBeGreaterThan(0)
    const [debut, nombre] = PROMESSE.supplie
    expect(image(d.supplie + 3)).toBeGreaterThanOrEqual(debut)
    expect(image(d.supplie + 3)).toBeLessThan(debut + nombre)
  })

  it('joue un son par bulle, dans l’ordre', () => {
    const instants = sonsPromesse(d).map((s) => s.at)
    for (const bulle of d.bulles) expect(instants).toContain(bulle)
    expect([...instants].sort((a, b) => a - b)).toEqual(instants)
  })
})

describe('Vulpita accueille', () => {
  it.each(Object.entries(LANGUES))('se déroule en entier (%s)', (_, textes) => {
    const d = deroulerVulpita(textes.bulle1, textes.bulle2)
    const ordre = [d.salut, d.bulle1, d.coucou, d.idee, d.bulle2, d.parle, d.clin, d.attend]
    expect([...ordre].sort((a, b) => a - b)).toEqual(ordre)
    const image = imagesVulpita(d)
    for (let t = 0; t < d.attend + 4; t += 1 / 24) expect(paquetVulpita.tailles[image(t)], `à ${t}`).toBeGreaterThan(0)
    expect(image(d.attend + 4)).toBeGreaterThanOrEqual(VULPITA.attend[0])
    expect(sonsVulpita(d).map((s) => s.at)).toEqual([d.bulle1, d.bulle2, d.clin + 0.1])
  })

  it('s’appelle Vulpita partout, sans ț', () => {
    for (const [langue, textes] of Object.entries(LANGUES)) expect(textes.bulle1, langue).toMatch(/Vulpita|Вульпита/)
    const restes = execSync('grep -rlE "Vulpi(ț|ţ)a" src content || true', { encoding: 'utf8' })
    expect(restes).toBe('')
  })
})

describe('images livrées', () => {
  it.each([['promesse', paquetPromesse], ['vulpita', paquetVulpita]] as const)('%s : le paquet se découpe en autant d’images WebP', (nom, paquet) => {
    const octets = readFileSync(`src/assets/onboarding/${nom}.bin`)
    expect(octets.byteLength).toBe(paquet.tailles.reduce((a, b) => a + b, 0))
    const segments = Object.values(paquet.segments) as [number, number][]
    expect(paquet.tailles).toHaveLength(segments.reduce((n, [, nombre]) => n + nombre, 0))
    expect(decouper(octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength) as ArrayBuffer, paquet.tailles)).toHaveLength(paquet.tailles.length)
  })
})
