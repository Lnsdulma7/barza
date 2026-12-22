// Quête de Barza (v0.17) : contenu et dialogues de défi côté interface.
import queteFile from '../../content/quete/quete.json'
import queteEn from '../../content/quete/quete.en.json'
import { apprendreBossOf, defiDialogue, normalizeQuete, type DefiBubble, type QueteFile } from '../engine/quete'
import type { LangCode } from '../engine/langs'

export const QUETE = queteFile as QueteFile
export const QUETE_EN = normalizeQuete(queteEn)

/** Quête du monde de la langue apprise (roumain par défaut). Pas encore branchée aux écrans : le voyage anglais vient ensuite. */
export const queteOf = (lang: LangCode): QueteFile => (lang === 'en' ? QUETE_EN : QUETE)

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
