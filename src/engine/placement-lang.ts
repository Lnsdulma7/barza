// Quelle langue un ancien résultat de test concerne-t-il ? Avant le rangement par langue, un seul `placement` servait à toutes.
// Le résultat garde des traces de son test : ids des blocs mesurés et libellés des compétences fortes/faibles.
import dataRo from '../../content/placement/test-positionnement.json'
import dataEn from '../../content/placement/test-positionnement.en.json'

const labels = (d: { skills: Record<string, Record<string, string>> }) => new Set(Object.values(d.skills).flatMap((l) => Object.values(l)))
const [roLabels, enLabels] = [labels(dataRo), labels(dataEn)]
const onlyIn = (a: Set<string>, b: Set<string>) => new Set([...a].filter((x) => !b.has(x)))
const ROUMAIN = onlyIn(roLabels, enLabels)
const ANGLAIS = onlyIn(enLabels, roLabels)

/** Blocs propres à chaque test : le roumain mesure les verbes, l'anglais les expressions (l'écoute anglaise est plus récente). */
const BLOCS_RO = ['verbes', 'ecoute']
const BLOCS_EN = ['expressions']

interface Trace { level: string; blocs?: { id: string }[]; strengths?: string[]; weaknesses?: string[]; skippedBlocks?: string[] }

/** 'ro' ou 'en' quand les traces le disent sans doute possible, sinon `undefined`. */
export function langOfPlacement(p: Trace): 'ro' | 'en' | undefined {
  const ids = [...(p.blocs ?? []).map((b) => b.id), ...(p.skippedBlocks ?? [])]
  const libelles = [...(p.strengths ?? []), ...(p.weaknesses ?? [])]
  const ro = ids.some((i) => BLOCS_RO.includes(i)) || libelles.some((l) => ROUMAIN.has(l))
  const en = ids.some((i) => BLOCS_EN.includes(i)) || libelles.some((l) => ANGLAIS.has(l))
  if (ro && !en) return 'ro'
  if (en && !ro) return 'en'
  return undefined
}
