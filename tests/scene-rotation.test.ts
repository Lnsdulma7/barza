import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SCENES, fichierScene, sceneSuivante, scenesValables, type SceneId } from '../src/engine/scene-rotation'
import type { Moment } from '../src/engine/moment'
import type { Saison } from '../src/engine/saison'

const SAISONS: Saison[] = ['printemps', 'ete', 'automne', 'hiver']
const MOMENTS: Moment[] = ['aube', 'jour', 'soir', 'nuit']

describe('rotation des scènes de l’accueil', () => {
  it('chaque saison et chaque moment ont au moins une scène (le feu)', () => {
    for (const s of SAISONS) for (const m of MOMENTS) expect(scenesValables(s, m)).toContain('feu')
  })

  it('hiver : feu et étang gelé, de jour comme de nuit', () => {
    for (const m of ['aube', 'jour', 'soir'] as Moment[]) expect(scenesValables('hiver', m)).toEqual(['feu', 'etang-gele'])
    expect(scenesValables('hiver', 'nuit')).toEqual(['feu', 'etang-gele'])
  })

  it('l’été a la plage jour et nuit, le printemps l’étang sous la pluie, l’automne l’étang d’automne', () => {
    for (const m of MOMENTS) expect(scenesValables('ete', m)).toContain('plage')
    for (const m of MOMENTS) expect(scenesValables('printemps', m)).toContain('etang-pluie')
    for (const m of MOMENTS) expect(scenesValables('automne', m)).toEqual(['feu', 'etang-automne'])
    for (const s of ['printemps', 'ete', 'hiver'] as Saison[]) for (const m of MOMENTS) expect(scenesValables(s, m)).not.toContain('etang-automne')
  })

  it('tourne dans l’ordre sans jamais répéter la même scène quand il y en a plusieurs', () => {
    let derniere: SceneId | null = null
    const vues: SceneId[] = []
    for (let i = 0; i < 4; i++) {
      derniere = sceneSuivante('hiver', 'jour', derniere)
      vues.push(derniere)
    }
    expect(vues).toEqual(['feu', 'etang-gele', 'feu', 'etang-gele'])
  })

  it('saute les scènes qui ne sont pas valables au moment courant', () => {
    expect(sceneSuivante('hiver', 'nuit', 'feu')).toBe('etang-gele')
    // Ancienne scène retirée (renard), encore retenue sur certains téléphones : on repart du début.
    expect(sceneSuivante('hiver', 'nuit', 'renard')).toBe('feu')
    expect(sceneSuivante('hiver', 'nuit', 'etang-gele')).toBe('feu')
  })

  it('à deux scènes, elles alternent ; une dernière scène inconnue repart du début', () => {
    expect(sceneSuivante('printemps', 'nuit', 'feu')).toBe('etang-pluie')
    expect(sceneSuivante('printemps', 'nuit', 'etang-pluie')).toBe('feu')
    expect(sceneSuivante('automne', 'jour', 'feu')).toBe('etang-automne')
    expect(sceneSuivante('automne', 'nuit', 'etang-automne')).toBe('feu')
    expect(sceneSuivante('hiver', 'jour', 'n’importe quoi')).toBe('feu')
    expect(sceneSuivante('hiver', 'jour', null)).toBe('feu')
  })

  it('les lavandes : seulement l’été, en plein jour', () => {
    expect(scenesValables('ete', 'jour')).toEqual(['feu', 'plage', 'lavandes'])
    for (const m of ['aube', 'soir', 'nuit'] as Moment[]) expect(scenesValables('ete', m)).not.toContain('lavandes')
    for (const s of ['printemps', 'automne', 'hiver'] as Saison[]) for (const m of MOMENTS) expect(scenesValables(s, m)).not.toContain('lavandes')
    expect(sceneSuivante('ete', 'jour', 'plage')).toBe('lavandes')
    expect(sceneSuivante('ete', 'jour', 'lavandes')).toBe('feu')
    expect(fichierScene('lavandes', 'ete', 'jour')).toBe('lavandes')
  })

  it('la chasse des cigognes : crépuscule du printemps et de l’été seulement', () => {
    expect(scenesValables('printemps', 'soir')).toEqual(['feu', 'etang-pluie', 'chasse'])
    expect(scenesValables('ete', 'soir')).toEqual(['feu', 'plage', 'chasse'])
    for (const m of ['aube', 'jour', 'nuit'] as Moment[]) for (const s of ['printemps', 'ete'] as Saison[]) expect(scenesValables(s, m)).not.toContain('chasse')
    for (const s of ['automne', 'hiver'] as Saison[]) for (const m of MOMENTS) expect(scenesValables(s, m)).not.toContain('chasse')
    expect(sceneSuivante('ete', 'soir', 'plage')).toBe('chasse')
    expect(fichierScene('chasse', 'ete', 'soir')).toBe('chasse')
  })

  it('l’école des cigognes : seulement en journée de printemps', () => {
    expect(scenesValables('printemps', 'jour')).toEqual(['feu', 'etang-pluie', 'ecole'])
    for (const m of ['aube', 'soir', 'nuit'] as Moment[]) expect(scenesValables('printemps', m)).not.toContain('ecole')
    for (const s of ['ete', 'automne', 'hiver'] as Saison[]) for (const m of MOMENTS) expect(scenesValables(s, m)).not.toContain('ecole')
    expect(sceneSuivante('printemps', 'jour', 'etang-pluie')).toBe('ecole')
    expect(sceneSuivante('printemps', 'jour', 'ecole')).toBe('feu')
    expect(fichierScene('ecole', 'printemps', 'jour')).toBe('ecole')
  })

  it('les fichiers des variantes suivent le moment', () => {
    expect(fichierScene('feu', 'hiver', 'soir')).toBe('hiver-soir')
    expect(fichierScene('feu', 'ete', 'nuit')).toBe('ete-nuit')
    expect(fichierScene('etang-gele', 'hiver', 'nuit')).toBe('etang-gele-nuit')
    expect(fichierScene('etang-gele', 'hiver', 'aube')).toBe('etang-gele')
    expect(fichierScene('etang-pluie', 'printemps', 'nuit')).toBe('etang-pluie-nuit')
    expect(fichierScene('etang-pluie', 'printemps', 'soir')).toBe('etang-pluie')
    expect(fichierScene('plage', 'ete', 'nuit')).toBe('plage-nuit')
    expect(fichierScene('etang-automne', 'automne', 'soir')).toBe('etang-automne')
    expect(fichierScene('etang-automne', 'automne', 'nuit')).toBe('etang-automne-nuit')
  })

  it('chaque scène de la table a son fragment et tous ses calques', () => {
    for (const d of SCENES)
      for (const s of d.saisons)
        for (const m of d.moments) {
          const html = readFileSync(`src/ui/home/feu3q/${fichierScene(d.id, s, m)}.html`, 'utf8')
          const calques = [...html.matchAll(/(?:src="|url\()([\w-]+\/\w+\.webp)/g)].map((x) => x[1])
          expect(calques.length, `${d.id} ${s} ${m}`).toBeGreaterThan(0)
          for (const c of calques) expect(existsSync(`src/ui/home/feu3q/${c}`), c).toBe(true)
        }
  })

  it('table sans doublon d’identifiant', () => {
    expect(new Set(SCENES.map((d) => d.id)).size).toBe(SCENES.length)
  })
})
