// Objets pendant un exercice (v0.14, maquettes O1, O2) : bouclier levé en début d'exercice, lanterne sur une
// question, fer à cheval armé. Un objet n'est retiré du sac qu'au moment où il sert (lanterne, bouclier levé, erreur
// annulée par le fer). La note de fin est plafonnée : A avec la lanterne, S avec le fer (VALIDÉ).
import { liveQuery } from 'dexie'
import { readable } from 'svelte/store'
import { db } from '../../db/db'
import { useObjet } from '../../db/objets-data'
import { EMPTY_INVENTORY, gradeCap, NO_OBJETS, protect, type Inventory, type Protection, type SessionObjets } from '../../engine/objets'

export const inventoryLive = readable<Inventory>(EMPTY_INVENTORY, (set) => {
  const sub = liveQuery(() => db.profile.get('me')).subscribe((p) => set({ ...EMPTY_INVENTORY, ...p?.objets }))
  return () => sub.unsubscribe()
})

export class ObjetsSession {
  s = $state<SessionObjets>({ ...NO_OBJETS })
  /** Dernière protection, pour le message sous la correction. */
  last = $state<Protection | undefined>(undefined)
  cap = $derived(gradeCap(this.s))

  async raiseShield(): Promise<boolean> {
    if (this.s.shield || !(await useObjet('bouclier'))) return false
    this.s = { ...this.s, shield: true }
    return true
  }

  async light(key: string): Promise<boolean> {
    if (this.s.lantern === key || !(await useObjet('lanterne'))) return false
    this.s = { ...this.s, lantern: key, usedLantern: true }
    return true
  }

  toggleFer() {
    this.s = { ...this.s, ferArmed: !this.s.ferArmed }
  }

  /** Une erreur : renvoie ce qui l'a protégée (le fer est retiré du sac à ce moment-là). */
  async miss(key: string): Promise<Protection | undefined> {
    const { by, next } = protect(this.s, key)
    if (by === 'fer' && !(await useObjet('fer'))) {
      this.s = { ...this.s, ferArmed: false }
      this.last = undefined
      return undefined
    }
    this.s = next
    this.last = by
    return by
  }

  reset() {
    this.s = { ...NO_OBJETS }
    this.last = undefined
  }
}

export const PROTECTION_TEXT: Record<Protection, string> = {
  bouclier: 'Le bouclier te protège : aucun cœur perdu.',
  lanterne: 'Lanterne : pas de cœur perdu sur cette question.',
  fer: 'Erreur annulée par le fer à cheval : aucun cœur perdu. La carte repart quand même en révision.',
}
