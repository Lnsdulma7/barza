// Quête de Barza (v0.17) : contenu et dialogues de défi côté interface.
import queteFile from '../../content/quete/quete.json'
import { apprendreBossOf, defiDialogue, type DefiBubble, type QueteFile } from '../engine/quete'

export const QUETE = queteFile as QueteFile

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
