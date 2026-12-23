// Musique de la scène « Le retour » : une courte mélodie calée sur le déroulé (src/ui/retour/deroule.ts).
// Pur : donne la liste des notes avec leur instant sur l'horloge de la scène ; ui/retour/musique.ts les joue (Web Audio, aucun fichier).
// Choisie parmi trois propositions (Retrouvailles, Berceuse, Petite hora) par Léo le 2026-12-23.
// Un battement d'ailes de Barza (« ravi ») dure une demi-seconde : la mélodie suit cette grille, comme le déroulé.
import { DEPLIAGE, ECART_MOTS, RETARD_LISTE, type DerouleRetour } from '../ui/retour/deroule'

export type VoixRetour = 'tambal' | 'flute' | 'cloche'

/** Une note : `t` en secondes sur l'horloge de la scène, `m` note MIDI, `sec` durée (flûte, souffle) ou résonance (cloche). */
export type NoteRetour = { t: number; v: number; sec?: number } & ({ voix: VoixRetour; m: number } | { voix: 'souffle'; m?: undefined })

/** Battement d'ailes de Barza, en secondes : la demi-boucle de « ravi » (déroulé.ts), vérifié par les tests. */
export const BATTEMENT = 0.5

const note = (t: number, voix: VoixRetour, m: number, v: number, sec?: number): NoteRetour => ({ t, voix, m, v, sec })
const souffle = (t: number, v: number, sec: number): NoteRetour => ({ t, voix: 'souffle', v, sec })
const trier = (notes: NoteRetour[]) => notes.sort((a, b) => a.t - b.t)

/** Repères communs : l'atterrissage, la fin de la phrase « ravi » et, après, les mots. */
function reperes(d: DerouleRetour) {
  const pose = d.bulles[0] + 0.12
  const [, deux] = d.bulles
  return { pose, deux, temps: Math.max(3, Math.round((deux - pose) / BATTEMENT)), liste: d.liste }
}

/** Instant où le dernier mot a fini de se déplier. */
const finMots = (d: DerouleRetour, mots: number) => d.liste + RETARD_LISTE + Math.max(0, mots - 1) * ECART_MOTS + DEPLIAGE

/** Gamme pentatonique : le i-ième degré à partir de `base` (monte d'une octave tous les 5 degrés). */
const penta = (base: number, i: number) => base + [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 5)

/** « Retrouvailles » (choisie par Léo le 2026-12-23) : țambal et clochettes, ré majeur, vif et chaleureux. */
export function composerRetour(d: DerouleRetour, mots: number): NoteRetour[] {
  const { pose, deux, temps, liste } = reperes(d)
  const n: NoteRetour[] = [
    // Il attend : deux notes graves, seules.
    note(0.2, 'tambal', 50, 0.3), note(0.9, 'tambal', 57, 0.22),
    // Il nous entend : un petit sursaut qui monte.
    note(d.entend, 'tambal', 69, 0.4), note(d.entend + 0.09, 'tambal', 74, 0.46), note(d.entend + 0.1, 'cloche', 93, 0.07, 1.2),
    // Il tourne la tête : trois notes qui montent, une flûte qui gonfle.
    note(d.tourne + 0.1, 'tambal', 66, 0.34), note(d.tourne + 0.4, 'tambal', 69, 0.38), note(d.tourne + 0.65, 'tambal', 71, 0.4),
    note(d.tourne + 0.68, 'flute', 74, 0.11, 0.55),
    // Il pivote d'un bond.
    souffle(d.pivote, 0.1, 0.55),
    // Il retombe face à nous : l'accord de joie, puis « Content de te revoir ! ».
    note(pose, 'tambal', 62, 0.42), note(pose + 0.005, 'tambal', 69, 0.34), note(pose + 0.01, 'tambal', 74, 0.36),
    note(pose + 0.02, 'cloche', 86, 0.12, 1.8), note(pose + 0.05, 'cloche', 93, 0.07, 1.4),
    note(pose + 0.25, 'tambal', 78, 0.42), note(pose + 0.5, 'tambal', 81, 0.5), note(pose + 0.75, 'tambal', 83, 0.46),
    note(pose + 1, 'tambal', 81, 0.5), note(pose + 1, 'cloche', 86, 0.1, 1.8), note(pose + 1.25, 'tambal', 76, 0.3),
    // Sous la phrase, la basse suit les battements d'ailes.
    note(pose, 'tambal', 50, 0.3), note(pose + 0.5, 'tambal', 57, 0.24), note(pose + 1, 'tambal', 50, 0.26),
  ]
  // Si la première bulle dure plus longtemps, la basse continue en douceur jusqu'à la deuxième.
  for (let k = 3; k < temps; k++) n.push(note(pose + k * BATTEMENT, 'tambal', k % 2 ? 57 : 50, 0.2))
  // « On reprend en douceur » : arpèges lents ré, sol, la, et une flûte au-dessus.
  const arpege = (t: number, ms: number[], pas: number, v: number) => ms.forEach((m, i) => n.push(note(t + i * pas, 'tambal', m, v)))
  arpege(deux, [62, 69, 74, 78], 0.2, 0.3)
  arpege(deux + 1, [67, 71, 74, 79], 0.13, 0.28)
  arpege(deux + 1.5, [69, 73, 76], 0.12, 0.27)
  n.push(note(deux + 0.1, 'flute', 78, 0.12, 0.85), note(deux + 1, 'flute', 79, 0.1, 0.45), note(deux + 1.5, 'flute', 76, 0.11, 0.5))
  // Les mots se déplient : une note par étiquette, qui monte.
  for (let i = 0; i < mots; i++) n.push(note(liste + RETARD_LISTE + i * ECART_MOTS, 'tambal', penta(74, i), 0.36 + 0.02 * Math.min(i, 4)))
  // Le bouton : l'accord de ré s'ouvre et résonne.
  if (mots) n.push(note(finMots(d, mots), 'cloche', 86, 0.08, 1.6))
  n.push(note(d.bouton, 'tambal', 62, 0.32), note(d.bouton + 0.01, 'tambal', 69, 0.26), note(d.bouton + 0.02, 'tambal', 74, 0.28))
  n.push(note(d.bouton + 0.03, 'cloche', 86, 0.11, 2), note(d.bouton + 0.1, 'cloche', 90, 0.07, 1.8), note(d.bouton + 0.16, 'cloche', 93, 0.06, 1.6))
  return trier(n)
}
