// Ce que porte l'app (vestiaire, lot 20) : suivi en direct du profil, lisible de façon synchrone par les effets
// (confettis, cri de Barza, tenues des alliés). `startLook()` est appelé au démarrage par App.svelte.
import { liveQuery } from 'dexie'
import { readable } from 'svelte/store'
import { db, type Profile } from '../db/db'

export type Look = NonNullable<Profile['look']>
let cur: Look = {}
let started = false
const listeners = new Set<(l: Look) => void>()

export function startLook() {
  if (started) return
  started = true
  liveQuery(() => db.profile.get('me')).subscribe({
    next: (p) => { cur = p?.look ?? {}; listeners.forEach((f) => f(cur)) },
    error: () => {},
  })
}

export const lookNow = (): Look => cur
export const onLook = (f: (l: Look) => void) => { listeners.add(f); return () => listeners.delete(f) }
export const lookLive = readable<Look>({}, (set) => {
  set(cur)
  return onLook(set)
})
