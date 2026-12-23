// Test de positionnement de la langue apprise : roumain (B1 à C1) ou anglais (A1 à B2).
import dataRo from '../../../content/placement/test-positionnement.json'
import dataEn from '../../../content/placement/test-positionnement.en.json'
import { normalizePlacementTest, type PlacementTest } from '../../engine/placement'
import type { LangCode } from '../../engine/langs'

export function placementOf(lang: LangCode): PlacementTest {
  return lang === 'en' ? normalizePlacementTest(dataEn) : (dataRo as unknown as PlacementTest)
}
