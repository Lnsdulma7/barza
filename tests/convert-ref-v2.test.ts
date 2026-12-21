// Fichiers de référence au format 2 : conversion sans perte de texte, idempotente, et fichiers du dépôt à jour.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { convertCecr, convertFiches, convertGlossary } from '../src/engine/content-convert-ref'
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
