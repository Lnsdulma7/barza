// Fichiers de référence au format 2 : conversion sans perte de texte, idempotente, et fichiers du dépôt à jour.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { convertCalendrier, convertCecr, convertFiches, convertGlossary, convertHistoires, convertMarches, convertPlacement, convertQuete, convertScenes, convertVoyage } from '../src/engine/content-convert-ref'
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

  it('histoires, test de niveau et calendrier : seuls les textes en français seul changent', () => {
    const h = convertHistoires({ stories: [{ title: 'Rutiera', titleFr: 'Le minibus', where: 'Chișinău', blocks: [{ title: 'Le départ', ro: 'a', fr: 'b' }, { ro: 'c', fr: 'd', who: 'nicu' }], md: { note: 'usage' } }] })
    const st = h.stories[0]
    expect([st.title, st.titleFr]).toEqual(['Rutiera', 'Le minibus']) // titre roumain et sa traduction : paire
    expect(st.where).toEqual({ fr: 'Chișinău' })
    expect(st.blocks[0].title).toEqual({ fr: 'Le départ' })
    expect(st.blocks[1]).toEqual({ ro: 'c', fr: 'd', who: 'nicu' })
    expect(st.region).toEqual({ code: 'md', note: { fr: 'usage' } })
    expect(st.md).toBeUndefined()
    const p = convertPlacement({ skills: { vocab: 'Vocabulaire' }, blocks: [{ title: 'Bloc', questions: [{ instruction: 'Que veut dire ?', answer: 'x', distractors: ['y'] }] }] })
    expect(p.skills.vocab).toEqual({ fr: 'Vocabulaire' })
    expect(p.blocks[0].questions[0]).toEqual({ instruction: { fr: 'Que veut dire ?' }, answer: 'x', distractors: ['y'] })
    const c = convertCalendrier({ fetes: [{ id: 'paste', ro: 'Paștele', fr: 'Pâques', quand: 'dimanche' }] })
    expect(c.fetes[0]).toMatchObject({ ro: 'Paștele', fr: 'Pâques', quand: { fr: 'dimanche' } })
    expect(convertHistoires(h)).toBe(h)
  })

  it('marches : titre, bulle, coup de pouce et explications localisés ; phrases ro/fr et réponses inchangées', () => {
    const m = convertMarches({
      grammaire: [{ id: 'g', title: 'T', barza: 'B', tip: 'P', exercises: [{ fr: 'deux frères', ro: '___ frați', a: 'doi', w: ['două', 'un'], why: 'Parce que' }], autrement: [{ k: 'error', fr: 'Touche', s: ['a', 'b', 'c'], bad: 2, fix: 'c', why: 'Soră' }] }],
      conjugaison: [{ id: 'c', title: 'T2', barza: 'B2', tip: 'P2', verbs: ['verb.x'] }],
    })
    const g = m.grammaire[0]
    expect([g.title, g.barza, g.tip]).toEqual([{ fr: 'T' }, { fr: 'B' }, { fr: 'P' }])
    expect(g.exercises[0]).toEqual({ fr: 'deux frères', ro: '___ frați', a: 'doi', w: ['două', 'un'], why: { fr: 'Parce que' } })
    expect(g.autrement[0]).toMatchObject({ fr: 'Touche', fix: 'c', why: { fr: 'Soră' } })
    expect(m.conjugaison[0].tip).toEqual({ fr: 'P2' })
    expect(convertMarches(m)).toBe(m)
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
    expect(allTexts(goals[0].text)).toHaveLength(7) // fr + en, es, de, it, ru, pl
  })
})
