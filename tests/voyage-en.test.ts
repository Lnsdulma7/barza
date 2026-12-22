import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { EN_ALLY_IDS, validateVoyage, type VoyageFile } from '../src/engine/journey'
import { normalizeLearned, normalizeQuete } from '../src/engine/quete'

const queteEn = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.en.json', 'utf8')))

// Les textes du voyage (étapes, alliés) existent en français et en anglais : l'interface anglaise ne retombe pas sur le français.
describe('voyage : version anglaise', () => {
  it('chaque texte localisé a sa version anglaise', () => {
    const voyage = JSON.parse(readFileSync('content/voyage/voyage.json', 'utf8'))
    const missing: string[] = []
    const walk = (x: unknown, path: string) => {
      if (Array.isArray(x)) return x.forEach((y, i) => walk(y, `${path}[${i}]`))
      if (!x || typeof x !== 'object') return
      const o = x as Record<string, unknown>
      if (typeof o.fr === 'string' && !('en' in o)) missing.push(path)
      else for (const [k, v] of Object.entries(o)) walk(v, `${path}.${k}`)
    }
    walk(voyage, '')
    expect(missing).toEqual([])
  })
})

describe('voyage anglais (monde anglais)', () => {
  const raw = JSON.parse(readFileSync('content/voyage/voyage.en.json', 'utf8'))
  const v = normalizeLearned(raw) as VoyageFile

  it('est valide : 8 étapes alignées sur la quête anglaise, 6 alliés, chacun rencontré une fois', () => {
    expect(validateVoyage(v)).toEqual([])
    expect(v.stages.map((s) => s.id)).toEqual(queteEn.cities.map((c) => c.stage))
    expect(v.allies.map((a) => a.id)).toEqual(['peggy', 'olly', 'rosie', 'dev', 'morwenna', 'hamish'])
  })

  it('chaque étape garde le boss d’Apprendre de sa ville (sans doublon dans la route)', () => {
    for (const [i, c] of queteEn.cities.entries()) expect(v.stages[i].boss.id).toBe(c.apprendreBoss.id)
  })

  it('le texte appris est lisible sous `ro` après normalisation, jamais sous `text`', () => {
    for (const s of v.stages) expect(s.greeting.ro).toMatch(/\w/)
    for (const a of v.allies) {
      expect(a.lines).toHaveLength(5)
      for (const l of a.lines) expect(l.ro).toMatch(/\w/)
    }
  })

  it('les dessins des 6 alliés existent dans les 4 humeurs', () => {
    for (const id of EN_ALLY_IDS) for (const m of ['content', 'parle', 'surpris', 'pensif']) expect(existsSync(`src/assets/allies/${id}-${m}.svg`)).toBe(true)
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
})
