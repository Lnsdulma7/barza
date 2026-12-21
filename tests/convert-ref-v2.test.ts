// Fichiers de référence au format 2 : conversion sans perte de texte, idempotente, et fichiers du dépôt à jour.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { convertCecr, convertFiches, convertGlossary, convertQuete, convertScenes, convertVoyage } from '../src/engine/content-convert-ref'
import { REF_FILES } from '../scripts/convert-ref-v2'
import { allTexts, tx } from '../src/engine/langs'

describe('fichiers de référence au format 2', () => {
  it('convertit en { fr } sans toucher au texte, et reste idempotent', () => {
    const v1 = { version: '1', goals: [{ id: 'cando.b1.x', level: 'B1', skill: 'conversation', text: 'Je peux dire bonjour.' }] }
    const v2 = convertCecr(v1)
    expect(v2.formatVersion).toBe(2)
    expect(v2.goals[0].text).toEqual({ fr: 'Je peux dire bonjour.' })
    expect(v1.goals[0].text).toBe('Je peux dire bonjour.') // l'entrée n'est pas modifiée
    expect(convertCecr(v2)).toBe(v2)
  })

  it('glossaire : titre, court, explication convertis ; l’exemple ro/fr reste une paire', () => {
    const g = convertGlossary({ terms: { nom: { titre: 'Nom', court: 'c', explication: 'e', exemple: { ro: 'Casa', fr: 'La maison' } } } })
    expect(g.terms.nom.titre).toEqual({ fr: 'Nom' })
    expect(g.terms.nom.exemple).toEqual({ ro: 'Casa', fr: 'La maison' })
  })

  it('fiches : étapes, scène et tests convertis', () => {
    const f = convertFiches({ fiches: { prezent: { formation: 'f', emplois: 'e', idee: 'i', retenir: 'r', exemples: [{ ro: 'a', fr: 'b' }], scene: { where: 'w', lines: [], note: 'n' }, etapes: [{ title: 't', body: 'b', check: { q: 'q', a: 'a' } }] } } })
    const p = f.fiches.prezent
    expect([p.formation, p.idee, p.retenir, p.scene.where, p.etapes[0].title, p.etapes[0].check.q]).toEqual([{ fr: 'f' }, { fr: 'i' }, { fr: 'r' }, { fr: 'w' }, { fr: 't' }, { fr: 'q' }])
    expect(p.exemples).toEqual([{ ro: 'a', fr: 'b' }])
  })

  it('scènes, voyage et quête : seuls les textes en français seul changent, md devient region', () => {
    const sc = convertScenes({ scenes: [{ id: 's', title: 'Nunta', where: 'Chez Bunica', lines: [{ ro: 'a', fr: 'b' }] }] })
    expect(sc.scenes[0].where).toEqual({ fr: 'Chez Bunica' })
    expect(sc.scenes[0].title).toBe('Nunta') // titre roumain : reste une chaîne
    const v = convertVoyage({
      stages: [{ tagline: 't', intro: 'i', boss: { name: 'B', topic: 'p' }, culture: { title: 'c', sub: 's' } }],
      allies: [{ name: 'Bunica', age: '72 ans', place: 'p', bio: 'b', register: 'r', grammar: 'g', themes: 't', lines: [{ ro: 'a', fr: 'b', md: 'note' }] }],
    })
    expect(v.stages[0].boss).toEqual({ name: 'B', topic: { fr: 'p' } })
    expect(v.allies[0].name).toBe('Bunica')
    expect(v.allies[0].lines[0]).toEqual({ ro: 'a', fr: 'b', region: { code: 'md', note: { fr: 'note' } } })
    const q = convertQuete({ story: { title: 'Le nid vide', brother: 'Cocostârc' }, cities: [{ superBoss: { name: 'Statu', place: 'gare' }, apprendreBoss: { topic: 'x' }, souvenir: { id: 'plume', title: 'Une plume' } }] })
    expect(q.story).toEqual({ title: { fr: 'Le nid vide' }, brother: 'Cocostârc' })
    expect(q.cities[0].superBoss).toEqual({ name: 'Statu', place: { fr: 'gare' } })
    expect(convertQuete(q)).toBe(q)
  })

  it('les fichiers du dépôt sont exactement la sortie du convertisseur, et aucun texte n’est un simple string', () => {
    for (const [path, convert] of REF_FILES) {
      const file = JSON.parse(readFileSync(path, 'utf8'))
      expect(convert(file), path).toBe(file) // déjà au format 2
      expect(file.formatVersion).toBe(2)
    }
    const goals = JSON.parse(readFileSync('content/cecr/objectifs-cecr.json', 'utf8')).goals
    for (const g of goals) expect(typeof g.text, g.id).toBe('object')
    expect(tx(goals[0].text)).toMatch(/^Je peux /)
    expect(allTexts(goals[0].text)).toHaveLength(1)
  })
})
