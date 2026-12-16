// Boutique et vestiaire (2e temps des lei, v0.12.7). Logique pure, testée dans tests/boutique.test.ts.
// Prix VALIDÉS par Léo le 2026-12-10 (niveau « serré », environ 55 lei par jour en jouant normalement) :
// titre 150, accessoire 350, frise 500, timbre 700, thème 1 600, gel 300 (un seul acheté en réserve).
// Jamais de contenu d'apprentissage ni d'objet bonus de boss en vente (cartes validées).

import { BULLES, CADRES, CONFETTIS, CRIS_BOUTIQUE, DECORS, TENUES, THEME_VARA } from '../ui/cosmetiques'

export const CADRE_COULEURS = { brode: ['#EF6A5C', '#E9B872', '#17120F'], dore: ['#E9B872', '#f6d38a', '#17120F'], vigne: ['#3A6446', '#A9DDB0', '#17120F'] }
export const BULLE_COULEURS = { papier: ['#f6eee4', '#d9ccb8', '#24160f'], brodee: ['#2D2420', '#EF6A5C', '#F6EEE4'], bois: ['#6e452c', '#E9B872', '#F6EEE4'] }

export type Rayon = 'cigogne' | 'theme' | 'frise' | 'sons' | 'titre' | 'utile' | 'decor' | 'confettis' | 'allies' | 'cri' | 'cadre' | 'bulle'
export type Emplacement =
  | 'accessoire' | 'theme' | 'frise' | 'timbre' | 'titre'
  // Lot 20 (8 rayons, VALIDÉS le 2026-12-12) : décor d'accueil, confettis, cris, cadre, bulle, tenues des alliés.
  | 'decor' | 'confettis' | 'cri' | 'cadre' | 'bulle' | 'tenue_lilia' | 'tenue_nicu' | 'tenue_bunica'
/** Emplacements qui se portent ou se retirent (« Aucun » possible) ; les autres ont toujours un réglage de départ. */
export const OPTIONNELS: Emplacement[] = ['accessoire', 'titre', 'decor', 'confettis', 'cri', 'cadre', 'bulle', 'tenue_lilia', 'tenue_nicu', 'tenue_bunica']

export interface Objet {
  id: string
  rayon: Rayon
  /** Emplacement du vestiaire (absent pour le gel, consommable). */
  slot?: Emplacement
  /** Valeur portée : clé d'accessoire, de thème, de frise, de timbre, ou texte du titre. */
  value: string
  nom: string
  desc: string
  prix: number
  /** Icône pixel (assets/icones) ou nuancier pour les thèmes. */
  icone?: string
  nuancier?: string[]
  lang?: 'ro'
}

export const CATALOGUE: Objet[] = [
  { id: 'acc:chapeau', rayon: 'cigogne', slot: 'accessoire', value: 'chapeau', nom: 'Chapeau de paille', desc: 'Pour les étés à la campagne, chez bunica.', prix: 350, icone: 'chapeau' },
  { id: 'acc:lunettes', rayon: 'cigogne', slot: 'accessoire', value: 'lunettes', nom: 'Lunettes de soleil', desc: 'Pour la route du sud, vers Cahul.', prix: 350, icone: 'lunettes' },
  { id: 'acc:ghiocel', rayon: 'cigogne', slot: 'accessoire', value: 'ghiocel', nom: 'Perce-neige', desc: 'Ghiocel : première fleur du printemps, souvent offerte avec le mărțișor. Accroché au foulard.', prix: 350, icone: 'ghiocel' },
  { id: 'acc:cozonac', rayon: 'cigogne', slot: 'accessoire', value: 'cozonac', nom: 'Cozonac', desc: 'Une part de brioche marbrée, celle des fêtes.', prix: 350, icone: 'cozonac' },
  { id: 'theme:cricova', rayon: 'theme', slot: 'theme', value: 'cricova', nom: 'Nuit de Cricova', desc: 'Bordeaux des caves de Cricova et or du vin. Toute l’interface change de couleurs.', prix: 1600, nuancier: ['#1a0f14', '#5a1f33', '#d9b26a'] },
  { id: 'theme:iarna', rayon: 'theme', slot: 'theme', value: 'iarna', nom: 'Iarnă', desc: 'L’hiver moldave : bleu givre et neige. Toute l’interface change de couleurs.', prix: 1600, nuancier: ['#0f151b', '#25323d', '#8fcbea'] },
  { id: 'frise:vigne', rayon: 'frise', slot: 'frise', value: 'vigne', nom: 'Frise vigne', desc: 'Feuilles et grappes en point de croix.', prix: 500, icone: 'frise' },
  { id: 'frise:etoile', rayon: 'frise', slot: 'frise', value: 'etoile', nom: 'Frise étoile', desc: 'L’étoile à huit branches des tapis moldaves.', prix: 500, icone: 'frise' },
  { id: 'frise:epis', rayon: 'frise', slot: 'frise', value: 'epis', nom: 'Frise épis', desc: 'Épis de blé en chevrons.', prix: 500, icone: 'frise' },
  { id: 'timbre:tambal', rayon: 'sons', slot: 'timbre', value: 'tambal', nom: 'Sons Țambal', desc: 'Toutes les réponses jouées au țambal, le cymbalum des orchestres de mariage.', prix: 700, icone: 'notes' },
  { id: 'timbre:cloche', rayon: 'sons', slot: 'timbre', value: 'cloche', nom: 'Sons Clochette', desc: 'Toutes les réponses jouées sur des clochettes claires.', prix: 700, icone: 'notes' },
  { id: 'titre:ucenic', rayon: 'titre', slot: 'titre', value: 'Ucenic', nom: '« Ucenic »', desc: 'Apprenti : sous ton nom dans le profil.', prix: 150, icone: 'titre', lang: 'ro' },
  { id: 'titre:calator', rayon: 'titre', slot: 'titre', value: 'Călător', nom: '« Călător »', desc: 'Voyageur : sous ton nom dans le profil.', prix: 150, icone: 'titre', lang: 'ro' },
  { id: 'titre:vorbaret', rayon: 'titre', slot: 'titre', value: 'Vorbăreț', nom: '« Vorbăreț »', desc: 'Bavard : sous ton nom dans le profil.', prix: 150, icone: 'titre', lang: 'ro' },
  { id: 'titre:povestitor', rayon: 'titre', slot: 'titre', value: 'Povestitor', nom: '« Povestitor »', desc: 'Conteur : sous ton nom dans le profil.', prix: 150, icone: 'titre', lang: 'ro' },
  { id: 'titre:gospodar', rayon: 'titre', slot: 'titre', value: 'Gospodar', nom: '« Gospodar »', desc: 'Bon maître de maison : sous ton nom dans le profil.', prix: 150, icone: 'titre', lang: 'ro' },
  // Lot 20 : accessoires de Barza en plus (350).
  { id: 'acc:fluier', rayon: 'cigogne', slot: 'accessoire', value: 'fluier', nom: 'Fluier', desc: 'La flûte de berger des collines, tenue devant le corps.', prix: 350, icone: 'fluier' },
  { id: 'acc:batista', rayon: 'cigogne', slot: 'accessoire', value: 'batista', nom: 'Batistă brodée', desc: 'Un mouchoir brodé au point de croix, glissé sous l’aile.', prix: 350, icone: 'batista' },
  { id: 'acc:spice', rayon: 'cigogne', slot: 'accessoire', value: 'spice', nom: 'Coroniță d’épis', desc: 'Une couronne d’épis de blé, comme à la moisson.', prix: 350, icone: 'spice' },
  { id: 'theme:vara', rayon: 'theme', slot: 'theme', value: 'vara', nom: THEME_VARA.nom, desc: THEME_VARA.desc, prix: 1600, nuancier: THEME_VARA.nuancier },
  ...(['cricova', 'soroca', 'orhei'] as const).map((d): Objet => ({ id: `decor:${d}`, rayon: 'decor', slot: 'decor', value: d, nom: DECORS[d].nom, desc: `${DECORS[d].desc} Derrière Barza, sur l’accueil.`, prix: 800, icone: `decor-${d}` })),
  ...(['pommier', 'raisin', 'flocons'] as const).map((c): Objet => ({ id: `confettis:${c}`, rayon: 'confettis', slot: 'confettis', value: c, nom: CONFETTIS[c].nom, desc: CONFETTIS[c].desc, prix: 450, nuancier: CONFETTIS[c].couleurs.slice(0, 3) })),
  ...(['lilia', 'nicu', 'bunica'] as const).map((a): Objet => ({ id: `tenue:${a}`, rayon: 'allies', slot: `tenue_${a}` as Emplacement, value: a, nom: TENUES[a].nom, desc: `${TENUES[a].desc} Visible dans toutes les scènes.`, prix: 600, icone: a === 'lilia' ? 'ie' : a === 'nicu' ? 'caciula' : 'tenue' })),
  ...(['rafale', 'fluier', 'trille'] as const).map((c): Objet => ({ id: `cri:${c}`, rayon: 'cri', slot: 'cri', value: c, nom: CRIS_BOUTIQUE[c].nom, desc: `${CRIS_BOUTIQUE[c].desc} Quand tu touches Barza.`, prix: 400, icone: c === 'rafale' ? 'notes' : 'fluier' })),
  ...(['brode', 'dore', 'vigne'] as const).map((c): Objet => ({ id: `cadre:${c}`, rayon: 'cadre', slot: 'cadre', value: c, nom: CADRES[c].nom, desc: CADRES[c].desc, prix: 300, nuancier: CADRE_COULEURS[c] })),
  ...(['papier', 'brodee', 'bois'] as const).map((b): Objet => ({ id: `bulle:${b}`, rayon: 'bulle', slot: 'bulle', value: b, nom: BULLES[b].nom, desc: `${BULLES[b].desc} Pour les messages de Barza.`, prix: 250, nuancier: BULLE_COULEURS[b] })),
  { id: 'gel', rayon: 'utile', value: 'gel', nom: 'Gel de série', desc: 'Protège ta série un jour où tu ne peux pas jouer, après les gels gagnés. Un seul acheté en réserve.', prix: 300, icone: 'gel' },
]

export const BY_ID = new Map(CATALOGUE.map((o) => [o.id, o]))

/** Ce que porte la cigogne et l'app au départ (gratuit). */
export const DEFAULT_LOOK = { theme: 'broderie', frise: 'damier', timbre: 'bois' }

export const SALE_PCT = 20

/** Hachage simple et stable d'une chaîne (choix de la vente du jour). */
function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Vente du jour : un objet pas encore acquis, −20 %, qui change chaque jour (ni thème ni gel). */
export function saleOfDay(day: string, owned: Set<string>): Objet | undefined {
  const pool = CATALOGUE.filter((o) => o.rayon !== 'theme' && o.rayon !== 'utile' && !owned.has(o.id))
  return pool.length ? pool[hash(day) % pool.length] : undefined
}

export function priceOf(o: Objet, sale?: Objet): number {
  return sale && sale.id === o.id ? Math.round((o.prix * (100 - SALE_PCT)) / 100 / 10) * 10 : o.prix
}

export type BuyCheck = { ok: true; price: number } | { ok: false; why: 'possede' | 'solde' | 'reserve'; missing?: number; price: number }

/** Peut-on acheter cet objet ? `gelReserve` : gels achetés pas encore utilisés. */
export function canBuy(o: Objet, balance: number, owned: Set<string>, gelReserve: number, sale?: Objet): BuyCheck {
  const price = priceOf(o, sale)
  if (o.id === 'gel' ? gelReserve >= 1 : owned.has(o.id)) return { ok: false, why: o.id === 'gel' ? 'reserve' : 'possede', price }
  if (balance < price) return { ok: false, why: 'solde', missing: price - balance, price }
  return { ok: true, price }
}

/** Jours estimés pour réunir `missing` lei au rythme habituel (moyenne des 7 derniers jours, 55 par défaut). */
export function daysToEarn(missing: number, perDay: number): number {
  return Math.max(1, Math.ceil(missing / Math.max(10, perDay || 55)))
}
