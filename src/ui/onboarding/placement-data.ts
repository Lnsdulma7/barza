// Test de positionnement de la langue apprise : roumain (B1 à C1) ou anglais (A1 à B2).
import dataRo from '../../../content/placement/test-positionnement.json'
import dataEn from '../../../content/placement/test-positionnement.en.json'
import { normalizePlacementTest, type Outcome, type PlacementTest } from '../../engine/placement'
import type { LangCode } from '../../engine/langs'

export function placementOf(lang: LangCode): PlacementTest {
  return lang === 'en' ? normalizePlacementTest(dataEn) : (dataRo as unknown as PlacementTest)
}

/** Réponses d'un test quitté en cours qui appartiennent au test de cette langue (les autres restent dans le profil, sans effet). */
export function pauseOf(lang: LangCode, answers: Record<string, Outcome> | undefined): Record<string, Outcome> {
  if (!answers) return {}
  const ids = new Set(placementOf(lang).blocks.flatMap((b) => b.questions.map((q) => q.id)))
  return Object.fromEntries(Object.entries(answers).filter(([id]) => ids.has(id)))
}
