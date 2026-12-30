// Test de positionnement de la langue apprise : roumain (B1 à C1), autres langues (A1 à B2).
import dataRo from '../../../content/placement/test-positionnement.json'
import dataEs from '../../../content/placement/test-positionnement.es.json'
import dataDe from '../../../content/placement/test-positionnement.de.json'
import dataIt from '../../../content/placement/test-positionnement.it.json'
import dataRu from '../../../content/placement/test-positionnement.ru.json'
import dataPl from '../../../content/placement/test-positionnement.pl.json'
import dataUk from '../../../content/placement/test-positionnement.uk.json'
import dataEn from '../../../content/placement/test-positionnement.en.json'
import { inUiLang, normalizePlacementTest, type Outcome, type PlacementTest } from '../../engine/placement'
import { getUiLang, type LangCode } from '../../engine/langs'

const DATA: Partial<Record<LangCode, unknown>> = { en: dataEn, es: dataEs, de: dataDe, it: dataIt, ru: dataRu, pl: dataPl, uk: dataUk }

/** Une langue sans test (le français) garde celui du roumain, comme avant. */
export function placementOf(lang: LangCode): PlacementTest {
  const data = DATA[lang]
  const test = data ? normalizePlacementTest(data) : (dataRo as unknown as PlacementTest)
  return inUiLang(test, getUiLang())
}

/** Réponses d'un test quitté en cours qui appartiennent au test de cette langue (les autres restent dans le profil, sans effet). */
export function pauseOf(lang: LangCode, answers: Record<string, Outcome> | undefined): Record<string, Outcome> {
  if (!answers) return {}
  const ids = new Set(placementOf(lang).blocks.flatMap((b) => b.questions.map((q) => q.id)))
  return Object.fromEntries(Object.entries(answers).filter(([id]) => ids.has(id)))
}
