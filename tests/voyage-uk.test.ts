import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { UK_ALLY_IDS, validateVoyage, type VoyageFile } from '../src/engine/journey'
import { normalizeLearned, normalizeQuete } from '../src/engine/quete'
import { MINI_BOSSES_UK } from '../src/engine/duel'
import { voyageOf, queteOfLang, VOYAGE_UK, QUETE_UK } from '../src/db/world-all'

const queteUk = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.uk.json', 'utf8')))

describe('voyage ukrainien (monde ukrainien)', () => {
  const raw = JSON.parse(readFileSync('content/voyage/voyage.uk.json', 'utf8'))
  const v = normalizeLearned(raw) as VoyageFile

  it('est valide : 8 étapes alignées sur la quête, 6 alliés, chacun rencontré une fois', () => {
    expect(validateVoyage(v)).toEqual([])
    expect(v.stages.map((s) => s.id)).toEqual(queteUk.cities.map((c) => c.stage))
    expect(v.allies.map((a) => a.id)).toEqual(['oksana', 'taras', 'iryna', 'dmytro', 'sofiia', 'ibrahim'])
  })

  it('chaque étape garde le boss d’Apprendre de sa ville', () => {
    for (const [i, c] of queteUk.cities.entries()) expect(v.stages[i].boss.id).toBe(c.apprendreBoss.id)
  })

  it('le texte appris est lisible sous `ro` après normalisation', () => {
    for (const s of v.stages) expect(s.greeting.ro).toMatch(/\p{L}/u)
    for (const a of v.allies) {
      expect(a.lines).toHaveLength(5)
      for (const l of a.lines) expect(l.ro).toMatch(/\p{L}/u)
    }
  })

  it('les dessins des 6 alliés (4 humeurs) et des 16 boss (4 humeurs) existent', () => {
    for (const id of UK_ALLY_IDS) for (const m of ['content', 'parle', 'surpris', 'pensif']) expect(existsSync(`src/assets/allies/${id}-${m}.svg`)).toBe(true)
    for (const c of queteUk.cities) for (const b of [c.superBoss.id, c.apprendreBoss.id]) for (const m of ['defi', 'moqueur', 'touche', 'vaincu']) expect(existsSync(`src/assets/boss/${b}-${m}.svg`)).toBe(true)
  })

  it('chaque étape a sa propre icône de culture ukrainienne, dessinée', () => {
    const icons = v.stages.map((s) => s.culture.icon)
    expect(new Set(icons).size).toBe(8)
    for (const id of icons) {
      expect(id).toMatch(/^uk-/)
      expect(existsSync(`src/assets/icones/${id}.svg`)).toBe(true)
    }
  })

  it('le monde ukrainien est choisi par la langue uk, sans toucher aux autres', () => {
    expect(voyageOf('uk')).toBe(VOYAGE_UK)
    expect(queteOfLang('uk')).toBe(QUETE_UK)
    expect(voyageOf('ro')).not.toBe(VOYAGE_UK)
  })

  it('les identifiants de l’Ukraine ne recouvrent pas ceux des autres mondes (progression sûre)', () => {
    const others = new Set([...JSON.parse(readFileSync('content/voyage/voyage.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.en.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.es.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.de.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.it.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.ru.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.pl.json', 'utf8')).stages].map((s: { id: string }) => s.id))
    for (const s of v.stages) expect(others.has(s.id)).toBe(false)
  })

  it('les boss ukrainien ne reprennent aucun identifiant d’un autre monde, et le duel connaît les huit boss d’Apprendre', () => {
    const idsOf = (f: string) => normalizeQuete(JSON.parse(readFileSync(`content/quete/${f}`, 'utf8'))).cities.flatMap((c) => [c.superBoss.id, c.apprendreBoss.id])
    const others = new Set(['quete.json', 'quete.en.json', 'quete.es.json', 'quete.de.json', 'quete.it.json', 'quete.ru.json', 'quete.pl.json'].flatMap(idsOf))
    for (const id of idsOf('quete.uk.json')) expect(others.has(id), id).toBe(false)
    expect(MINI_BOSSES_UK.map((b) => ({ id: b.id, name: b.name }))).toEqual(queteUk.cities.map((c) => ({ id: c.apprendreBoss.id, name: c.apprendreBoss.name })))
  })
})
