// « Hora de noce » (choix de Léo le 2026-12-18) : la musique de fête d'un achat cher, ~3 s, sol majeur, 152 bpm.
// Partition en données (temps en secondes depuis le départ) : țambal (mélodie), bois (basse), accordéon (accords),
// grosse caisse, tambourin et clochettes de fin. La synthèse est dans ui/boutique/achat-sons.ts.
export type Evt =
  | { k: 'tambal'; m: number; t: number; v: number; len: number }
  | { k: 'bois'; m: number; t: number; v: number }
  | { k: 'accordeon'; ms: number[]; t: number; d: number; v: number }
  | { k: 'kick'; t: number; v: number }
  | { k: 'tamb'; t: number; v: number }
  | { k: 'bell'; m: number; t: number; v: number }

export const HORA_BPM = 152
const E = 60 / HORA_BPM / 2
/** Croches avant l'accord final : version courte (~3 s), demandée par Léo le 2026-12-19. */
const STEPS = 10

const MELODIE = [79, 83, 86, 83, 81, 79, 81, 83, 84, 83, 81, 79, 78, 81, 79, 74, 79, 83, 86, 91, 88, 86, 84, 83, 81, 83, 81, 78, 79]
const ACCORDS: [number, number[]][] = [[55, [67, 71, 74]], [55, [67, 71, 74]], [50, [66, 69, 72]], [55, [67, 71, 74]], [48, [64, 67, 72]], [50, [66, 69, 72]], [55, [67, 71, 74]]]

export function horaNoce(): { events: Evt[]; ms: number } {
  const ev: Evt[] = []
  MELODIE.slice(0, STEPS).forEach((m, i) => ev.push({ k: 'tambal', m, t: i * E, v: i % 4 === 0 ? 0.42 : 0.3, len: 0.6 }))
  ACCORDS.forEach(([b, ch], k) => {
    const t = k * 4 * E
    for (let q = 0; q < 2; q++) {
      if (t + E + q * 2 * E >= STEPS * E) continue
      ev.push({ k: 'bois', m: b - 12 + (q ? 7 : 0), t: t + q * 2 * E, v: 0.4 })
      ev.push({ k: 'accordeon', ms: ch, t: t + E + q * 2 * E, d: E * 0.8, v: 0.06 })
    }
  })
  for (let i = 0; i < STEPS; i++) {
    if (i % 2 === 0) ev.push({ k: 'kick', t: i * E, v: 0.45 })
    ev.push({ k: 'tamb', t: i * E + E * 0.5, v: 0.08 })
  }
  const tf = STEPS * E
  ev.push({ k: 'accordeon', ms: [67, 71, 74, 79], t: tf, d: 1.1, v: 0.07 }, { k: 'tambal', m: 91, t: tf, v: 0.45, len: 1.2 }, { k: 'tambal', m: 79, t: tf, v: 0.4, len: 1.2 }, { k: 'kick', t: tf, v: 0.6 })
  ;[0, 4, 7, 12].forEach((s, i) => ev.push({ k: 'bell', m: 91 + s, t: tf + 0.1 + i * 0.08, v: 0.08 }))
  return { events: ev, ms: Math.round(tf * 1000 + 1100) }
}
