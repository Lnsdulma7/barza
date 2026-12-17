// Jour de fête (v0.36, VALIDÉ par Léo le 2026-12-17) : page plein écran à l'ouverture (enveloppe → carte de vœux),
// boutons de la session du jour en « menu de fête » (C2). Logique pure et données, testées dans tests/fete-jour.test.ts.
// Choix de Léo : carte « la troupe » (K3) pour Crăciun, « carte postale » (K2) pour les anniversaires (le sien et
// Ziua Barzei), « carte brodée » (K1) pour toutes les autres fêtes. Musique : Colindă pour les fêtes d'hiver,
// Fanfare pour les autres. Une page par fête, rattrapable jusqu'à la fête suivante (seule la plus récente).
import type { Occurrence } from './fetes'

export type Carte = 'brodee' | 'postale' | 'troupe'
export type FeteMusique = 'fanfare' | 'colinda'

export function carteOf(feteId: string): Carte {
  if (feteId === 'craciun') return 'troupe'
  if (feteId === 'anniversaire' || feteId === 'ziua-barza') return 'postale'
  return 'brodee'
}

const HIVER = new Set(['ziua-barza', 'craciun', 'anul-nou', 'craciun-vechi', 'boboteaza'])
export const musiqueOf = (feteId: string): FeteMusique => (HIVER.has(feteId) ? 'colinda' : 'fanfare')

/** Couleurs de la fête : fond (texte blanc lisible dessus, ≥ 4,5:1), motif, accent, clair. */
export const FETE_COULEURS: Record<string, [string, string, string, string]> = {
  'anul-nou': ['#2a3f8a', '#e9b872', '#ffd23f', '#ffffff'],
  'craciun-vechi': ['#1f6a3a', '#d62828', '#ffd23f', '#ffffff'],
  boboteaza: ['#2a5a94', '#bfe0f5', '#ffffff', '#e9b872'],
  martisor: ['#b0232a', '#ffffff', '#d62828', '#f3b9cc'],
  'ziua-femeii': ['#a1306a', '#f3b9cc', '#ffd23f', '#ffffff'],
  paste: ['#a3322b', '#ffd23f', '#ffffff', '#8fc489'],
  blajini: ['#56477a', '#e9b872', '#ffffff', '#a1306a'],
  'ziua-victoriei': ['#2f5a8a', '#ffd23f', '#ffffff', '#d62828'],
  anniversaire: ['#6a3aa0', '#e9b872', '#ef6a5c', '#86b4dc'],
  independenta: ['#1f4fa0', '#ffd23f', '#d62828', '#ffffff'],
  'limba-noastra': ['#7a4a1a', '#e9b872', '#d62828', '#ffffff'],
  'ziua-vinului': ['#6a1f45', '#e9b872', '#a8384a', '#4a8a2a'],
  'hram-chisinau': ['#2a6a5a', '#e9b872', '#d62828', '#ffffff'],
  'ziua-barza': ['#a8402c', '#e9b872', '#ffffff', '#86b4dc'],
  craciun: ['#9e1f24', '#2a8a3a', '#ffd23f', '#ffffff'],
}
export const couleursOf = (feteId: string) => FETE_COULEURS[feteId] ?? ['#c4402f', '#e9b872', '#ef6a5c', '#ffffff']

/** Nom court pour les boutons (2 lignes au plus). */
export const FETE_COURT: Record<string, string> = {
  'anul-nou': 'Anul Nou', 'craciun-vechi': 'Crăciun pe stil vechi', boboteaza: 'Boboteaza', martisor: 'Mărțișor',
  'ziua-femeii': '8 Martie', paste: 'Paște', blajini: 'Paștele Blajinilor', 'ziua-victoriei': '9 Mai',
  anniversaire: 'Ton anniversaire', independenta: 'Ziua Independenței', 'limba-noastra': 'Limba noastră',
  'ziua-vinului': 'Ziua Vinului', 'hram-chisinau': 'Hramul Chișinăului', 'ziua-barza': 'Ziua Barzei', craciun: 'Crăciun',
}

/** Point de grammaire de la fête (étape 2 du menu de fête). */
export interface FeteGram {
  titre: string
  ro: string
  fr: string
  explication: string
  /** Petite question : phrase à trou (« ___ »), 3 choix, le premier est le bon (mélangés à l'affichage). */
  q: { ro: string; fr: string; choix: [string, string, string] }
}

export const FETE_GRAM: Record<string, FeteGram> = {
  'anul-nou': { titre: 'Le futur « o să »', ro: 'Anul ăsta o să vorbesc mai bine.', fr: 'Cette année, je vais mieux parler.',
    explication: '« O să » + subjonctif présent : le futur de tous les jours. « O să vorbesc » = je vais parler.',
    q: { ro: 'La anul o să ___ în Moldova.', fr: 'L’an prochain, j’irai en Moldavie.', choix: ['merg', 'mergând', 'mers'] } },
  'craciun-vechi': { titre: 'L’imparfait des souvenirs', ro: 'Când eram mic, colindam cu frații.', fr: 'Quand j’étais petit, j’allais chanter les colinde avec mes frères.',
    explication: 'L’imparfait raconte les habitudes du passé : « eram » (j’étais), « colindam » (je chantais les colinde).',
    q: { ro: 'Când eram mic, ___ la bunici de Crăciun.', fr: 'Quand j’étais petit, j’allais chez mes grands-parents à Noël.', choix: ['mergeam', 'merg', 'mergea'] } },
  boboteaza: { titre: 'La voix passive', ro: 'Apa este sfințită de preot.', fr: 'L’eau est bénie par le prêtre.',
    explication: '« A fi » + participe accordé : « apa este sfințită » (l’eau est bénie). Celui qui fait l’action vient après « de ».',
    q: { ro: 'Casele sunt ___ de preot.', fr: 'Les maisons sont bénies par le prêtre.', choix: ['sfințite', 'sfințit', 'sfințită'] } },
  martisor: { titre: 'Le datif', ro: 'Îi dăruiesc mamei un mărțișor.', fr: 'J’offre un mărțișor à maman.',
    explication: 'À qui ? → datif. « Mama » devient « mamei », et le pronom « îi » l’annonce.',
    q: { ro: 'Îi dăruiesc ___ un mărțișor.', fr: 'J’offre un mărțișor à ma sœur.', choix: ['surorii', 'sora', 'surorile'] } },
  'ziua-femeii': { titre: 'Le datif pluriel', ro: 'Le dăruim flori femeilor din familie.', fr: 'Nous offrons des fleurs aux femmes de la famille.',
    explication: 'Au pluriel, le datif finit en « -lor » : « femeilor » (aux femmes), annoncé par « le ».',
    q: { ro: 'Le dăm flori ___.', fr: 'Nous donnons des fleurs aux filles.', choix: ['fetelor', 'fetele', 'fetei'] } },
  paste: { titre: 'Le passé composé', ro: 'Am vopsit ouăle cu bunica.', fr: 'J’ai teint les œufs avec mamie.',
    explication: '« Am » + participe : « am vopsit » (j’ai teint). Le même « am » sert pour « eu » et pour « noi ».',
    q: { ro: 'Ieri ___ cozonac cu mama.', fr: 'Hier, j’ai fait du cozonac avec maman.', choix: ['am făcut', 'fac', 'făcând'] } },
  blajini: { titre: 'Le génitif pluriel', ro: 'Mergem la mormintele bunicilor.', fr: 'Nous allons sur les tombes des grands-parents.',
    explication: 'De qui ? → génitif. Au pluriel, « -lor » : « bunicilor » (des grands-parents).',
    q: { ro: 'Aprindem lumânări pe mormintele ___.', fr: 'Nous allumons des bougies sur les tombes des parents.', choix: ['părinților', 'părinții', 'părinte'] } },
  'ziua-victoriei': { titre: 'Le subjonctif', ro: 'Să nu mai fie război!', fr: 'Plus jamais la guerre !',
    explication: '« Să » + subjonctif pour un souhait. À la 3e personne, « a fi » devient « să fie ».',
    q: { ro: '___ pace în toată lumea!', fr: 'Que la paix règne dans le monde entier !', choix: ['Să fie', 'Să este', 'Să fi'] } },
  anniversaire: { titre: 'Le subjonctif des vœux', ro: 'Să fii sănătos și fericit!', fr: 'Sois en bonne santé et heureux !',
    explication: 'Pour souhaiter : « să » + subjonctif. À la 2e personne, « a fi » fait « să fii », avec deux i.',
    q: { ro: 'Să ___ sănătoasă, mamă!', fr: 'Sois en bonne santé, maman !', choix: ['fii', 'fi', 'ești'] } },
  independenta: { titre: 'Les dates et les nombres', ro: 'La 27 august 1991, Moldova și-a proclamat independența.', fr: 'Le 27 août 1991, la Moldavie a proclamé son indépendance.',
    explication: 'Le mois s’écrit sans majuscule : « pe 27 august ». 1991 se dit « o mie nouă sute nouăzeci și unu ».',
    q: { ro: '1991 : « o mie nouă sute ___ și unu ».', fr: '1991 : mille neuf cent quatre-vingt-onze.', choix: ['nouăzeci', 'nouăsprezece', 'nouă'] } },
  'limba-noastra': { titre: 'Les possessifs', ro: 'Limba noastră e o comoară.', fr: 'Notre langue est un trésor.',
    explication: 'Le possessif s’accorde avec la chose possédée : « limba noastră », « cuvintele noastre », « graiul nostru ».',
    q: { ro: 'Cuvintele ___ sunt frumoase.', fr: 'Nos mots sont beaux.', choix: ['noastre', 'noastră', 'nostru'] } },
  'ziua-vinului': { titre: 'Le génitif', ro: 'Vinul bunicului e cel mai bun.', fr: 'Le vin de grand-père est le meilleur.',
    explication: 'De qui ? → génitif : « bunicul » devient « bunicului » (du grand-père).',
    q: { ro: 'Crama ___ e lângă Orhei.', fr: 'La cave de l’ami est près d’Orhei.', choix: ['prietenului', 'prietenul', 'prieten'] } },
  'hram-chisinau': { titre: 'Le superlatif', ro: 'Chișinăul e cel mai verde oraș.', fr: 'Chișinău est la ville la plus verte.',
    explication: 'Superlatif : « cel / cea mai » + adjectif, accordé avec le nom : « cel mai verde oraș », « cea mai frumoasă zi ».',
    q: { ro: 'Hramul e ___ mai frumoasă zi din octombrie.', fr: 'Le hram est le plus beau jour d’octobre.', choix: ['cea', 'cel', 'cei'] } },
  'ziua-barza': { titre: 'Le comparatif', ro: 'Acum vorbesc mai bine decât anul trecut.', fr: 'Maintenant je parle mieux que l’an dernier.',
    explication: 'Comparatif : « mai » + adjectif ou adverbe + « decât » : « mai bine decât » (mieux que).',
    q: { ro: 'Anul ăsta înțeleg ___ bine decât anul trecut.', fr: 'Cette année, je comprends mieux que l’an dernier.', choix: ['mai', 'cel mai', 'foarte'] } },
  craciun: { titre: 'Le vocatif des vœux', ro: 'Crăciun fericit, bunico!', fr: 'Joyeux Noël, mamie !',
    explication: 'Pour appeler quelqu’un : le vocatif. « Bunica » devient « bunico », « bunicul » devient « bunicule ».',
    q: { ro: 'Crăciun fericit, ___!', fr: 'Joyeux Noël, papi !', choix: ['bunicule', 'bunicul', 'bunicului'] } },
}

/** Vœux de la troupe (carte K3, Crăciun). */
export const TROUPE: [string, string][] = [['bunica', 'Crăciun fericit!'], ['lilia', 'Colindăm?'], ['nanas', 'Sărbători fericite!']]

/** Mot de la carte postale (K2). */
export function postale(feteId: string, nom: string): { ro: string; fr: string; signe: string } {
  if (feteId === 'ziua-barza') {
    return { ro: `Dragă ${nom}, azi e ziua lui Barza! Mulțumim că înveți cu noi în fiecare zi.`, fr: `Cher ${nom}, aujourd’hui c’est l’anniversaire de Barza ! Merci d’apprendre avec nous chaque jour.`, signe: 'Bunica, Lilia, Nicu și toată gașca' }
  }
  return { ro: `Dragă ${nom}, la mulți ani! Să fii sănătos și să vorbești româna tot mai bine!`, fr: `Cher ${nom}, joyeux anniversaire ! Sois en bonne santé et parle le roumain de mieux en mieux !`, signe: 'Barza' }
}

/** Ligne de retard : « Hier, c’était… », « Il y a 4 jours, c’était… ». */
export function retardTexte(days: number, nomFr: string): string | undefined {
  if (days <= 0) return undefined
  const quand = days === 1 ? 'Hier' : `Il y a ${days} jours`
  const nom = /^ton /i.test(nomFr) ? nomFr.toLowerCase() : nomFr
  return `${quand}, c’était ${nom}. La fête t’attend encore.`
}

/** Clé de la marque « page vue » d'une fête. */
export const vueKey = (o: Pick<Occurrence, 'key'>) => `fetevue:${o.key}`

/**
 * Fêtes à montrer en page plein écran : celles du jour de la fête la plus récente (passée ou du jour, pas avant la mise
 * en service), ni faites ni déjà vues. `jour` : toutes les occurrences de ce jour-là (voir loadFetesContext).
 */
export function pagesAOuvrir(jour: Occurrence[], done: Set<string>, vues: Set<string>): Occurrence[] {
  return jour.filter((o) => !done.has(o.key) && !vues.has(o.key))
}
