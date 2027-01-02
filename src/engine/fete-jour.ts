// Jour de fête (v0.36, VALIDÉ par Léo le 2026-12-17) : page plein écran à l'ouverture (enveloppe → carte de vœux),
// boutons de la session du jour en « menu de fête » (C2). Logique pure et données, testées dans tests/fete-jour.test.ts.
// Choix de Léo : carte « la troupe » (K3) pour Crăciun, « carte postale » (K2) pour les anniversaires (le sien et
// Ziua Barzei), « carte brodée » (K1) pour toutes les autres fêtes. Musique : Colindă pour les fêtes d'hiver,
// Fanfare pour les autres. Une page par fête, rattrapable jusqu'à la fête suivante (seule la plus récente).
import type { Occurrence } from './fetes'
import { lazyObject, msg } from '../i18n/lazy'
import { BOOT_TARGET_LANG, tx, type Localized } from './langs'
import { glossData } from './gloss'
import textesDeBruts from '../../content/fetes/textes.de.json'
import textesItBruts from '../../content/fetes/textes.it.json'
import textesRuBruts from '../../content/fetes/textes.ru.json'
import textesPlBruts from '../../content/fetes/textes.pl.json'
import type textesUkBruts from '../../content/fetes/textes.uk.json'
import type textesElBruts from '../../content/fetes/textes.el.json'

/** Le monde anglais a ses propres fêtes (content/fetes/calendrier.en.json) : mêmes mécanismes, autres identifiants. */
const EN = BOOT_TARGET_LANG === 'en'
/** Le monde espagnol aussi (content/fetes/calendrier.es.json). */
const ES = BOOT_TARGET_LANG === 'es'
/** Le monde allemand : textes courts, grammaire et cartes dans content/fetes/textes.de.json (pas dans les catalogues d'interface). */
const DE = BOOT_TARGET_LANG === 'de'
/** Le monde italien : même principe (content/fetes/textes.it.json). */
const IT = BOOT_TARGET_LANG === 'it'
/** Le monde russe : même principe (content/fetes/textes.ru.json). */
const RU = BOOT_TARGET_LANG === 'ru'
/** Le monde polonais : même principe (content/fetes/textes.pl.json), avec ses traductions dans la langue d'interface. */
const PL = BOOT_TARGET_LANG === 'pl'
const textesDe = glossData(textesDeBruts)
const textesIt = glossData(textesItBruts)
const textesRu = glossData(textesRuBruts)
/** Le monde ukrainien : même principe (content/fetes/textes.uk.json), glose française seule pour l'instant. */
const UK = BOOT_TARGET_LANG === 'uk'
const textesPl = glossData(textesPlBruts)
// Ukrainien et grec : chargés à la demande aussi (garde-fou de démarrage : le contenu d'une langue n'est lu que pour cette langue).
const textesUk = (BOOT_TARGET_LANG === 'uk' ? glossData((await import('../../content/fetes/textes.uk.json')).default) : undefined) as unknown as typeof textesUkBruts
const textesEl = (BOOT_TARGET_LANG === 'el' ? glossData((await import('../../content/fetes/textes.el.json')).default) : undefined) as unknown as typeof textesElBruts
/** Le monde grec : même principe (content/fetes/textes.el.json). */
const EL = BOOT_TARGET_LANG === 'el'
/**
 * Le monde swahili : même principe (content/fetes/textes.sw.json), glose française seule. Chargé à la demande seulement quand le
 * swahili est la langue apprise (garde-fou de performance : aucun nouvel import statique de contenu d'une langue).
 */
const SW = BOOT_TARGET_LANG === 'sw'
const textesSw = (SW ? glossData((await import('../../content/fetes/textes.sw.json')).default) : undefined) as unknown as typeof textesUkBruts
/** Le monde japonais : même principe que le swahili (content/fetes/textes.ja.json), chargé à la demande. */
const JA = BOOT_TARGET_LANG === 'ja'
const textesJa = (JA ? glossData((await import('../../content/fetes/textes.ja.json')).default) : undefined) as unknown as typeof textesUk
/** Le monde chinois : même principe (content/fetes/textes.zh.json), chargé à la demande comme le swahili. */
const ZH = BOOT_TARGET_LANG === 'zh'
const textesZh = (ZH ? glossData((await import('../../content/fetes/textes.zh.json')).default) : undefined) as unknown as typeof textesUk
/** Le monde coréen : même principe (content/fetes/textes.ko.json), chargé à la demande. */
const KO = BOOT_TARGET_LANG === 'ko'
const textesKo = (KO ? glossData((await import('../../content/fetes/textes.ko.json')).default) : undefined) as unknown as typeof textesUkBruts

export type Carte = 'brodee' | 'postale' | 'troupe'
export type FeteMusique = 'fanfare' | 'colinda'

export function carteOf(feteId: string): Carte {
  if (feteId === 'craciun' || feteId === 'christmas' || feteId === 'navidad' || feteId === 'weihnachten' || feteId === 'natale' || feteId === 'novyy-god' || feteId === 'wigilia' || feteId === 'rizdvo' || feteId === 'christougenna' || feteId === 'krismasi' || feteId === 'shogatsu' || feteId === 'chunjie' || feteId === 'seollal') return 'troupe'
  if (feteId === 'anniversaire' || feteId === 'ziua-barza') return 'postale'
  return 'brodee'
}

const HIVER = new Set(['ziua-barza', 'craciun', 'anul-nou', 'craciun-vechi', 'boboteaza', 'new-year', 'christmas', 'boxing', 'nochevieja', 'reyes', 'navidad', 'constitucion', 'silvester', 'nikolaus', 'weihnachten', 'befana', 'natale', 'capodanno', 'novyy-god', 'rozhdestvo', 'staryy-novyy-god', 'kreshchenie', 'sylwester', 'trzech-kroli', 'wigilia', 'mykolai', 'sviatyi-vechir', 'rizdvo', 'shchedryi-vechir', 'vechornytsi', 'protochronia', 'christougenna', 'mwaka-mpya', 'krismasi', 'shogatsu', 'toji', 'omisoka', 'seollal', 'dongji', 'seongtanjeol'])
/** Fêtes sobres du monde anglais : pas de musique, pas de confettis (Remembrance Day). */
const SANS_MUSIQUE = new Set(['remembrance', 'todos-santos', 'ognissanti', 'liberazione', 'wszystkich-swietych', 'qingming'])
/** Fête sobre : ni musique ni confettis. */
export const estSobre = (feteId: string): boolean => SANS_MUSIQUE.has(feteId)
export const musiqueOf = (feteId: string): FeteMusique | undefined => (SANS_MUSIQUE.has(feteId) ? undefined : HIVER.has(feteId) ? 'colinda' : 'fanfare')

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
  // Monde anglais (planche figée par Léo le 2026-12-25).
  'new-year': ['#2a3f8a', '#e9b872', '#ffd23f', '#ffffff'],
  burns: ['#1f4a5a', '#e9b872', '#c8433d', '#ffffff'],
  valentine: ['#a1306a', '#f3b9cc', '#ffd23f', '#ffffff'],
  pancake: ['#8a6410', '#f6d26a', '#ffd23f', '#ffffff'],
  patrick: ['#1f6a34', '#ffd23f', '#f2c94e', '#ffffff'],
  easter: ['#6a4aa0', '#ffe08a', '#f6d26a', '#ffffff'],
  independence: ['#1f4fa0', '#ffffff', '#d62828', '#ffffff'],
  halloween: ['#3a2a4a', '#ef8a1f', '#ef8a1f', '#ffffff'],
  bonfire: ['#5c3510', '#ef8a1f', '#f6c94e', '#ffffff'],
  remembrance: ['#7a1f24', '#e9b872', '#ffffff', '#ffffff'],
  thanksgiving: ['#9a4416', '#e9b872', '#f2c94e', '#ffffff'],
  christmas: ['#9e1f24', '#2a8a3a', '#ffd23f', '#ffffff'],
  // Monde espagnol.
  nochevieja: ['#1f2a5a', '#e9b872', '#ffd23f', '#ffffff'],
  reyes: ['#6a2a7a', '#e9b872', '#ffd23f', '#ffffff'],
  'san-valentin': ['#a1306a', '#f3b9cc', '#ffd23f', '#ffffff'],
  fallas: ['#a3322b', '#ef8a1f', '#ffd23f', '#ffffff'],
  pascua: ['#6a4aa0', '#ffe08a', '#f6d26a', '#ffffff'],
  'san-juan': ['#7a3510', '#ef8a1f', '#f6c94e', '#ffffff'],
  'san-fermin': ['#b0232a', '#ffffff', '#ffd23f', '#ffffff'],
  'fiesta-nacional': ['#a3322b', '#ffd23f', '#ffd23f', '#ffffff'],
  'todos-santos': ['#4a3a5a', '#e9b872', '#ffffff', '#ffffff'],
  constitucion: ['#8a1f24', '#ffd23f', '#ffffff', '#ffffff'],
  navidad: ['#9e1f24', '#2a8a3a', '#ffd23f', '#ffffff'],
  boxing: ['#1f5a36', '#e9b872', '#c8433d', '#ffffff'],
  // Monde allemand (couleurs provisoires, comme les icônes : à faire valider par Léo).
  silvester: ['#1f2a5a', '#e9b872', '#ffd23f', '#ffffff'],
  karneval: ['#a1306a', '#ffd23f', '#6fb0a0', '#ffffff'],
  valentinstag: ['#a1306a', '#f3b9cc', '#ffd23f', '#ffffff'],
  ostern: ['#6a4aa0', '#ffe08a', '#f6d26a', '#ffffff'],
  maifeiertag: ['#2a6a3a', '#ffffff', '#d62828', '#ffffff'],
  oktoberfest: ['#1f4fa0', '#ffffff', '#f2c94e', '#ffffff'],
  einheit: ['#7a1f24', '#ffd23f', '#ffffff', '#ffffff'],
  martin: ['#5c3510', '#ef8a1f', '#f6c94e', '#ffffff'],
  nikolaus: ['#9e1f24', '#e9b872', '#ffffff', '#ffffff'],
  weihnachten: ['#9e1f24', '#2a8a3a', '#ffd23f', '#ffffff'],
  // Monde italien (couleurs provisoires, comme les icônes : à faire valider par Léo).
  befana: ['#6a2a7a', '#e9b872', '#ffd23f', '#ffffff'],
  sanvalentino: ['#a1306a', '#f3b9cc', '#ffd23f', '#ffffff'],
  carnevale: ['#a1306a', '#ffd23f', '#6fb0a0', '#ffffff'],
  pasqua: ['#6a4aa0', '#ffe08a', '#f6d26a', '#ffffff'],
  liberazione: ['#2a6a3a', '#ffffff', '#c8433d', '#ffffff'],
  primomaggio: ['#a3322b', '#ffffff', '#ffd23f', '#ffffff'],
  repubblica: ['#2a6a3a', '#ffffff', '#c8433d', '#ffffff'],
  ferragosto: ['#c9701f', '#ffd23f', '#6fb0a0', '#ffffff'],
  ognissanti: ['#4a3a5a', '#e9b872', '#ffffff', '#ffffff'],
  natale: ['#9e1f24', '#2a8a3a', '#ffd23f', '#ffffff'],
  capodanno: ['#1f2a5a', '#e9b872', '#ffd23f', '#ffffff'],
  // Monde russe (couleurs provisoires, comme les icônes : à faire valider par Léo).
  'novyy-god': ['#1f2a5a', '#e9b872', '#ffd23f', '#ffffff'],
  rozhdestvo: ['#2a5a94', '#e9b872', '#ffd23f', '#ffffff'],
  'staryy-novyy-god': ['#1f6a3a', '#e9b872', '#ffd23f', '#ffffff'],
  kreshchenie: ['#2a5a94', '#bfe0f5', '#ffffff', '#e9b872'],
  maslenitsa: ['#8a6410', '#f6d26a', '#ffd23f', '#ffffff'],
  'vosmoe-marta': ['#a1306a', '#f3b9cc', '#ffd23f', '#ffffff'],
  kosmonavtiki: ['#1f2a5a', '#86b4dc', '#ffd23f', '#ffffff'],
  pasha: ['#6a4aa0', '#ffe08a', '#f6d26a', '#ffffff'],
  'ivan-kupala': ['#5c3510', '#ef8a1f', '#f6c94e', '#ffffff'],
  'den-znaniy': ['#2a6a3a', '#ffe08a', '#ffffff', '#ffffff'],
  // Monde polonais.
  sylwester: ['#1f2a5a', '#e9b872', '#ffd23f', '#ffffff'],
  'trzech-kroli': ['#6a2a7a', '#e9b872', '#ffd23f', '#ffffff'],
  'tlusty-czwartek': ['#8a4a1c', '#f3b9cc', '#ffd23f', '#ffffff'],
  marzanna: ['#2a5a94', '#bfe0f5', '#ffd23f', '#ffffff'],
  wielkanoc: ['#6a4aa0', '#ffe08a', '#f6d26a', '#ffffff'],
  'smigus-dyngus': ['#1f5f8a', '#bfe0f5', '#ffffff', '#f3b9cc'],
  majowka: ['#2a6a3a', '#ffe08a', '#ef8a1f', '#ffffff'],
  'noc-swietojanska': ['#1f4a5a', '#8fc489', '#f6c94e', '#ffffff'],
  'wszystkich-swietych': ['#4a3a5a', '#e9b872', '#ffffff', '#ffffff'],
  'swiety-marcin': ['#5c3510', '#ef8a1f', '#f6c94e', '#ffffff'],
  andrzejki: ['#3a2a4a', '#e9b872', '#ffd23f', '#ffffff'],
  wigilia: ['#1f5a36', '#e9b872', '#ffd23f', '#ffffff'],
  // Monde ukrainien (jamais bleu et jaune en deux aplats).
  mykolai: ['#2a4a7a', '#e9b872', '#ffd23f', '#ffffff'],
  'sviatyi-vechir': ['#5c3510', '#e9b872', '#f6c94e', '#ffffff'],
  rizdvo: ['#1f5a36', '#e9b872', '#ffd23f', '#ffffff'],
  'shchedryi-vechir': ['#1f3a5a', '#e9b872', '#f6c94e', '#ffffff'],
  masnytsia: ['#8a4a1c', '#f3d9a0', '#ffd23f', '#ffffff'],
  velykden: ['#6a4aa0', '#ffe08a', '#f6d26a', '#ffffff'],
  vyshyvanka: ['#a8282e', '#f6eee2', '#2a2a2e', '#ffffff'],
  kupala: ['#1f4a5a', '#8fc489', '#f6c94e', '#ffffff'],
  'medovyi-spas': ['#8a5a10', '#f6c94e', '#ffe08a', '#ffffff'],
  pokrova: ['#4a5a6a', '#f6eee2', '#e9b872', '#ffffff'],
  pysmennist: ['#2a3a6a', '#e9b872', '#f6eee2', '#ffffff'],
  vechornytsi: ['#3a2a4a', '#e9b872', '#ffd23f', '#ffffff'],
  // Monde grec (jamais bleu et blanc en deux aplats).
  protochronia: ['#7a2a3a', '#e9b872', '#ffd23f', '#ffffff'],
  glossa: ['#2a4a7a', '#f6eee2', '#e9b872', '#ffffff'],
  tsiknopempti: ['#8a3a1c', '#f6c94e', '#ffd23f', '#ffffff'],
  'proti-martiou': ['#a8282e', '#f6eee2', '#f3b9cc', '#ffffff'],
  'kathara-deftera': ['#2a6a8a', '#bfe0f5', '#ffd23f', '#ffffff'],
  pascha: ['#a8282e', '#ffe08a', '#f6d26a', '#ffffff'],
  protomagia: ['#2a6a3a', '#ffe08a', '#ef8a1f', '#ffffff'],
  klidonas: ['#1f4a5a', '#8fc489', '#f6c94e', '#ffffff'],
  dekapentavgoustos: ['#1f5f8a', '#ffe08a', '#ffd23f', '#ffffff'],
  'agios-dimitrios': ['#8a4a1c', '#e9b872', '#f6c94e', '#ffffff'],
  'imera-elias': ['#5a7a3a', '#c8d8a0', '#e9b872', '#ffffff'],
  christougenna: ['#1f5a36', '#e9b872', '#ffd23f', '#ffffff'],
  // Monde swahili (jamais vert, jaune, noir et bleu en bandes).
  'mwaka-mpya': ['#7a2f52', '#e9b872', '#f4bd4e', '#ffffff'],
  wanyamapori: ['#2f5750', '#a8d5c2', '#f6c94e', '#ffffff'],
  'idd-fitr': ['#4a2f6a', '#e9d6a0', '#ffe08a', '#ffffff'],
  pasaka: ['#6a4aa0', '#ffe08a', '#f6d26a', '#ffffff'],
  wafanyakazi: ['#8a4a1c', '#f3d9a0', '#ffd23f', '#ffffff'],
  mama: ['#a1306a', '#f3b9cc', '#ffd23f', '#ffffff'],
  'idd-hajj': ['#7a4630', '#f0c050', '#ffe08a', '#ffffff'],
  kiswahili: ['#a8282e', '#f6eee2', '#e9b872', '#ffffff'],
  'mwaka-kogwa': ['#a3322b', '#ffd23f', '#f6a04a', '#ffffff'],
  'nane-nane': ['#3f6a2a', '#cfe3a0', '#f6c94e', '#ffffff'],
  'ndege-wanaohama': ['#2a4a7a', '#bfe0f5', '#ffffff', '#e9b872'],
  krismasi: ['#b0232a', '#ffd8c0', '#ffd23f', '#ffffff'],
  // Monde coréen (jamais rouge, bleu, noir et blanc ensemble : drapeau).
  seollal: ['#96482a', '#f3c98a', '#4f9a80', '#ffffff'],
  daeboreum: ['#3a3a6a', '#f6dc8a', '#e0a860', '#ffffff'],
  eorininal: ['#2f7a6a', '#bfe3d8', '#f0c04a', '#ffffff'],
  eobeoinal: ['#a63a66', '#f6c3d0', '#cfe3a0', '#ffffff'],
  seokga: ['#8a4a7a', '#f6c6dc', '#f4dc8a', '#ffffff'],
  dano: ['#2f6a3a', '#cfe3a0', '#e9b872', '#ffffff'],
  boknal: ['#b0402f', '#cfe8a8', '#f6a8a0', '#ffffff'],
  chuseok: ['#8a4a1c', '#f4c878', '#e9a860', '#ffffff'],
  hangeulnal: ['#2f4a6a', '#f0dcae', '#9fc0d8', '#ffffff'],
  gimjang: ['#a83a2a', '#f4d0a0', '#9cc06a', '#ffffff'],
  dongji: ['#7a2f34', '#f0c8a0', '#c8a45c', '#ffffff'],
  seongtanjeol: ['#2a5a4c', '#e9c684', '#d8583a', '#ffffff'],
  // Monde japonais (jamais rouge et blanc seuls).
  shogatsu: ['#2f6440', '#e9b872', '#f0a0b4', '#ffffff'],
  setsubun: ['#2f5a86', '#f0dcae', '#f0c04a', '#ffffff'],
  hinamatsuri: ['#a63a66', '#f6c3d0', '#cfe3a0', '#ffffff'],
  hanami: ['#b04a74', '#f9c3d0', '#fdf0d4', '#ffffff'],
  kodomo: ['#2f4f88', '#bfe0f5', '#f0a04a', '#ffffff'],
  tanabata: ['#3a3a78', '#f6dc8a', '#a8d5c2', '#ffffff'],
  obon: ['#8a4a1c', '#f4c878', '#8ad0cc', '#ffffff'],
  tsukimi: ['#37325f', '#f4d98a', '#e6cfa0', '#ffffff'],
  kounotori: ['#2f6a6a', '#bfe3e0', '#e9b872', '#ffffff'],
  'shichi-go-san': ['#1f6a70', '#f6b6c0', '#f4dc9a', '#ffffff'],
  toji: ['#7a5a14', '#f6dc7a', '#bfe3ec', '#ffffff'],
  omisoka: ['#293f6c', '#e9c684', '#f0a04a', '#ffffff'],
  // Monde chinois (jamais d'aplat rouge semé de jaune ni d'étoile : le rouge reste un nœud, l'or une perle).
  yuandan: ['#2b5a8a', '#f6dfa2', '#e9b872', '#ffffff'],
  laba: ['#8a4a1c', '#f3d9a0', '#e0a040', '#ffffff'],
  xiaonian: ['#9a4a2a', '#f3d9a0', '#f0a040', '#ffffff'],
  chunjie: ['#a8242a', '#f6e6cc', '#ef8a52', '#ffffff'],
  yuanxiao: ['#8a2f3f', '#f9e4bd', '#f0a040', '#ffffff'],
  longtaitou: ['#2f6a6a', '#bfe0d8', '#f0c050', '#ffffff'],
  qingming: ['#4a6a3a', '#cfe3a0', '#e9b872', '#ffffff'],
  duanwu: ['#2a6a4a', '#bfe0c8', '#f0c050', '#ffffff'],
  qixi: ['#4a3f7a', '#d9d0f0', '#f6c0d0', '#ffffff'],
  zhongqiu: ['#3a3f6a', '#f6e6a0', '#f2c94e', '#ffffff'],
  chongyang: ['#8a5a1a', '#f3d9a0', '#f2b53c', '#ffffff'],
  dongzhi: ['#2a4a5a', '#d8ecf2', '#e9b872', '#ffffff'],
}
export const couleursOf = (feteId: string) => FETE_COULEURS[feteId] ?? ['#c4402f', '#e9b872', '#ef6a5c', '#ffffff']

const camel = (id: string) => id.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())
const FETE_IDS_RO = ["anul-nou", "craciun-vechi", "boboteaza", "martisor", "ziua-femeii", "paste", "blajini", "ziua-victoriei", "anniversaire", "independenta", "limba-noastra", "ziua-vinului", "hram-chisinau", "ziua-barza", "craciun"]
const FETE_IDS_EN = ["new-year", "burns", "valentine", "pancake", "patrick", "easter", "independence", "halloween", "bonfire", "remembrance", "thanksgiving", "christmas", "boxing", "anniversaire", "ziua-barza"]
const FETE_IDS_ES = ["nochevieja", "reyes", "san-valentin", "fallas", "pascua", "san-juan", "san-fermin", "fiesta-nacional", "todos-santos", "constitucion", "navidad", "anniversaire", "ziua-barza"]
const FETE_IDS_DE = ["valentinstag", "karneval", "ostern", "maifeiertag", "oktoberfest", "einheit", "martin", "nikolaus", "weihnachten", "silvester", "anniversaire", "ziua-barza"]
const FETE_IDS_IT = ["befana", "sanvalentino", "carnevale", "pasqua", "liberazione", "primomaggio", "repubblica", "ferragosto", "ognissanti", "natale", "capodanno", "anniversaire", "ziua-barza"]
const FETE_IDS_RU = ["novyy-god", "rozhdestvo", "staryy-novyy-god", "kreshchenie", "maslenitsa", "vosmoe-marta", "kosmonavtiki", "pasha", "ivan-kupala", "den-znaniy", "anniversaire", "ziua-barza"]
const FETE_IDS_PL = ["sylwester", "trzech-kroli", "tlusty-czwartek", "marzanna", "wielkanoc", "smigus-dyngus", "majowka", "noc-swietojanska", "wszystkich-swietych", "swiety-marcin", "andrzejki", "wigilia", "anniversaire", "ziua-barza"]
const FETE_IDS_UK = ["mykolai", "sviatyi-vechir", "rizdvo", "shchedryi-vechir", "masnytsia", "velykden", "vyshyvanka", "kupala", "medovyi-spas", "pokrova", "pysmennist", "vechornytsi", "anniversaire", "ziua-barza"]
const FETE_IDS_EL = ["protochronia", "glossa", "tsiknopempti", "proti-martiou", "kathara-deftera", "pascha", "protomagia", "klidonas", "dekapentavgoustos", "agios-dimitrios", "imera-elias", "christougenna", "anniversaire", "ziua-barza"]
const FETE_IDS_SW = ["mwaka-mpya", "wanyamapori", "idd-fitr", "pasaka", "wafanyakazi", "mama", "idd-hajj", "kiswahili", "mwaka-kogwa", "nane-nane", "ndege-wanaohama", "krismasi", "anniversaire", "ziua-barza"]
const FETE_IDS_JA = ["shogatsu", "setsubun", "hinamatsuri", "hanami", "kodomo", "tanabata", "obon", "tsukimi", "kounotori", "shichi-go-san", "toji", "omisoka", "anniversaire", "ziua-barza"]
const FETE_IDS_ZH = ["yuandan", "laba", "xiaonian", "chunjie", "yuanxiao", "longtaitou", "qingming", "duanwu", "qixi", "zhongqiu", "chongyang", "dongzhi", "anniversaire", "ziua-barza"]
const FETE_IDS_KO = ["seollal", "daeboreum", "eorininal", "eobeoinal", "seokga", "dano", "boknal", "chuseok", "hangeulnal", "gimjang", "dongji", "seongtanjeol", "anniversaire", "ziua-barza"]
const FETE_IDS = EN ? FETE_IDS_EN : ES ? FETE_IDS_ES : DE ? FETE_IDS_DE : IT ? FETE_IDS_IT : RU ? FETE_IDS_RU : PL ? FETE_IDS_PL : UK ? FETE_IDS_UK : EL ? FETE_IDS_EL : SW ? FETE_IDS_SW : JA ? FETE_IDS_JA : ZH ? FETE_IDS_ZH : KO ? FETE_IDS_KO : FETE_IDS_RO
/** Clés des catalogues : le monde anglais a ses sections `courtEn` et `gramEn` (feteMoteur). */
const SEC = EN ? 'En' : ES ? 'Es' : ''

/** Noms courts des mondes dont les textes sont dans content/fetes. */
const COURT_CONTENU = (DE ? textesDe.court : IT ? textesIt.court : RU ? textesRu.court : PL ? textesPl.court : UK ? textesUk.court : SW ? textesSw.court : JA ? textesJa.court : ZH ? textesZh.court : KO ? textesKo.court : EL ? textesEl.court : undefined) as Record<string, Localized | string> | undefined

/** Nom court pour les boutons (2 lignes au plus). */
export const FETE_COURT: Record<string, string> = COURT_CONTENU
  ? Object.fromEntries(FETE_IDS.map((id) => [id, tx(COURT_CONTENU[camel(id)])]))
  : lazyObject(Object.fromEntries(FETE_IDS.map((id) => [id, () => msg(`feteMoteur.court${SEC}.${camel(id)}`)])))

/** Point de grammaire de la fête (étape 2 du menu de fête). */
export interface FeteGram {
  titre: string
  ro: string
  fr: string
  explication: string
  /** Petite question : phrase à trou (« ___ »), 3 choix, le premier est le bon (mélangés à l'affichage). */
  q: { ro: string; fr: string; choix: [string, string, string] }
}

/** Point de grammaire d'un monde dont les textes sont dans content/fetes (allemand, italien, russe, polonais, ukrainien). */
interface GramContenu { titre: Localized; ro: string; fr: string; explication: Localized; question: { ro: string } & Localized; c1: string; c2: string; c3: string }
const GRAM_CONTENU = (DE ? textesDe.gram : IT ? textesIt.gram : RU ? textesRu.gram : PL ? textesPl.gram : UK ? textesUk.gram : SW ? textesSw.gram : JA ? textesJa.gram : ZH ? textesZh.gram : KO ? textesKo.gram : EL ? textesEl.gram : undefined) as unknown as Record<string, GramContenu> | undefined

const feteGram = (id: string): FeteGram => {
  if (GRAM_CONTENU) {
    const g = GRAM_CONTENU[camel(id)]
    return { titre: tx(g.titre), ro: g.ro, fr: g.fr, explication: tx(g.explication), q: { ro: g.question.ro, fr: tx(g.question), choix: [g.c1, g.c2, g.c3] } }
  }
  const k = `feteMoteur.gram${SEC}.${camel(id)}`
  return lazyObject<FeteGram>({
    titre: () => msg(`${k}.titre`),
    ro: () => msg(`${k}.ro`),
    fr: () => msg(`${k}.fr`),
    explication: () => msg(`${k}.explication`),
    q: () => lazyObject<FeteGram['q']>({ ro: () => msg(`${k}.qRo`), fr: () => msg(`${k}.qFr`), choix: () => [msg(`${k}.c1`), msg(`${k}.c2`), msg(`${k}.c3`)] }),
  })
}

export const FETE_GRAM: Record<string, FeteGram> = Object.fromEntries(FETE_IDS.map((id) => [id, feteGram(id)]))

/** Vœux de la troupe (carte K3, Crăciun). */
export const TROUPE: [string, string][] = DE
  ? (textesDe.troupe as [string, string][])
  : IT
  ? (textesIt.troupe as [string, string][])
  : RU
  ? (textesRu.troupe as [string, string][])
  : PL
  ? (textesPl.troupe as [string, string][])
  : UK
  ? (textesUk.troupe as [string, string][])
  : EL
  ? (textesEl.troupe as [string, string][])
  : SW
  ? (textesSw.troupe as [string, string][])
  : JA
  ? (textesJa.troupe as [string, string][])
  : ZH
  ? (textesZh.troupe as [string, string][])
  : KO
  ? (textesKo.troupe as [string, string][])
  : ES
  ? [['carmen', '¡Feliz Navidad!'], ['paco', '¡Vamos a cantar villancicos!'], ['lola', '¡Felices fiestas, amigo!']]
  : EN
  ? [['peggy', 'Merry Christmas, love!'], ['olly', 'Pull a cracker with me!'], ['hamish', 'Happy Christmas, my friend.']]
  : [['bunica', 'Crăciun fericit!'], ['lilia', 'Colindăm?'], ['nanas', 'Sărbători fericite!']]

/** « Bonjour {nom}, joyeux… » ; sans prénom connu, la carte commence directement par le vœu. */
export function adresser(texte: string, nom?: string): string {
  if (nom) return texte.replace('{nom}', () => nom)
  const voeu = texte.replace(/^.*?\{nom\}(?:さん、|\s씨,)?[,:!]?\s*/, '')
  return voeu.replace(/\p{L}/u, (l) => l.toUpperCase())
}

/** Mot de la carte postale (K2). */
export function postale(feteId: string, nom?: string): { ro: string; fr: string; signe: string } {
  if (DE) {
    const p = feteId === 'ziua-barza' ? textesDe.postaleBarza : textesDe.postaleAnniv
    return { ro: adresser(p.ro, nom), fr: adresser(p.fr, nom), signe: p.signe }
  }
  if (IT) {
    const p = feteId === 'ziua-barza' ? textesIt.postaleBarza : textesIt.postaleAnniv
    return { ro: adresser(p.ro, nom), fr: adresser(p.fr, nom), signe: p.signe }
  }
  if (RU) {
    const p = feteId === 'ziua-barza' ? textesRu.postaleBarza : textesRu.postaleAnniv
    return { ro: adresser(p.ro, nom), fr: adresser(p.fr, nom), signe: p.signe }
  }
  if (PL) {
    const p = feteId === 'ziua-barza' ? textesPl.postaleBarza : textesPl.postaleAnniv
    return { ro: adresser(p.ro, nom), fr: adresser(p.fr, nom), signe: p.signe }
  }
  if (UK) {
    const p = feteId === 'ziua-barza' ? textesUk.postaleBarza : textesUk.postaleAnniv
    return { ro: adresser(p.ro, nom), fr: adresser(p.fr, nom), signe: p.signe }
  }
  if (EL) {
    const p = feteId === 'ziua-barza' ? textesEl.postaleBarza : textesEl.postaleAnniv
    return { ro: adresser(p.ro, nom), fr: adresser(p.fr, nom), signe: p.signe }
  }
  if (SW) {
    const p = feteId === 'ziua-barza' ? textesSw.postaleBarza : textesSw.postaleAnniv
    return { ro: adresser(p.ro, nom), fr: adresser(p.fr, nom), signe: p.signe }
  }
  if (JA) {
    const p = feteId === 'ziua-barza' ? textesJa.postaleBarza : textesJa.postaleAnniv
    return { ro: adresser(p.ro, nom), fr: adresser(p.fr, nom), signe: p.signe }
  }
  if (ZH) {
    const p = feteId === 'ziua-barza' ? textesZh.postaleBarza : textesZh.postaleAnniv
    return { ro: adresser(p.ro, nom), fr: adresser(p.fr, nom), signe: p.signe }
  }
  if (KO) {
    const p = feteId === 'ziua-barza' ? textesKo.postaleBarza : textesKo.postaleAnniv
    return { ro: adresser(p.ro, nom), fr: adresser(p.fr, nom), signe: p.signe }
  }
  const k = (feteId === 'ziua-barza' ? 'feteMoteur.postaleBarza' : 'feteMoteur.postaleAnniv') + SEC
  return { ro: adresser(msg(`${k}.ro`), nom), fr: adresser(msg(`${k}.fr`), nom), signe: msg(`${k}.signe`) }
}

/** Ligne de retard : « Hier, c’était… », « Il y a 4 jours, c’était… ». */
export function retardTexte(days: number, nomFr: string): string | undefined {
  if (days <= 0) return undefined
  const quand = days === 1 ? msg('feteMoteur.hier') : msg('feteMoteur.ilYa', { n: days })
  const nom = /^ton /i.test(nomFr) ? nomFr.toLowerCase() : nomFr
  return msg('feteMoteur.retard', { quand, nom })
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
