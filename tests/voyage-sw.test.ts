import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { SW_ALLY_IDS, validateVoyage, type VoyageFile } from '../src/engine/journey'
import { normalizeLearned, normalizeQuete } from '../src/engine/quete'
import { MINI_BOSSES_SW } from '../src/engine/duel'
import { voyageOf, queteOfLang, VOYAGE_SW, QUETE_SW } from '../src/db/world-all'

const queteSw = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.sw.json', 'utf8')))

describe('voyage swahili (monde swahili)', () => {
  const raw = JSON.parse(readFileSync('content/voyage/voyage.sw.json', 'utf8'))
  const v = normalizeLearned(raw) as VoyageFile

  it('est valide : 8 étapes alignées sur la quête, 6 alliés, chacun rencontré une fois', () => {
    expect(validateVoyage(v)).toEqual([])
    expect(v.stages.map((s) => s.id)).toEqual(queteSw.cities.map((c) => c.stage))
    expect(v.allies.map((a) => a.id)).toEqual(['neema', 'juma', 'saidi', 'zawadi', 'ally', 'amina'])
  })

  it('chaque étape garde le boss d’Apprendre de sa ville', () => {
    for (const [i, c] of queteSw.cities.entries()) expect(v.stages[i].boss.id).toBe(c.apprendreBoss.id)
  })

  it('le texte appris est lisible sous `ro` après normalisation', () => {
    for (const s of v.stages) expect(s.greeting.ro).toMatch(/\p{L}/u)
    for (const a of v.allies) {
      expect(a.lines).toHaveLength(5)
      for (const l of a.lines) expect(l.ro).toMatch(/\p{L}/u)
    }
  })

  it('les dessins des 6 alliés (4 humeurs) et des 16 boss (4 humeurs) existent', () => {
    for (const id of SW_ALLY_IDS) for (const m of ['content', 'parle', 'surpris', 'pensif']) expect(existsSync(`src/assets/allies/${id}-${m}.svg`)).toBe(true)
    for (const c of queteSw.cities) for (const b of [c.superBoss.id, c.apprendreBoss.id]) for (const m of ['defi', 'moqueur', 'touche', 'vaincu']) expect(existsSync(`src/assets/boss/${b}-${m}.svg`)).toBe(true)
  })

  it('chaque étape a sa propre icône de culture swahilie, dessinée', () => {
    const icons = v.stages.map((s) => s.culture.icon)
    expect(new Set(icons).size).toBe(8)
    for (const id of icons) {
      expect(id).toMatch(/^sw-/)
      expect(existsSync(`src/assets/icones/${id}.svg`)).toBe(true)
    }
  })

  it('le monde swahili est choisi par la langue sw, sans toucher aux autres', () => {
    expect(voyageOf('sw')).toBe(VOYAGE_SW)
    expect(queteOfLang('sw')).toBe(QUETE_SW)
    expect(voyageOf('ro')).not.toBe(VOYAGE_SW)
  })

  it('les identifiants de la Tanzanie ne recouvrent pas ceux des autres mondes (progression sûre)', () => {
    const others = new Set([...JSON.parse(readFileSync('content/voyage/voyage.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.en.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.es.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.de.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.it.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.ru.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.pl.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.uk.json', 'utf8')).stages].map((s: { id: string }) => s.id))
    for (const s of v.stages) expect(others.has(s.id)).toBe(false)
  })

  it('les boss swahilis ne reprennent aucun identifiant d’un autre monde, et le duel connaît les huit boss d’Apprendre', () => {
    const idsOf = (f: string) => normalizeQuete(JSON.parse(readFileSync(`content/quete/${f}`, 'utf8'))).cities.flatMap((c) => [c.superBoss.id, c.apprendreBoss.id])
    const others = new Set(['quete.json', 'quete.en.json', 'quete.es.json', 'quete.de.json', 'quete.it.json', 'quete.ru.json', 'quete.pl.json', 'quete.uk.json'].flatMap(idsOf))
    for (const id of idsOf('quete.sw.json')) expect(others.has(id), id).toBe(false)
    expect(MINI_BOSSES_SW.map((b) => ({ id: b.id, name: b.name }))).toEqual(queteSw.cities.map((c) => ({ id: c.apprendreBoss.id, name: c.apprendreBoss.name })))
  })
})
