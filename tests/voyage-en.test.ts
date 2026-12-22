import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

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
