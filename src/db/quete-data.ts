// Quête de Barza (v0.17) : contenu et dialogues de défi côté interface.
import { apprendreBossOf, defiDialogue, type DefiBubble, type QueteFile } from '../engine/quete'
import { QUETE_EN, queteOfLang, WORLD_QUETE } from './world'

/** Quête du monde de la langue apprise au démarrage (roumain par défaut). */
export const QUETE: QueteFile = WORLD_QUETE
export { QUETE_EN }
export const queteOf = queteOfLang

/** Dialogue de défi d'un boss d'Apprendre : ses propres répliques s'il est de la quête, sinon sa réplique d'intro. */
export function apprendreBubbles(bossId: string, intro: { ro: string; fr: string }, replay: boolean): DefiBubble[] {
  const city = apprendreBossOf(QUETE, bossId)
  if (city) return defiDialogue(QUETE, city.apprendreBoss, replay)
  return [
    { who: 'boss', ...intro },
    { who: 'barza', ...QUETE.story.defiBarza },
    { who: 'boss', ...QUETE.story.defiBoss },
  ]
}
