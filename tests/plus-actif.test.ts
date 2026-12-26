// État « Plus activé » (ui/plus/actif.svelte.ts) : la découverte de la barre n'a lieu qu'à la première souscription.
import { beforeEach, describe, expect, it, vi } from 'vitest'

const stock = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => stock.get(k) ?? null, setItem: (k: string, v: string) => stock.set(k, v), removeItem: (k: string) => stock.delete(k) })
/** Recharge le module, comme à un nouveau lancement de l'app. */
const lancement = async () => { vi.resetModules(); return import('../src/ui/plus/actif.svelte') }

describe('Plus activé', () => {
  beforeEach(() => stock.clear())

  it('est éteint par défaut', async () => {
    const m = await lancement()
    expect(m.abonnement).toEqual({ actif: false, aDecouvrir: false })
  })

  it('reste allumé au lancement suivant, avec la découverte encore à montrer', async () => {
    ;(await lancement()).activerPlus()
    expect((await lancement()).abonnement).toEqual({ actif: true, aDecouvrir: true })
  })

  it('ne rejoue pas la découverte une fois vue, même si le parcours est refait', async () => {
    const m = await lancement()
    m.activerPlus()
    m.barreDecouverte()
    m.activerPlus()
    expect((await lancement()).abonnement).toEqual({ actif: true, aDecouvrir: false })
  })

  it('s’éteint complètement', async () => {
    const m = await lancement()
    m.activerPlus()
    m.arreterPlus()
    expect((await lancement()).abonnement).toEqual({ actif: false, aDecouvrir: false })
  })
})
