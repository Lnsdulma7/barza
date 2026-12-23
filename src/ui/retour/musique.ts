// Joue la musique de la scène « Le retour » au rythme de son horloge (Web Audio via ArriveeAudio, aucun fichier).
// La scène appelle `avance(t)` à chaque image et `saute(t)` quand un toucher la fait sauter à l'étape suivante.
// Le son ne doit jamais arrêter l'image : une note qui échoue est simplement perdue.
// Le son se coupe avec la page (ArriveeAudio.stop : changement de page, app en arrière-plan) et ne reprend pas.
import type { ArriveeAudio } from '../arrivee/audio'
import type { NoteRetour } from '../../engine/retour-musique'

export class MusiqueRetour {
  private i = 0

  constructor(private audio: ArriveeAudio, private notes: readonly NoteRetour[]) {}

  /** Joue les notes dont l'instant est passé depuis le dernier appel. */
  avance(t: number) {
    while (this.i < this.notes.length && this.notes[this.i].t <= t) this.jouer(this.notes[this.i++])
  }

  /** La scène saute à l'instant `vers` : on repart de là, sans rejouer ce qu'on a passé. */
  saute(vers: number) {
    const k = this.notes.findIndex((n) => n.t >= vers - 1e-3)
    this.i = k < 0 ? this.notes.length : k
    this.avance(vers)
  }

  private jouer(n: NoteRetour) {
    const a = this.audio
    try {
      switch (n.voix) {
        case 'tambal': a.tambal(n.m, 0, n.v); break
        case 'flute': a.flute(n.m, 0, n.sec ?? 0.5, n.v); break
        case 'cloche': a.bell(n.m, 0, n.v, 3.5, n.sec ?? 1.6); break
        case 'souffle': a.whoosh(0, n.sec ?? 0.5, n.v, 400, 2600); break
      }
    } catch (err) {
      console.warn('Musique du retour : note perdue', err)
    }
  }
}
