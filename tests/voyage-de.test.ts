import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { DE_ALLY_IDS, validateVoyage, type VoyageFile } from '../src/engine/journey'
import { normalizeLearned, normalizeQuete } from '../src/engine/quete'
import { voyageOf, queteOfLang, VOYAGE_DE, QUETE_DE } from '../src/db/world-all'

const queteDe = normalizeQuete(JSON.parse(readFileSync('content/quete/quete.de.json', 'utf8')))

describe('voyage allemand (monde allemand)', () => {
  const raw = JSON.parse(readFileSync('content/voyage/voyage.de.json', 'utf8'))
  const v = normalizeLearned(raw) as VoyageFile

  it('est valide : 8 étapes alignées sur la quête, 6 alliés, chacun rencontré une fois', () => {
    expect(validateVoyage(v)).toEqual([])
    expect(v.stages.map((s) => s.id)).toEqual(queteDe.cities.map((c) => c.stage))
    expect(v.allies.map((a) => a.id)).toEqual(['greta', 'emre', 'ingrid', 'milena', 'jochen', 'vroni'])
  })

  it('chaque étape garde le boss d’Apprendre de sa ville', () => {
    for (const [i, c] of queteDe.cities.entries()) expect(v.stages[i].boss.id).toBe(c.apprendreBoss.id)
  })

  it('le texte appris est lisible sous `ro` après normalisation', () => {
    for (const s of v.stages) expect(s.greeting.ro).toMatch(/\w/)
    for (const a of v.allies) {
      expect(a.lines).toHaveLength(5)
      for (const l of a.lines) expect(l.ro).toMatch(/\w/)
    }
  })

  it('les dessins des 6 alliés (4 humeurs) et des 16 boss (4 humeurs) existent', () => {
    for (const id of DE_ALLY_IDS) for (const m of ['content', 'parle', 'surpris', 'pensif']) expect(existsSync(`src/assets/allies/${id}-${m}.svg`)).toBe(true)
    for (const c of queteDe.cities) for (const b of [c.superBoss.id, c.apprendreBoss.id]) for (const m of ['defi', 'moqueur', 'touche', 'vaincu']) expect(existsSync(`src/assets/boss/${b}-${m}.svg`)).toBe(true)
  })

  it('chaque étape a sa propre icône de culture allemande, dessinée', () => {
    const icons = v.stages.map((s) => s.culture.icon)
    expect(new Set(icons).size).toBe(8)
    for (const id of icons) {
      expect(id).toMatch(/^de-/)
      expect(existsSync(`src/assets/icones/${id}.svg`)).toBe(true)
    }
  })

  it('le monde espagnol est choisi par la langue es, sans toucher aux autres', () => {
    expect(voyageOf('de')).toBe(VOYAGE_DE)
    expect(queteOfLang('de')).toBe(QUETE_DE)
    expect(voyageOf('ro')).not.toBe(VOYAGE_DE)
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

  it('les identifiants de l’Allemagne ne recouvrent pas ceux des autres mondes (progression sûre)', () => {
    const others = new Set([...JSON.parse(readFileSync('content/voyage/voyage.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.en.json', 'utf8')).stages, ...JSON.parse(readFileSync('content/voyage/voyage.es.json', 'utf8')).stages].map((s: { id: string }) => s.id))
    for (const s of v.stages) expect(others.has(s.id)).toBe(false)
  })
})
