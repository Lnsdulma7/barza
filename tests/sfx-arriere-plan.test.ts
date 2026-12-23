// Appli en arrière-plan : aucun son ne repart avant le retour.
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => vi.unstubAllGlobals())

it('ne relance pas le son appli cachée, puis le reprend au retour', async () => {
  vi.resetModules()
  let auChangement = () => {}
  const page = {
    visibilityState: 'hidden',
    addEventListener: (_: string, f: () => void) => { auChangement = f },
  }
  const param = () => ({ value: 0 })
  const noeud = () => ({ connect: () => {}, gain: param(), threshold: param(), ratio: param() })
  const resume = vi.fn(async function (this: { state: string }) { this.state = 'running' })
  class FauxContexte {
    state = 'suspended'
    destination = {}
    createDynamicsCompressor = noeud
    createGain = noeud
    resume = resume
  }
  vi.stubGlobal('document', page)
  vi.stubGlobal('window', { AudioContext: FauxContexte })
  const { unlockAudio } = await import('../src/ui/sfx')

  expect(await unlockAudio()).toBe(false)
  expect(resume).not.toHaveBeenCalled()

  page.visibilityState = 'visible'
  auChangement()
  expect(resume).toHaveBeenCalledOnce()
  expect(await unlockAudio()).toBe(true)
})
