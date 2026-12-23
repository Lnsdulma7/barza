import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearJour, readJour, saveJour } from '../src/ui/jour/reprise'

const store = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
})

const soir = new Date(2026, 11, 23, 22, 0)

describe('reprise de la session du jour', () => {
  beforeEach(() => store.clear())

  it('rend l’état gardé le même jour', () => {
    saveJour({ phase: 'exercices', i: 4 }, soir, 'ro')
    expect(readJour(new Date(2026, 11, 23, 23, 0), 'ro')).toEqual({ phase: 'exercices', i: 4 })
  })

  it('repart du début le lendemain', () => {
    saveJour({ phase: 'exercices' }, soir, 'ro')
    expect(readJour(new Date(2026, 11, 24, 9, 0), 'ro')).toBeUndefined()
  })

  it('garde une session par langue apprise', () => {
    saveJour({ phase: 'jeu' }, soir, 'ro')
    expect(readJour(soir, 'en')).toBeUndefined()
  })

  it('n’a plus rien après le bilan', () => {
    saveJour({ phase: 'cartes' }, soir, 'ro')
    clearJour('ro')
    expect(readJour(soir, 'ro')).toBeUndefined()
  })

  it('ignore un contenu illisible ou d’une autre version', () => {
    store.set('barza.jour.ro', '{pas du json')
    expect(readJour(soir, 'ro')).toBeUndefined()
    store.set('barza.jour.ro', JSON.stringify({ v: 0, day: '2026-12-23', data: {} }))
    expect(readJour(soir, 'ro')).toBeUndefined()
  })
})
