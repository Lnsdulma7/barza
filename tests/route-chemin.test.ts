import { describe, expect, it } from 'vitest'
import quete from '../content/quete/quete.json'
import voyage from '../content/voyage/voyage.json'
import { buildPath, xpMissing, type PathInput } from '../src/engine/route-chemin'
import type { QueteFile } from '../src/engine/quete'
import type { VoyageFile } from '../src/engine/journey'

const V = voyage as VoyageFile
const Q = quete as QueteFile
const ROUTES: Record<string, string> = { spiridus: 'apprendre/conjugaisons/boss', ursul: 'apprendre/grammaire/boss/ursul', capra: 'apprendre/conjugaisons/boss-temps/capra', zmeu: 'apprendre/grammaire/boss/zmeu', lupul: 'apprendre/conjugaisons/boss-temps/lupul' }
const input = (xp: number, ach: string[] = [], chests: string[] = []): PathInput => ({
  stages: V.stages, quete: Q, xp, achievements: new Set(ach), chests: new Set(chests), bossRoute: (id) => ROUTES[id],
})
const node = (m: ReturnType<typeof buildPath>, key: string) => m.cities.flatMap((c) => c.nodes).find((n) => n.key === key)!

describe('Ta route en chemin', () => {
  it('tous les textes des nœuds sont de vraies chaînes (contenu au format 2)', () => {
    const nodes = buildPath(input(100000)).cities.flatMap((c) => c.nodes)
    for (const n of nodes) {
      expect(typeof n.title, n.key).toBe('string')
      expect(typeof n.sub, n.key).toBe('string')
      expect(`${n.title} ${n.sub}`, n.key).not.toMatch(/\[object Object\]|undefined/)
    }
  })

  it('8 villes de haut en bas, 5 étapes à Chișinău, 6 ailleurs, retrouvailles en plus à Ungheni', () => {
    const m = buildPath(input(0))
    expect(m.cities.map((c) => c.stage.id)).toEqual(V.stages.map((s) => s.id))
    expect(m.cities[0].nodes.map((n) => n.kind)).toEqual(['arrivee', 'culture', 'bossA', 'bossB', 'super'])
    expect(m.cities[1].nodes.map((n) => n.kind)).toEqual(['arrivee', 'coffre', 'culture', 'bossA', 'bossB', 'super'])
    expect(m.cities[7].nodes.at(-1)!.kind).toBe('finale')
    const keys = m.cities.flatMap((c) => c.nodes.map((n) => n.key))
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('au début : Chișinău ouverte, le premier boss est « À toi ! », les autres villes fermées', () => {
    const m = buildPath(input(300))
    expect(m.openIndex).toBe(0)
    expect(m.current).toBe('chisinau:bossA')
    expect(node(m, 'chisinau:arrivee').state).toBe('done')
    expect(node(m, 'chisinau:culture').state).toBe('soon')
    expect(node(m, 'chisinau:super').state).toBe('locked')
    expect(m.cities.slice(1).every((c) => !c.open && c.nodes.every((n) => n.state === 'locked'))).toBe(true)
  })

  it('les boss d’Apprendre vaincus sont faits ; sans leçons ils restent « bientôt »', () => {
    const m = buildPath(input(300, ['boss.conj.irreguliers-1', 'boss:ursul']))
    expect(node(m, 'chisinau:bossA').state).toBe('done')
    expect(node(m, 'chisinau:bossB').state).toBe('done')
    expect(m.current).toBe('chisinau:super')
    expect(xpMissing(node(m, 'chisinau:super'), 300)).toBe(1200)
  })

  it('le super boss s’ouvre avec l’XP de la ville suivante, et la ville suivante avec sa victoire', () => {
    expect(node(buildPath(input(1500)), 'chisinau:super').state).toBe('open')
    expect(buildPath(input(1500)).openIndex).toBe(0)
    const m = buildPath(input(1600, ['boss:statu', 'etape:orhei'], ['etape:orhei']))
    expect(m.openIndex).toBe(1)
    expect(node(m, 'chisinau:super').state).toBe('done')
    expect(node(m, 'orhei:coffre').state).toBe('open')
    expect(m.current).toBe('orhei:coffre')
    expect(m.souvenirs).toBe(1)
  })

  it('coffre ouvert = fait ; Cocoșul sans leçons est « bientôt » et passe son tour', () => {
    const m = buildPath(input(1600, ['boss:statu', 'etape:orhei']))
    expect(node(m, 'orhei:coffre').state).toBe('done')
    expect(node(m, 'orhei:bossA').state).toBe('soon')
    expect(m.current).toBe('orhei:bossB')
  })

  it('à Ungheni, le super boss est toujours ouvert et les retrouvailles suivent sa victoire', () => {
    const all = Q.cities.slice(0, 7).map((c) => `boss:${c.superBoss.id}`)
    const m = buildPath(input(36000, all))
    expect(m.openIndex).toBe(7)
    expect(node(m, 'ungheni:super').state).toBe('open')
    expect(node(m, 'ungheni:finale').state).toBe('locked')
    const fin = buildPath(input(36000, [...all, 'boss:ursitoare']))
    expect(node(fin, 'ungheni:finale').state).toBe('open')
    expect(fin.souvenirs).toBe(8)
  })
})
