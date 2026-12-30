// Les noms moldaves d'objets (« Iarnă », « Călător »…) n'ont de sens que dans le cours de roumain : ailleurs, ils
// s'affichent traduits dans la langue de l'interface (choix de Léo, 2026-12-30).
// À gauche, la clé habituelle ; à droite, celle qui la remplace dans `horsRoumain` quand on apprend une autre langue.
import { getTargetLang } from '../engine/langs'

const TITRES = ['Ucenic', 'Calator', 'Vorbaret', 'Povestitor', 'Gospodar']
const ACCESSOIRES = ['cozonac', 'fluier', 'batista', 'spice', 'martisor', 'caciula']
const EN_BOUTIQUE: Record<string, string> = { accCozonac: 'cozonac', accFluier: 'fluier', accBatista: 'batista', accSpice: 'spice' }

export const REMPLACEMENTS: Readonly<Record<string, string>> = {
  'catalogue.themeIarna.nom': 'iarna',
  'themeVara.nom': 'vara',
  'catalogue.timbreTambal.nom': 'tambal.nom',
  'catalogue.timbreTambal.desc': 'tambal.desc',
  'catalogue.accChapeau.desc': 'chapeauDesc',
  'catalogue.accGhiocel.desc': 'ghiocelDesc',
  'tenues.lilia.nom': 'tenueLilia',
  'tenues.nicu.nom': 'tenueNicu',
  'tenues.bunica.nom': 'tenueBunica',
  'vestiaire.slot.tenue_bunica': 'slotBunica',
  'cris.fluier.nom': 'criFluier',
  'exploitMoteur.caciula.nom': 'caciula.nom',
  'exploitMoteur.martisor.nom': 'martisor.nom',
  'exploitMoteur.martisorOrigine': 'martisorOrigine',
  'martisor.aria': 'martisorTitre',
  'martisor.titre': 'martisorTitre',
  'martisor.kicker': 'martisorKicker',
  ...Object.fromEntries(TITRES.flatMap((x) => [[`catalogue.titre${x}.nom`, x.toLowerCase()], [`catalogue.titre${x}.desc`, 'titreDesc']])),
  ...Object.fromEntries(ACCESSOIRES.flatMap((x) => [[`accessoires.${x}.nom`, `${x}.nom`], [`accessoires.${x}.avec`, `${x}.avec`]])),
  ...Object.fromEntries(Object.entries(EN_BOUTIQUE).map(([cle, x]) => [`catalogue.${cle}.nom`, `${x}.nom`])),
}

/** Clé à lire pour le cours en cours : inchangée en roumain, traduite ailleurs. */
export function cleSelonCours(key: string): string {
  const autre = REMPLACEMENTS[key]
  return autre && getTargetLang() !== 'ro' ? `horsRoumain.${autre}` : key
}
