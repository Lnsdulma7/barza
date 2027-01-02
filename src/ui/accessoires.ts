import { NOUVEAUX_ACCESSOIRES } from './cosmetiques'
import { ZONES } from './accessoires-origami/zones'
import { lazyFields, msg } from '../i18n/lazy'

// Accessoires de la cigogne. Un seul porté à la fois.
// Dessins origami (charte du 2026-12-18) générés par scripts/origami/gen.mjs, posés dans le repère de Barza (viewBox -2 8 80 80).
export type Accessoire = 'fluier' | 'batista' | 'spice' | 'sac' | 'chapeau' | 'lunettes' | 'ghiocel' | 'cozonac' | 'martisor' | 'caciula' | 'couronne' | 'raisin' | 'toque'
  | 'casquette' | 'bonnet' | 'houx' | 'chene' | 'tasse' | 'marron'
  | 'hautdeforme' | 'txapela' | 'suroit' | 'eventail' | 'churros' | 'guitare'
  | 'grelots' | 'chapeauplume' | 'casquevelo' | 'bretzel' | 'coucou' | 'oreiller'
  | 'arlequin' | 'couronneroses' | 'plongee' | 'glace' | 'moka' | 'tambourin'
  | 'kokochnik' | 'bonnetarina' | 'besicles' | 'samovar' | 'plumefeu' | 'accordeon'
  | 'bonnetnain' | 'casquemineur' | 'nenuphars' | 'obwarzanki' | 'neon' | 'navet'
  | 'vinok' | 'bryl' | 'kapelyukh' | 'jumelles' | 'gerdan' | 'knyha'
  | 'olivier' | 'casquegrimpe' | 'kasketo' | 'lyra' | 'tagari' | 'glitsa' | 'kilemba' | 'kofialapwani' | 'kofia' | 'dau' | 'ardoise' | 'jumellesamina' | 'feuilletanuki' | 'poulpe' | 'bobterrain' | 'clocheours' | 'matcha' | 'kamishibai' | 'gat' | 'gyulmoja' | 'hogeon' | 'buchae' | 'norigae' | 'janggu'
  | 'hutoumao' | 'bob' | 'bonnetnuages' | 'lanterne' | 'eventailpliant' | 'parapluie'

const BASE: Record<Exclude<Accessoire, 'fluier' | 'batista' | 'spice' | 'casquette' | 'bonnet' | 'houx' | 'chene' | 'tasse' | 'marron' | 'hautdeforme' | 'txapela' | 'suroit' | 'eventail' | 'churros' | 'guitare' | 'grelots' | 'chapeauplume' | 'casquevelo' | 'bretzel' | 'coucou' | 'oreiller' | 'arlequin' | 'couronneroses' | 'plongee' | 'glace' | 'moka' | 'tambourin' | 'kokochnik' | 'bonnetarina' | 'besicles' | 'samovar' | 'plumefeu' | 'accordeon' | 'bonnetnain' | 'casquemineur' | 'nenuphars' | 'obwarzanki' | 'neon' | 'navet' | 'vinok' | 'bryl' | 'kapelyukh' | 'jumelles' | 'gerdan' | 'knyha' | 'olivier' | 'casquegrimpe' | 'kasketo' | 'lyra' | 'tagari' | 'glitsa' | 'kilemba' | 'kofialapwani' | 'kofia' | 'dau' | 'ardoise' | 'jumellesamina' | 'feuilletanuki' | 'poulpe' | 'bobterrain' | 'clocheours' | 'matcha' | 'kamishibai' | 'hutoumao' | 'bob' | 'bonnetnuages' | 'lanterne' | 'eventailpliant' | 'parapluie' | 'gat' | 'gyulmoja' | 'hogeon' | 'buchae' | 'norigae' | 'janggu'>, { nom: string; avec?: string }> = {
  sac: lazyFields({}, { nom: () => msg('accessoires.sac.nom'), avec: () => undefined }),
  chapeau: lazyFields({}, { nom: () => msg('accessoires.chapeau.nom'), avec: () => msg('accessoires.chapeau.avec') }),
  lunettes: lazyFields({}, { nom: () => msg('accessoires.lunettes.nom'), avec: () => msg('accessoires.lunettes.avec') }),
  ghiocel: lazyFields({}, { nom: () => msg('accessoires.ghiocel.nom'), avec: () => msg('accessoires.ghiocel.avec') }),
  cozonac: lazyFields({}, { nom: () => msg('accessoires.cozonac.nom'), avec: () => msg('accessoires.cozonac.avec') }),
  martisor: lazyFields({}, { nom: () => msg('accessoires.martisor.nom'), avec: () => msg('accessoires.martisor.avec') }),
  caciula: lazyFields({}, { nom: () => msg('accessoires.caciula.nom'), avec: () => msg('accessoires.caciula.avec') }),
  couronne: lazyFields({}, { nom: () => msg('accessoires.couronne.nom'), avec: () => msg('accessoires.couronne.avec') }),
  raisin: lazyFields({}, { nom: () => msg('accessoires.raisin.nom'), avec: () => msg('accessoires.raisin.avec') }),
  toque: lazyFields({}, { nom: () => msg('accessoires.toque.nom'), avec: () => msg('accessoires.toque.avec') }),
}

/** Accessoires de la boutique du lot 20 (fluier, batistă, coroniță d'épis) en plus de ceux du départ. */
const NOMS: Record<Accessoire, { nom: string; avec?: string }> = { ...BASE, ...NOUVEAUX_ACCESSOIRES }
export const ACCESSOIRES = Object.fromEntries(
  (Object.keys(NOMS) as Accessoire[]).map((k) => [k, lazyFields({}, { nom: () => NOMS[k].nom, avec: () => NOMS[k].avec })]),
) as Record<Accessoire, { nom: string; avec?: string }>

const calques = import.meta.glob<string>('./accessoires-origami/calques/*.ts', { import: 'default' })
const enCache = new Map<string, string>()

/** Dessin d'un accessoire. Chaque dessin est un petit fichier chargé à la demande : seul l'accessoire porté pèse au démarrage. */
export async function chargerCalque(acc: string): Promise<string | undefined> {
  const cle = `./accessoires-origami/calques/${acc}.ts`
  if (!(cle in calques)) return undefined
  const connu = enCache.get(acc)
  if (connu !== undefined) return connu
  const dessin = await calques[cle]()
  enCache.set(acc, dessin)
  return dessin
}

/** Dessin déjà chargé (sinon undefined) : permet d'afficher tout de suite un accessoire déjà vu. */
export function calqueEnCache(acc: string | undefined): string | undefined {
  return acc ? enCache.get(acc) : undefined
}

/** Pose l'accessoire sur un dessin de Barza, là où il suit sa tête ou son corps (repères laissés par scripts/origami/src/barza/). */
export function withAccessory(svg: string, acc?: string, calque?: string): string {
  if (!acc || !calque || !(acc in ZONES)) return svg
  const zone = ZONES[acc as Accessoire]
  const base = zone === 'coiffe' ? svg.replace('<g class="tuft"', '<g class="tuft" display="none"') : svg
  return base.replace(zone === 'corps' ? '<!--ACC-CORPS-->' : '<!--ACC-TETE-->', calque)
}
