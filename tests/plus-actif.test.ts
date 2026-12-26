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
    expect(m.abonnement).toMatchObject({ actif: false, aDecouvrir: false })
  })

  it('reste allumé au lancement suivant, avec la découverte encore à montrer', async () => {
    ;(await lancement()).activerPlus('annuel')
    expect((await lancement()).abonnement).toMatchObject({ actif: true, aDecouvrir: true })
  })

  it('ne rejoue pas la découverte une fois vue, même si le parcours est refait', async () => {
    const m = await lancement()
    m.activerPlus('annuel')
    m.barreDecouverte()
    m.activerPlus('annuel')
    expect((await lancement()).abonnement).toMatchObject({ actif: true, aDecouvrir: false })
  })

  it('s’éteint complètement', async () => {
    const m = await lancement()
    m.activerPlus('annuel')
    m.arreterPlus()
    expect((await lancement()).abonnement).toMatchObject({ actif: false, aDecouvrir: false })
  })

  it('retient la formule, et en change sans rejouer la découverte', async () => {
    const m = await lancement()
    m.activerPlus('mensuel')
    m.barreDecouverte()
    m.activerPlus('famille')
    expect((await lancement()).abonnement).toMatchObject({ formule: 'famille', aDecouvrir: false })
  })

  it('reprend un aperçu lancé avant que la formule soit retenue', async () => {
    stock.set('storklang.plus.apercu', '1')
    expect((await lancement()).abonnement).toMatchObject({ actif: true, formule: 'annuel' })
  })

  it('ignore une valeur inconnue', async () => {
    stock.set('storklang.plus.apercu', 'platine')
    expect((await lancement()).abonnement.actif).toBe(false)
  })
})
