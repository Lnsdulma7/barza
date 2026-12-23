// Joue la partition de la scène d'intro au passage de l'horloge, selon l'interrupteur « Sons ».
// Dans un navigateur, le son n'est permis qu'après un premier toucher : tout ce qui précède reste muet, sans retard ensuite.
import { motifCoupable, unlockAudio } from '../sfx'
import type { Repere } from './sons'

export class Orchestre {
  private suivant = 0
  private ferme = false
  /** Change à chaque toucher : un son encore en préparation à ce moment-là est abandonné. */
  private passage = 0
  private taireMelodie = () => {}
  private bruitages: (() => void)[] = []

  constructor(private partition: readonly Repere[]) {}

  /** L'horloge est arrivée à `t` ; `saut` : un toucher a passé des plans, leurs sons s'arrêtent ou sont oubliés. */
  avancer(t: number, saut = false): void {
    if (saut) this.taire()
    while (this.suivant < this.partition.length && this.partition[this.suivant].at <= t) {
      const repere = this.partition[this.suivant++]
      if (!saut || repere.at === t) void this.jouer(repere)
    }
  }

  /** Tout s'arrête en douceur (la scène se ferme). */
  fermer(): void {
    this.ferme = true
    this.taire()
  }

  private taire(): void {
    this.passage++
    this.taireMelodie()
    for (const taire of this.bruitages) taire()
    this.bruitages = []
  }

  private async jouer({ voix, motif }: Repere): Promise<void> {
    const passage = this.passage
    const depasse = () => this.ferme || passage !== this.passage
    try {
      if (!(await unlockAudio()) || depasse()) return
      const taire = await motifCoupable(motif)
      if (depasse()) {
        taire()
      } else if (voix === 'melodie') {
        this.taireMelodie()
        this.taireMelodie = taire
      } else {
        this.bruitages.push(taire)
      }
    } catch {
      // Audio ou réglages indisponibles : on reste silencieux.
    }
  }
}
