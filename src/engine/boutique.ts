// Boutique et vestiaire (2e temps des lei, v0.12.7). Logique pure, testée dans tests/boutique.test.ts.
// Prix VALIDÉS par Léo le 2026-12-10 (niveau « serré », environ 55 lei par jour en jouant normalement) :
// titre 150, accessoire 350, frise 500, timbre 700, thème 1 600, gel 300 (un seul acheté en réserve).
// Jamais de contenu d'apprentissage ni d'objet bonus de boss en vente (cartes validées).

import { BULLES, CADRES, CONFETTIS, CRIS_BOUTIQUE, TENUES, THEME_VARA } from '../ui/cosmetiques'
import { lazyFields, msg } from '../i18n/lazy'
import { BOOT_TARGET_LANG, getTargetLang, quoted } from './langs'

export const CADRE_COULEURS = { brode: ['#EF6A5C', '#E9B872', '#17120F'], dore: ['#E9B872', '#f6d38a', '#17120F'], vigne: ['#3A6446', '#A9DDB0', '#17120F'] }
export const BULLE_COULEURS = { papier: ['#f6eee4', '#d9ccb8', '#24160f'], brodee: ['#2D2420', '#EF6A5C', '#F6EEE4'], bois: ['#6e452c', '#E9B872', '#F6EEE4'] }

export type Rayon = 'cigogne' | 'theme' | 'frise' | 'sons' | 'titre' | 'utile' | 'confettis' | 'allies' | 'cri' | 'cadre' | 'bulle'
export type Emplacement =
  | 'accessoire' | 'theme' | 'frise' | 'timbre' | 'titre'
  // Lot 20 (VALIDÉ le 2026-12-12) : confettis, cris, cadre, bulle, tenues des alliés. Les décors d'accueil ont été retirés (2026-12-16).
  | 'confettis' | 'cri' | 'cadre' | 'bulle' | 'tenue_lilia' | 'tenue_nicu' | 'tenue_bunica'
/** Emplacements qui se portent ou se retirent (« Aucun » possible) ; les autres ont toujours un réglage de départ. */
export const OPTIONNELS: Emplacement[] = ['accessoire', 'titre', 'confettis', 'cri', 'cadre', 'bulle', 'tenue_lilia', 'tenue_nicu', 'tenue_bunica']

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
  /** Objet d'un seul monde (absent = tous les mondes). */
  monde?: 'en' | 'es' | 'de' | 'it' | 'ru' | 'pl' | 'uk' | 'el' | 'sw' | 'ja' | 'zh' | 'ko'
}

/** Objet de la boutique dont le nom et la description sont lus dans le catalogue (`catalogue.<clé>.nom`). */
const std = (base: Omit<Objet, 'nom' | 'desc'>, cle: string): Objet => lazyFields(base, { nom: () => msg(`catalogue.${cle}.nom`), desc: () => msg(`catalogue.${cle}.desc`) }) as Objet
/** Objet dont le nom et la description viennent d'une autre table lazy (cosmétiques). */
const from = (base: Omit<Objet, 'nom' | 'desc'>, nom: () => string, desc: () => string): Objet => lazyFields(base, { nom, desc }) as Objet

/** Titre du profil : son nom n'est en roumain que dans le cours de roumain. */
const titre = (base: Omit<Objet, 'nom' | 'desc' | 'lang'>, cle: string): Objet =>
  Object.defineProperty(std(base, cle), 'lang', { get: () => (getTargetLang() === 'ro' ? 'ro' : undefined), enumerable: true, configurable: true })

const CATALOGUE_TOUS: Objet[] = [
  std({ id: 'acc:chapeau', rayon: 'cigogne', slot: 'accessoire', value: 'chapeau', prix: 350, icone: 'chapeau' }, 'accChapeau'),
  std({ id: 'acc:lunettes', rayon: 'cigogne', slot: 'accessoire', value: 'lunettes', prix: 350, icone: 'lunettes' }, 'accLunettes'),
  std({ id: 'acc:ghiocel', rayon: 'cigogne', slot: 'accessoire', value: 'ghiocel', prix: 350, icone: 'ghiocel' }, 'accGhiocel'),
  std({ id: 'acc:cozonac', rayon: 'cigogne', slot: 'accessoire', value: 'cozonac', prix: 350, icone: 'cozonac' }, 'accCozonac'),
  std({ id: 'theme:cricova', rayon: 'theme', slot: 'theme', value: 'cricova', prix: 1600, nuancier: ['#1a0f14', '#5a1f33', '#d9b26a'] }, 'themeCricova'),
  std({ id: 'theme:iarna', rayon: 'theme', slot: 'theme', value: 'iarna', prix: 1600, nuancier: ['#0f151b', '#25323d', '#8fcbea'] }, 'themeIarna'),
  std({ id: 'frise:vigne', rayon: 'frise', slot: 'frise', value: 'vigne', prix: 500, icone: 'frise' }, 'friseVigne'),
  std({ id: 'frise:etoile', rayon: 'frise', slot: 'frise', value: 'etoile', prix: 500, icone: 'frise' }, 'friseEtoile'),
  std({ id: 'frise:epis', rayon: 'frise', slot: 'frise', value: 'epis', prix: 500, icone: 'frise' }, 'friseEpis'),
  std({ id: 'timbre:tambal', rayon: 'sons', slot: 'timbre', value: 'tambal', prix: 700, icone: 'notes' }, 'timbreTambal'),
  std({ id: 'timbre:cloche', rayon: 'sons', slot: 'timbre', value: 'cloche', prix: 700, icone: 'notes' }, 'timbreCloche'),
  titre({ id: 'titre:ucenic', rayon: 'titre', slot: 'titre', value: 'Ucenic', prix: 150, icone: 'titre' }, 'titreUcenic'),
  titre({ id: 'titre:calator', rayon: 'titre', slot: 'titre', value: 'Călător', prix: 150, icone: 'titre' }, 'titreCalator'),
  titre({ id: 'titre:vorbaret', rayon: 'titre', slot: 'titre', value: 'Vorbăreț', prix: 150, icone: 'titre' }, 'titreVorbaret'),
  titre({ id: 'titre:povestitor', rayon: 'titre', slot: 'titre', value: 'Povestitor', prix: 150, icone: 'titre' }, 'titrePovestitor'),
  titre({ id: 'titre:gospodar', rayon: 'titre', slot: 'titre', value: 'Gospodar', prix: 150, icone: 'titre' }, 'titreGospodar'),
  // Lot 20 : accessoires de Barza en plus (350).
  std({ id: 'acc:fluier', rayon: 'cigogne', slot: 'accessoire', value: 'fluier', prix: 350, icone: 'fluier' }, 'accFluier'),
  std({ id: 'acc:batista', rayon: 'cigogne', slot: 'accessoire', value: 'batista', prix: 350, icone: 'batista' }, 'accBatista'),
  std({ id: 'acc:spice', rayon: 'cigogne', slot: 'accessoire', value: 'spice', prix: 350, icone: 'spice' }, 'accSpice'),
  from({ id: 'theme:vara', rayon: 'theme', slot: 'theme', value: 'vara', prix: 1600, nuancier: THEME_VARA.nuancier }, () => THEME_VARA.nom, () => THEME_VARA.desc),
  ...(['pommier', 'raisin', 'flocons'] as const).map((c): Objet => from({ id: `confettis:${c}`, rayon: 'confettis', slot: 'confettis', value: c, prix: 450, nuancier: CONFETTIS[c].couleurs.slice(0, 3) }, () => CONFETTIS[c].nom, () => CONFETTIS[c].desc)),
  ...(['lilia', 'nicu', 'bunica'] as const).map((a): Objet => from({ id: `tenue:${a}`, rayon: 'allies', slot: `tenue_${a}` as Emplacement, value: a, prix: 600, icone: a === 'lilia' ? 'ie' : a === 'nicu' ? 'caciula' : 'tenue' }, () => TENUES[a].nom, () => `${TENUES[a].desc} ${msg('catalogue.suffixeTenue')}`)),
  ...(['rafale', 'fluier', 'trille'] as const).map((c): Objet => from({ id: `cri:${c}`, rayon: 'cri', slot: 'cri', value: c, prix: 400, icone: c === 'rafale' ? 'notes' : 'fluier' }, () => CRIS_BOUTIQUE[c].nom, () => `${CRIS_BOUTIQUE[c].desc} ${msg('catalogue.suffixeCri')}`)),
  ...(['brode', 'dore', 'vigne'] as const).map((c): Objet => from({ id: `cadre:${c}`, rayon: 'cadre', slot: 'cadre', value: c, prix: 300, nuancier: CADRE_COULEURS[c] }, () => CADRES[c].nom, () => CADRES[c].desc)),
  ...(['papier', 'brodee', 'bois'] as const).map((b): Objet => from({ id: `bulle:${b}`, rayon: 'bulle', slot: 'bulle', value: b, prix: 250, nuancier: BULLE_COULEURS[b] }, () => BULLES[b].nom, () => `${BULLES[b].desc} ${msg('catalogue.suffixeBulle')}`)),
  std({ id: 'gel', rayon: 'utile', value: 'gel', prix: 300, icone: 'gel' }, 'gel'),
  // Monde britannique : les six accessoires de Barza.
  std({ id: 'acc:casquette', rayon: 'cigogne', slot: 'accessoire', value: 'casquette', prix: 350, icone: 'casquette', monde: 'en' }, 'accCasquette'),
  std({ id: 'acc:bonnet', rayon: 'cigogne', slot: 'accessoire', value: 'bonnet', prix: 350, icone: 'bonnet', monde: 'en' }, 'accBonnet'),
  std({ id: 'acc:houx', rayon: 'cigogne', slot: 'accessoire', value: 'houx', prix: 350, icone: 'houx', monde: 'en' }, 'accHoux'),
  std({ id: 'acc:chene', rayon: 'cigogne', slot: 'accessoire', value: 'chene', prix: 350, icone: 'chene', monde: 'en' }, 'accChene'),
  std({ id: 'acc:tasse', rayon: 'cigogne', slot: 'accessoire', value: 'tasse', prix: 350, icone: 'tasse', monde: 'en' }, 'accTasse'),
  std({ id: 'acc:marron', rayon: 'cigogne', slot: 'accessoire', value: 'marron', prix: 350, icone: 'marron', monde: 'en' }, 'accMarron'),
  // Monde espagnol : les six accessoires de Barza.
  std({ id: 'acc:hautdeforme', rayon: 'cigogne', slot: 'accessoire', value: 'hautdeforme', prix: 350, icone: 'hautdeforme', monde: 'es' }, 'accHautdeforme'),
  std({ id: 'acc:txapela', rayon: 'cigogne', slot: 'accessoire', value: 'txapela', prix: 350, icone: 'txapela', monde: 'es' }, 'accTxapela'),
  std({ id: 'acc:suroit', rayon: 'cigogne', slot: 'accessoire', value: 'suroit', prix: 350, icone: 'suroit', monde: 'es' }, 'accSuroit'),
  std({ id: 'acc:eventail', rayon: 'cigogne', slot: 'accessoire', value: 'eventail', prix: 350, icone: 'eventail', monde: 'es' }, 'accEventail'),
  std({ id: 'acc:churros', rayon: 'cigogne', slot: 'accessoire', value: 'churros', prix: 350, icone: 'churros', monde: 'es' }, 'accChurros'),
  std({ id: 'acc:guitare', rayon: 'cigogne', slot: 'accessoire', value: 'guitare', prix: 350, icone: 'guitare', monde: 'es' }, 'accGuitare'),
  // Monde allemand : les six accessoires de Barza.
  std({ id: 'acc:grelots', rayon: 'cigogne', slot: 'accessoire', value: 'grelots', prix: 350, icone: 'grelots', monde: 'de' }, 'accGrelots'),
  std({ id: 'acc:chapeauplume', rayon: 'cigogne', slot: 'accessoire', value: 'chapeauplume', prix: 350, icone: 'chapeauplume', monde: 'de' }, 'accChapeauplume'),
  std({ id: 'acc:casquevelo', rayon: 'cigogne', slot: 'accessoire', value: 'casquevelo', prix: 350, icone: 'casquevelo', monde: 'de' }, 'accCasquevelo'),
  std({ id: 'acc:bretzel', rayon: 'cigogne', slot: 'accessoire', value: 'bretzel', prix: 350, icone: 'bretzel', monde: 'de' }, 'accBretzel'),
  std({ id: 'acc:coucou', rayon: 'cigogne', slot: 'accessoire', value: 'coucou', prix: 350, icone: 'coucou', monde: 'de' }, 'accCoucou'),
  std({ id: 'acc:oreiller', rayon: 'cigogne', slot: 'accessoire', value: 'oreiller', prix: 350, icone: 'oreiller', monde: 'de' }, 'accOreiller'),
  // Monde italien : les six accessoires de Barza.
  std({ id: 'acc:arlequin', rayon: 'cigogne', slot: 'accessoire', value: 'arlequin', prix: 350, icone: 'arlequin', monde: 'it' }, 'accArlequin'),
  std({ id: 'acc:couronneroses', rayon: 'cigogne', slot: 'accessoire', value: 'couronneroses', prix: 350, icone: 'couronneroses', monde: 'it' }, 'accCouronneroses'),
  std({ id: 'acc:plongee', rayon: 'cigogne', slot: 'accessoire', value: 'plongee', prix: 350, icone: 'plongee', monde: 'it' }, 'accPlongee'),
  std({ id: 'acc:glace', rayon: 'cigogne', slot: 'accessoire', value: 'glace', prix: 350, icone: 'glace', monde: 'it' }, 'accGlace'),
  std({ id: 'acc:moka', rayon: 'cigogne', slot: 'accessoire', value: 'moka', prix: 350, icone: 'moka', monde: 'it' }, 'accMoka'),
  std({ id: 'acc:tambourin', rayon: 'cigogne', slot: 'accessoire', value: 'tambourin', prix: 350, icone: 'tambourin', monde: 'it' }, 'accTambourin'),
  // Monde russe : les six accessoires de Barza.
  std({ id: 'acc:kokochnik', rayon: 'cigogne', slot: 'accessoire', value: 'kokochnik', prix: 350, icone: 'kokochnik', monde: 'ru' }, 'accKokochnik'),
  std({ id: 'acc:bonnetarina', rayon: 'cigogne', slot: 'accessoire', value: 'bonnetarina', prix: 350, icone: 'bonnetarina', monde: 'ru' }, 'accBonnetarina'),
  std({ id: 'acc:besicles', rayon: 'cigogne', slot: 'accessoire', value: 'besicles', prix: 350, icone: 'besicles', monde: 'ru' }, 'accBesicles'),
  std({ id: 'acc:samovar', rayon: 'cigogne', slot: 'accessoire', value: 'samovar', prix: 350, icone: 'samovar', monde: 'ru' }, 'accSamovar'),
  std({ id: 'acc:plumefeu', rayon: 'cigogne', slot: 'accessoire', value: 'plumefeu', prix: 350, icone: 'plumefeu', monde: 'ru' }, 'accPlumefeu'),
  std({ id: 'acc:accordeon', rayon: 'cigogne', slot: 'accessoire', value: 'accordeon', prix: 350, icone: 'accordeon', monde: 'ru' }, 'accAccordeon'),
  // Monde polonais : les six accessoires de Barza.
  std({ id: 'acc:bonnetnain', rayon: 'cigogne', slot: 'accessoire', value: 'bonnetnain', prix: 350, icone: 'bonnetnain', monde: 'pl' }, 'accBonnetnain'),
  std({ id: 'acc:casquemineur', rayon: 'cigogne', slot: 'accessoire', value: 'casquemineur', prix: 350, icone: 'casquemineur', monde: 'pl' }, 'accCasquemineur'),
  std({ id: 'acc:nenuphars', rayon: 'cigogne', slot: 'accessoire', value: 'nenuphars', prix: 350, icone: 'nenuphars', monde: 'pl' }, 'accNenuphars'),
  std({ id: 'acc:obwarzanki', rayon: 'cigogne', slot: 'accessoire', value: 'obwarzanki', prix: 350, icone: 'obwarzanki', monde: 'pl' }, 'accObwarzanki'),
  std({ id: 'acc:neon', rayon: 'cigogne', slot: 'accessoire', value: 'neon', prix: 350, icone: 'neon', monde: 'pl' }, 'accNeon'),
  std({ id: 'acc:navet', rayon: 'cigogne', slot: 'accessoire', value: 'navet', prix: 350, icone: 'navet', monde: 'pl' }, 'accNavet'),
  // Monde ukrainien : les six accessoires de Barza.
  std({ id: 'acc:vinok', rayon: 'cigogne', slot: 'accessoire', value: 'vinok', prix: 350, icone: 'vinok', monde: 'uk' }, 'accVinok'),
  std({ id: 'acc:bryl', rayon: 'cigogne', slot: 'accessoire', value: 'bryl', prix: 350, icone: 'bryl', monde: 'uk' }, 'accBryl'),
  std({ id: 'acc:kapelyukh', rayon: 'cigogne', slot: 'accessoire', value: 'kapelyukh', prix: 350, icone: 'kapelyukh', monde: 'uk' }, 'accKapelyukh'),
  std({ id: 'acc:jumelles', rayon: 'cigogne', slot: 'accessoire', value: 'jumelles', prix: 350, icone: 'jumelles', monde: 'uk' }, 'accJumelles'),
  std({ id: 'acc:gerdan', rayon: 'cigogne', slot: 'accessoire', value: 'gerdan', prix: 350, icone: 'gerdan', monde: 'uk' }, 'accGerdan'),
  std({ id: 'acc:knyha', rayon: 'cigogne', slot: 'accessoire', value: 'knyha', prix: 350, icone: 'knyha', monde: 'uk' }, 'accKnyha'),
  // Monde swahili : les six accessoires de Barza (jumellesamina : `jumelles` est pris par le monde ukrainien).
  std({ id: 'acc:kilemba', rayon: 'cigogne', slot: 'accessoire', value: 'kilemba', prix: 350, icone: 'kilemba', monde: 'sw' }, 'accKilemba'),
  std({ id: 'acc:kofialapwani', rayon: 'cigogne', slot: 'accessoire', value: 'kofialapwani', prix: 350, icone: 'kofialapwani', monde: 'sw' }, 'accKofialapwani'),
  std({ id: 'acc:kofia', rayon: 'cigogne', slot: 'accessoire', value: 'kofia', prix: 350, icone: 'kofia', monde: 'sw' }, 'accKofia'),
  std({ id: 'acc:dau', rayon: 'cigogne', slot: 'accessoire', value: 'dau', prix: 350, icone: 'dau', monde: 'sw' }, 'accDau'),
  std({ id: 'acc:ardoise', rayon: 'cigogne', slot: 'accessoire', value: 'ardoise', prix: 350, icone: 'ardoise', monde: 'sw' }, 'accArdoise'),
  std({ id: 'acc:jumellesamina', rayon: 'cigogne', slot: 'accessoire', value: 'jumellesamina', prix: 350, icone: 'jumellesamina', monde: 'sw' }, 'accJumellesamina'),
  // Monde japonais : feuille du Tanuki, bonnet poulpe, bob de terrain, clochette à ours, bol de matcha, théâtre de papier.
  std({ id: 'acc:feuilletanuki', rayon: 'cigogne', slot: 'accessoire', value: 'feuilletanuki', prix: 350, icone: 'feuilletanuki', monde: 'ja' }, 'accFeuilletanuki'),
  std({ id: 'acc:poulpe', rayon: 'cigogne', slot: 'accessoire', value: 'poulpe', prix: 350, icone: 'poulpe', monde: 'ja' }, 'accPoulpe'),
  std({ id: 'acc:bobterrain', rayon: 'cigogne', slot: 'accessoire', value: 'bobterrain', prix: 350, icone: 'bobterrain', monde: 'ja' }, 'accBobterrain'),
  std({ id: 'acc:clocheours', rayon: 'cigogne', slot: 'accessoire', value: 'clocheours', prix: 350, icone: 'clocheours', monde: 'ja' }, 'accClocheours'),
  std({ id: 'acc:matcha', rayon: 'cigogne', slot: 'accessoire', value: 'matcha', prix: 350, icone: 'matcha', monde: 'ja' }, 'accMatcha'),
  std({ id: 'acc:kamishibai', rayon: 'cigogne', slot: 'accessoire', value: 'kamishibai', prix: 350, icone: 'kamishibai', monde: 'ja' }, 'accKamishibai'),
  // Monde chinois : les six accessoires de Barza (bonnetnuages et eventailpliant : `bonnet` et `eventail` sont pris par d'autres mondes).
  std({ id: 'acc:hutoumao', rayon: 'cigogne', slot: 'accessoire', value: 'hutoumao', prix: 350, icone: 'hutoumao', monde: 'zh' }, 'accHutoumao'),
  std({ id: 'acc:bob', rayon: 'cigogne', slot: 'accessoire', value: 'bob', prix: 350, icone: 'bob', monde: 'zh' }, 'accBob'),
  std({ id: 'acc:bonnetnuages', rayon: 'cigogne', slot: 'accessoire', value: 'bonnetnuages', prix: 350, icone: 'bonnetnuages', monde: 'zh' }, 'accBonnetnuages'),
  std({ id: 'acc:lanterne', rayon: 'cigogne', slot: 'accessoire', value: 'lanterne', prix: 350, icone: 'lanterne', monde: 'zh' }, 'accLanterne'),
  std({ id: 'acc:eventailpliant', rayon: 'cigogne', slot: 'accessoire', value: 'eventailpliant', prix: 350, icone: 'eventailpliant', monde: 'zh' }, 'accEventailpliant'),
  std({ id: 'acc:parapluie', rayon: 'cigogne', slot: 'accessoire', value: 'parapluie', prix: 350, icone: 'parapluie', monde: 'zh' }, 'accParapluie'),
  // Monde coréen : chapeau de crin, bonnet mandarine, bonnet de tigre, éventail de papier, pendentif noué, tambour sablier.
  std({ id: 'acc:gat', rayon: 'cigogne', slot: 'accessoire', value: 'gat', prix: 350, icone: 'gat', monde: 'ko' }, 'accGat'),
  std({ id: 'acc:gyulmoja', rayon: 'cigogne', slot: 'accessoire', value: 'gyulmoja', prix: 350, icone: 'gyulmoja', monde: 'ko' }, 'accGyulmoja'),
  std({ id: 'acc:hogeon', rayon: 'cigogne', slot: 'accessoire', value: 'hogeon', prix: 350, icone: 'hogeon', monde: 'ko' }, 'accHogeon'),
  std({ id: 'acc:buchae', rayon: 'cigogne', slot: 'accessoire', value: 'buchae', prix: 350, icone: 'buchae', monde: 'ko' }, 'accBuchae'),
  std({ id: 'acc:norigae', rayon: 'cigogne', slot: 'accessoire', value: 'norigae', prix: 350, icone: 'norigae', monde: 'ko' }, 'accNorigae'),
  std({ id: 'acc:janggu', rayon: 'cigogne', slot: 'accessoire', value: 'janggu', prix: 350, icone: 'janggu', monde: 'ko' }, 'accJanggu'),
  std({ id: 'acc:olivier', rayon: 'cigogne', slot: 'accessoire', value: 'olivier', prix: 350, icone: 'olivier', monde: 'el' }, 'accOlivier'),
  std({ id: 'acc:casquegrimpe', rayon: 'cigogne', slot: 'accessoire', value: 'casquegrimpe', prix: 350, icone: 'casquegrimpe', monde: 'el' }, 'accCasquegrimpe'),
  std({ id: 'acc:kasketo', rayon: 'cigogne', slot: 'accessoire', value: 'kasketo', prix: 350, icone: 'kasketo', monde: 'el' }, 'accKasketo'),
  std({ id: 'acc:lyra', rayon: 'cigogne', slot: 'accessoire', value: 'lyra', prix: 350, icone: 'lyra', monde: 'el' }, 'accLyra'),
  std({ id: 'acc:tagari', rayon: 'cigogne', slot: 'accessoire', value: 'tagari', prix: 350, icone: 'tagari', monde: 'el' }, 'accTagari'),
  std({ id: 'acc:glitsa', rayon: 'cigogne', slot: 'accessoire', value: 'glitsa', prix: 350, icone: 'glitsa', monde: 'el' }, 'accGlitsa'),
]
/** Catalogue du monde actif : les objets des autres mondes n'y sont pas. */
export const CATALOGUE: Objet[] = CATALOGUE_TOUS.filter((o) => !o.monde || o.monde === BOOT_TARGET_LANG)

/** Titre porté, tel qu'il s'affiche sous le nom (guillemets compris). `value` est la valeur enregistrée, toujours en roumain. */
export function titreAffiche(value: string): { nom: string; lang?: 'ro' } {
  const o = CATALOGUE.find((x) => x.slot === 'titre' && x.value === value)
  return o ? { nom: o.nom, lang: o.lang } : { nom: quoted(value, 'ro'), lang: 'ro' }
}

export const BY_ID = new Map(CATALOGUE.map((o) => [o.id, o]))

/** Ce que porte la cigogne et l'app au départ (gratuit). */
export const DEFAULT_LOOK = { theme: 'ivoire', frise: 'damier', timbre: 'bois' }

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
