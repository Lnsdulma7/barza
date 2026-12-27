// Test de positionnement de la langue apprise : roumain (B1 à C1) ou anglais (A1 à B2).
import dataRo from '../../../content/placement/test-positionnement.json'
import dataEs from '../../../content/placement/test-positionnement.es.json'
import dataDe from '../../../content/placement/test-positionnement.de.json'
import dataIt from '../../../content/placement/test-positionnement.it.json'
import dataRu from '../../../content/placement/test-positionnement.ru.json'
import dataEn from '../../../content/placement/test-positionnement.en.json'
import { inUiLang, normalizePlacementTest, type Outcome, type PlacementTest } from '../../engine/placement'
import { getUiLang, type LangCode } from '../../engine/langs'

export function placementOf(lang: LangCode): PlacementTest {
  const test = lang === 'en' ? normalizePlacementTest(dataEn) : lang === 'es' ? normalizePlacementTest(dataEs) : lang === 'de' ? normalizePlacementTest(dataDe) : lang === 'it' ? normalizePlacementTest(dataIt) : lang === 'ru' ? normalizePlacementTest(dataRu) : (dataRo as unknown as PlacementTest)
  return inUiLang(test, getUiLang())
}

/** Réponses d'un test quitté en cours qui appartiennent au test de cette langue (les autres restent dans le profil, sans effet). */
export function pauseOf(lang: LangCode, answers: Record<string, Outcome> | undefined): Record<string, Outcome> {
  if (!answers) return {}
  const ids = new Set(placementOf(lang).blocks.flatMap((b) => b.questions.map((q) => q.id)))
  return Object.fromEntries(Object.entries(answers).filter(([id]) => ids.has(id)))
}
