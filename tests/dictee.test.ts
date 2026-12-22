import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Fn = (d: never) => void
const h = vi.hoisted(() => ({ platform: 'web', listeners: {} as Record<string, Fn>, removed: 0, listening: true, stopCalls: 0 }))

vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => h.platform } }))
vi.mock('@capacitor-community/speech-recognition', () => ({
  SpeechRecognition: {
    available: async () => ({ available: true }),
    requestPermissions: async () => ({ speechRecognition: 'granted' }),
    addListener: async (name: string, fn: Fn) => { h.listeners[name] = fn; return { remove: async () => { h.removed++ } } },
    start: async () => undefined,
    stop: () => { h.stopCalls++; return new Promise<void>(() => undefined) }, // le plugin Android ne résout jamais stop()
    isListening: async () => ({ listening: h.listening }),
  },
}))

import { canDictate, startDictation } from '../src/platform/dictee'

beforeEach(() => { vi.useFakeTimers(); h.platform = 'android'; h.listeners = {}; h.removed = 0; h.listening = true; h.stopCalls = 0 })
afterEach(() => vi.useRealTimers())

describe('dictée', () => {
  it('n’est pas proposée hors de l’app Android', async () => {
    h.platform = 'web'
    expect(await canDictate()).toBe(false)
    h.platform = 'android'
    expect(await canDictate()).toBe(true)
  })

  it('stop() prévient tout de suite (sans attendre le plugin) et retire les écouteurs après un court délai', async () => {
    const texts: string[] = []
    const ends: string[] = []
    const d = await startDictation((t) => texts.push(t), (w) => ends.push(w))
    ;(h.listeners.partialResults as Fn)({ matches: ['da am foame'] } as never)
    d.stop()
    expect(ends).toEqual(['fin'])
    expect(h.stopCalls).toBe(1)
    ;(h.listeners.partialResults as Fn)({ matches: ['da am foame!'] } as never) // derniers mots encore acceptés
    expect(texts).toHaveLength(2)
    await vi.advanceTimersByTimeAsync(500)
    expect(h.removed).toBe(2)
    d.stop()
    expect(ends).toHaveLength(1)
  })

  it('stop(false) (message envoyé) ignore les mots qui arrivent après', async () => {
    const texts: string[] = []
    const d = await startDictation((t) => texts.push(t), () => undefined)
    d.stop(false)
    ;(h.listeners.partialResults as Fn)({ matches: ['trop tard'] } as never)
    expect(texts).toEqual([])
  })

  it('le service qui s’arrête seul sans rien entendre est signalé une fois', async () => {
    const ends: string[] = []
    await startDictation(() => undefined, (w) => ends.push(w))
    h.listening = false
    await vi.advanceTimersByTimeAsync(700)
    expect(ends).toEqual(['rien'])
    await vi.advanceTimersByTimeAsync(2000)
    expect(ends).toHaveLength(1)
    expect(h.removed).toBe(2)
  })
})
