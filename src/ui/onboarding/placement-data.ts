// Test de positionnement de la langue apprise : roumain (B1 à C1), autres langues (A1 à B2).
// Un fichier par langue, chargé à la demande : ajouter une langue = ajouter son fichier, sans toucher au code ni alourdir le démarrage.
const FICHIERS = import.meta.glob<unknown>('../../../content/placement/test-positionnement*.json', { import: 'default' })
import { inUiLang, normalizePlacementTest, type Outcome, type PlacementTest } from '../../engine/placement'
import { getUiLang, type LangCode } from '../../engine/langs'

const fichier = (lang: LangCode) => FICHIERS[`../../../content/placement/test-positionnement${lang === 'ro' ? '' : `.${lang}`}.json`]

/** Une langue sans test (le français) garde celui du roumain, comme avant. */
export async function placementOf(lang: LangCode): Promise<PlacementTest> {
  const charge = fichier(lang) ?? fichier('ro')
  const data = await charge()
  const test = lang !== 'ro' && fichier(lang) ? normalizePlacementTest(data) : (data as unknown as PlacementTest)
  return inUiLang(test, getUiLang())
}

/** Réponses d'un test quitté en cours qui appartiennent au test de cette langue (les autres restent dans le profil, sans effet). */
export async function pauseOf(lang: LangCode, answers: Record<string, Outcome> | undefined): Promise<Record<string, Outcome>> {
  if (!answers) return {}
  const ids = new Set((await placementOf(lang)).blocks.flatMap((b) => b.questions.map((q) => q.id)))
  return Object.fromEntries(Object.entries(answers).filter(([id]) => ids.has(id)))
}
