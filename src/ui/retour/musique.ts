// Joue la musique de la scène « Le retour » au rythme de son horloge (Web Audio via ArriveeAudio, aucun fichier).
// La scène appelle `avance(t)` à chaque image et `saute(t)` quand un toucher la fait sauter à l'étape suivante.
import type { ArriveeAudio } from '../arrivee/audio'
import type { NoteRetour } from '../../engine/retour-musique'

/** Une note en retard de plus que cela (onglet endormi) n'est plus jouée. */
const RETARD_MAX = 0.35

export class MusiqueRetour {
  private i = 0

  constructor(private audio: ArriveeAudio, private notes: readonly NoteRetour[]) {}

  /** Joue les notes dont l'instant est passé depuis le dernier appel. */
  avance(t: number) {
    while (this.i < this.notes.length && this.notes[this.i].t <= t) {
      const n = this.notes[this.i++]
      if (n.t >= t - RETARD_MAX) this.jouer(n)
    }
  }

  /** La scène saute à l'instant `vers` : on repart de là, sans rejouer ce qu'on a passé. */
  saute(vers: number) {
    const k = this.notes.findIndex((n) => n.t >= vers - 1e-3)
    this.i = k < 0 ? this.notes.length : k
    this.avance(vers)
  }

  private jouer(n: NoteRetour) {
    const a = this.audio
    switch (n.voix) {
      case 'tambal': a.tambal(n.m!, 0, n.v); break
      case 'flute': a.flute(n.m!, 0, n.sec ?? 0.5, n.v); break
      case 'cloche': a.bell(n.m!, 0, n.v, 3.5, n.sec ?? 1.6); break
      case 'souffle': a.whoosh(0, n.sec ?? 0.5, n.v, 400, 2600); break
      case 'tambour': a.kick(0, n.v, 110); break
      case 'maracas': a.noise(0, 0.07, n.v, 'highpass', 6500, 0.6); break
    }
  }
}
