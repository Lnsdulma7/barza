// Noms propres d'un monde dans la langue d'interface : boss russes et polonais (« Le Chat savant », « The Learned Cat »),
// étapes italiennes, russes et polonaises (« Cracovie », « Krakau »), alliés russes (« Timofeï », « Timofey »).
// Les noms absents du catalogue restent tels qu'ils sont écrits dans le contenu (« Till Eulenspiegel », « Bremen »).
import { nomsAllies, nomsBoss, nomsEtapes } from '../i18n/fr/nomsMonde'
import { lazyFields, msg } from '../i18n/lazy'
import type { VoyageFile } from './journey'
import type { QueteFile } from './quete'

const lecteur = (catalogue: object, prefixe: string) => (id: string, origine: string): string =>
  id in catalogue ? msg(`${prefixe}.${id}`) : origine

export const nomBoss = lecteur(nomsBoss, 'nomsBoss')
export const nomEtape = lecteur(nomsEtapes, 'nomsEtapes')
export const nomAllie = lecteur(nomsAllies, 'nomsAllies')

/** Le même objet, dont le nom est lu dans la langue d'interface à chaque accès. */
const nommer = (lire: typeof nomBoss) => <T extends { id: string; name: string }>(x: T): T => lazyFields(x, { name: () => lire(x.id, x.name) })
export const bossNomme = nommer(nomBoss)
const etapeNommee = nommer(nomEtape)
const allieNomme = nommer(nomAllie)

/** La quête, avec les noms de ses boss dans la langue d'interface. */
export const queteAvecNoms = (q: QueteFile): QueteFile => ({
  ...q,
  cities: q.cities.map((c) => ({ ...c, superBoss: bossNomme(c.superBoss), apprendreBoss: bossNomme(c.apprendreBoss) })),
})

/** Le voyage, avec les noms de ses étapes, de leurs boss et de ses alliés dans la langue d'interface. */
export const voyageAvecNoms = (v: VoyageFile): VoyageFile => ({
  ...v,
  stages: v.stages.map((s) => etapeNommee({ ...s, boss: bossNomme(s.boss) })),
  allies: v.allies.map((a) => allieNomme(a)),
})
