import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { RU_ALLY_IDS, validateVoyage, type VoyageFile } from '../src/engine/journey'
import { normalizeLearned, normalizeQuete } from '../src/engine/quete'
import { voyageOf, queteOfLang, VOYAGE_RU, QUETE_RU } from '../src/db/world-all'

const queteRu = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.ru.json', 'utf8')))

describe('voyage russe (monde russe)', () => {
  const raw = JSON.parse(readFileSync('content/voyage/voyage.ru.json', 'utf8'))
  const v = normalizeLearned(raw) as VoyageFile

  it('est valide : 8 étapes alignées sur la quête, 6 alliés, chacun rencontré une fois', () => {
    expect(validateVoyage(v)).toEqual([])
    expect(v.stages.map((s) => s.id)).toEqual(queteRu.cities.map((c) => c.stage))
    expect(v.allies.map((a) => a.id)).toEqual(['timofei', 'zoia', 'arina', 'rinat', 'olga', 'aial'])
  })

  it('chaque étape garde le boss d’Apprendre de sa ville', () => {
    for (const [i, c] of queteRu.cities.entries()) expect(v.stages[i].boss.id).toBe(c.apprendreBoss.id)
  })

  it('le texte appris est lisible sous `ro` après normalisation', () => {
    for (const s of v.stages) expect(s.greeting.ro).toMatch(/\p{L}/u)
    for (const a of v.allies) {
      expect(a.lines).toHaveLength(5)
      for (const l of a.lines) expect(l.ro).toMatch(/\p{L}/u)
    }
  })

  it('les dessins des 6 alliés (4 humeurs) et des 16 boss (4 humeurs) existent', () => {
    for (const id of RU_ALLY_IDS) for (const m of ['content', 'parle', 'surpris', 'pensif']) expect(existsSync(`src/assets/allies/${id}-${m}.svg`)).toBe(true)
    for (const c of queteRu.cities) for (const b of [c.superBoss.id, c.apprendreBoss.id]) for (const m of ['defi', 'moqueur', 'touche', 'vaincu']) expect(existsSync(`src/assets/boss/${b}-${m}.svg`)).toBe(true)
  })

  it('chaque étape a sa propre icône de culture russene, dessinée', () => {
    const icons = v.stages.map((s) => s.culture.icon)
    expect(new Set(icons).size).toBe(8)
    for (const id of icons) {
      expect(id).toMatch(/^ru-/)
      expect(existsSync(`src/assets/icones/${id}.svg`)).toBe(true)
    }
  })

  it('le monde russe est choisi par la langue it, sans toucher aux autres', () => {
    expect(voyageOf('ru')).toBe(VOYAGE_RU)
    expect(queteOfLang('ru')).toBe(QUETE_RU)
    expect(voyageOf('ro')).not.toBe(VOYAGE_RU)
  })

  it('les textes localisés (hors répliques) ont leur version anglaise', () => {
    const missing: string[] = []
    const walk = (x: unknown, path: string) => {
      if (Array.isArray(x)) return x.forEach((y, i) => walk(y, `${path}[${i}]`))
      if (!x || typeof x !== 'object') return
      const o = x as Record<string, unknown>
      if (typeof o.fr === 'string' && !('en' in o) && !('text' in o)) missing.push(path)
      else for (const [k, val] of Object.entries(o)) walk(val, `${path}.${k}`)
    }
    walk(raw, '')
    expect(missing).toEqual([])
  })

  it('les identifiants de la Russie ne recouvrent pas ceux des autres mondes (progression sûre)', () => {
    const others = new Set([...JSON.parse(readFileSync('content/voyage/voyage.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.en.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.es.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.de.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.it.json', 'utf8')).stages].map((s: { id: string }) => s.id))
    for (const s of v.stages) expect(others.has(s.id)).toBe(false)
  })
})
