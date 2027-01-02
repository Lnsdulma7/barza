// Nombres et prix en toutes lettres, de 1 à 100, dans la langue apprise : le Marché du Jeu du jour les fait écouter et lire.
// Le roumain garde ses fonctions d'origine dans `minijeu.ts` (numberRo, leiRo).
import type { LangCode } from './langs'
import { readingOf } from './ecritures-ja'
import { annoter, rubyFor } from './ruby-lookup'
import { pinyinOf } from './ecritures-zh'

type Accord = 'one' | 'few' | 'autre'

export interface LangueDuMarche {
  /** Nombre seul, comme on compte : « uno », « veintiuno ». */
  nombre: (n: number) => string
  /** Nombre en kana (japonais) ou en pinyin (chinois), pour une phrase d'aide qui ne montre pas les lectures. */
  lecture?: (n: number) => string
  /** Monnaie du monde, accordée avec le nombre : « рубль », « рубля », « рублей ». */
  monnaie: (n: number) => string
  /** Prix complet, avec la forme du nombre qu'il faut devant la monnaie : « veintiún doblones ». */
  prix: (n: number) => string
  clients: string[]
  /** Réplique de Vulpita : le prix, puis le billet que tend le client. */
  replique: (prix: string, client: string, billet: string) => string
  /** Formes féminines de 1 et 2, quand elles existent. */
  feminin: Record<number, string>
  /** Paires qui se confondent à l'oreille dans cette langue. */
  pieges: [number, number][]
}

const dizaine = (n: number) => Math.floor(n / 10)
const unite = (n: number) => n % 10

/** 13 et 30, 14 et 40… : la fin du mot fait la différence. */
const FIN_DU_MOT: [number, number][] = [[13, 30], [14, 40], [15, 50], [16, 60], [17, 70], [18, 80], [19, 90]]
/** Russe : « четырнадцать » et « сорок » n'ont rien en commun, « двенадцать » et « двадцать » si. */
const FIN_DU_MOT_SLAVE_EST: [number, number][] = [[12, 20], ...FIN_DU_MOT.filter(([ado]) => ado !== 14 && ado !== 19)]
/** Espagnol et italien : ce sont surtout les dizaines 60 et 70 qui se ressemblent (« sesenta », « setenta »). */
const SOIXANTE_SOIXANTE_DIX: [number, number][] = [[13, 30], [60, 70], [62, 72], [63, 73], [65, 75], [66, 76], [67, 77]]

const EN_PETITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const EN_DIZAINES = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
function anglais(n: number): string {
  if (n === 100) return 'a hundred'
  if (n < 20) return EN_PETITS[n]
  return unite(n) ? `${EN_DIZAINES[dizaine(n)]}-${EN_PETITS[unite(n)]}` : EN_DIZAINES[dizaine(n)]
}

const ES_PETITS = [
  'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
]
const ES_DIZAINES = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']
function espagnol(n: number): string {
  if (n === 100) return 'cien'
  if (n < 30) return ES_PETITS[n]
  return unite(n) ? `${ES_DIZAINES[dizaine(n)]} y ${ES_PETITS[unite(n)]}` : ES_DIZAINES[dizaine(n)]
}
/** Devant un nom masculin, « uno » devient « un » et « veintiuno » devient « veintiún ». */
const espagnolDevantNom = (n: number) => espagnol(n).replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un')

const DE_PETITS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn']
const DE_DIZAINES = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig']
function allemand(n: number): string {
  if (n === 100) return 'hundert'
  if (n < 20) return DE_PETITS[n]
  const u = unite(n) === 1 ? 'ein' : DE_PETITS[unite(n)]
  return unite(n) ? `${u}und${DE_DIZAINES[dizaine(n)]}` : DE_DIZAINES[dizaine(n)]
}

const IT_PETITS = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove']
const IT_DIZAINES = ['', '', 'venti', 'trenta', 'quaranta', 'cinquanta', 'sessanta', 'settanta', 'ottanta', 'novanta']
function italien(n: number): string {
  if (n === 100) return 'cento'
  if (n < 20) return IT_PETITS[n]
  const d = IT_DIZAINES[dizaine(n)]
  const u = unite(n)
  if (u === 0) return d
  if (u === 1 || u === 8) return d.slice(0, -1) + IT_PETITS[u] // ventuno, ventotto
  return d + (u === 3 ? 'tré' : IT_PETITS[u])
}

const RU_PETITS = [
  'ноль', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать',
]
const RU_DIZAINES = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто']
const PL_PETITS = [
  'zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć', 'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście', 'szesnaście', 'siedemnaście', 'osiemnaście', 'dziewiętnaście',
]
const PL_DIZAINES = ['', '', 'dwadzieścia', 'trzydzieści', 'czterdzieści', 'pięćdziesiąt', 'sześćdziesiąt', 'siedemdziesiąt', 'osiemdziesiąt', 'dziewięćdziesiąt']
const slave = (petits: string[], dizaines: string[], cent: string) => (n: number): string => {
  if (n === 100) return cent
  if (n < 20) return petits[n]
  return unite(n) ? `${dizaines[dizaine(n)]} ${petits[unite(n)]}` : dizaines[dizaine(n)]
}
const UK_PETITS = [
  'нуль', 'один', 'два', 'три', 'чотири', "п'ять", 'шість', 'сім', 'вісім', "дев'ять", 'десять', 'одинадцять', 'дванадцять', 'тринадцять', 'чотирнадцять', "п'ятнадцять", 'шістнадцять', 'сімнадцять', 'вісімнадцять', "дев'ятнадцять",
]
const UK_DIZAINES = ['', '', 'двадцять', 'тридцять', 'сорок', "п'ятдесят", 'шістдесят', 'сімдесят', 'вісімдесят', "дев'яносто"]
const ukrainien = slave(UK_PETITS, UK_DIZAINES, 'сто')
/** « гривня » est féminin : « одна », « дві », « двадцять одна » (le dernier mot seulement ; « дванадцять » ne change pas). */
const ukrainienDevantNom = (n: number) => ukrainien(n).replace(/(^| )один$/, '$1одна').replace(/(^| )два$/, '$1дві')
const EL_PETITS = [
  'μηδέν', 'ένα', 'δύο', 'τρία', 'τέσσερα', 'πέντε', 'έξι', 'εφτά', 'οχτώ', 'εννιά', 'δέκα', 'έντεκα', 'δώδεκα', 'δεκατρία', 'δεκατέσσερα', 'δεκαπέντε', 'δεκαέξι', 'δεκαεφτά', 'δεκαοχτώ', 'δεκαεννιά',
]
const EL_DIZAINES = ['', '', 'είκοσι', 'τριάντα', 'σαράντα', 'πενήντα', 'εξήντα', 'εβδομήντα', 'ογδόντα', 'ενενήντα']
/** « ευρώ » est neutre : « ένα », « δύο », « τρία », « τέσσερα » (formes neutres, aussi dans « είκοσι ένα »). */
const grec = slave(EL_PETITS, EL_DIZAINES, 'εκατό')
const SW_PETITS = ['sifuri', 'moja', 'mbili', 'tatu', 'nne', 'tano', 'sita', 'saba', 'nane', 'tisa', 'kumi']
const SW_DIZAINES = ['', '', 'ishirini', 'thelathini', 'arobaini', 'hamsini', 'sitini', 'sabini', 'themanini', 'tisini']
/** « kumi na tatu » (13), « ishirini na tano » (25), « mia moja » (100). Les formes de 1 à 9 sont celles qui vont avec « shilingi » (classes 9/10, invariables). */
function swahili(n: number): string {
  if (n === 100) return 'mia moja'
  if (n <= 10) return SW_PETITS[n]
  const d = n < 20 ? 'kumi' : SW_DIZAINES[dizaine(n)]
  return unite(n) ? `${d} na ${SW_PETITS[unite(n)]}` : d
}
const JA_UNITES = ['', '一[いち]', '二[に]', '三[さん]', '四[よん]', '五[ご]', '六[ろく]', '七[なな]', '八[はち]', '九[きゅう]']
/** « 三十七[さんじゅうなな] » : chaque kanji avec sa lecture (よん, なな et きゅう, les formes qu'on emploie pour compter et pour les prix). */
function japonaisRuby(n: number): string {
  if (n === 0) return '零[れい]'
  if (n === 100) return '百[ひゃく]'
  const d = dizaine(n)
  return (d > 1 ? JA_UNITES[d] : '') + (d ? '十[じゅう]' : '') + JA_UNITES[unite(n)]
}
const ZH_UNITES = ['', '一[yī]', '二[èr]', '三[sān]', '四[sì]', '五[wǔ]', '六[liù]', '七[qī]', '八[bā]', '九[jiǔ]']
/** « 三[sān]十[shí]五[wǔ] » : chaque caractère avec son pinyin (11 = 十一, 20 = 二十, 100 = 一百). */
function chinoisRuby(n: number): string {
  if (n === 0) return '零[líng]'
  if (n === 100) return '一[yī]百[bǎi]'
  const d = dizaine(n)
  return (d > 1 ? ZH_UNITES[d] : '') + (d ? '十[shí]' : '') + ZH_UNITES[unite(n)]
}
const KO_UNITES = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구']
/** Nombres sino-coréens, ceux des prix : « 삼십칠 » (10 = 십, 20 = 이십 ; 1 ne se dit pas devant 십). */
function coreen(n: number): string {
  if (n === 0) return '영'
  if (n === 100) return '백'
  const d = dizaine(n)
  return (d > 1 ? KO_UNITES[d] : '') + (d ? '십' : '') + KO_UNITES[unite(n)]
}
/** 는 ou 은 selon que le mot finit par une voyelle ou une consonne (batchim). */
const finitParConsonne = (s: string) => { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0 }
const annote = (texte: string) => rubyFor(texte) ?? texte
const russe = slave(RU_PETITS, RU_DIZAINES, 'сто')
const polonais = slave(PL_PETITS, PL_DIZAINES, 'sto')

/** Accord après un nombre : 2 à 4 (sauf 12 à 14) prennent leur propre forme ; en russe, 21 s'accorde comme 1, pas en polonais. */
function accordSlave(n: number, vingtEtUnSingulier: boolean): Accord {
  if (n === 1 || (vingtEtUnSingulier && unite(n) === 1 && n !== 11)) return 'one'
  return unite(n) >= 2 && unite(n) <= 4 && dizaine(n) !== 1 ? 'few' : 'autre'
}
const ROUBLE: Record<Accord, string> = { one: 'рубль', few: 'рубля', autre: 'рублей' }
const HRYVNIA: Record<Accord, string> = { one: 'гривня', few: 'гривні', autre: 'гривень' }
const ZLOTY: Record<Accord, string> = { one: 'złoty', few: 'złote', autre: 'złotych' }

function langue(l: Omit<LangueDuMarche, 'prix'> & { devantNom?: (n: number) => string; monnaieAvant?: boolean }): LangueDuMarche {
  const devant = l.devantNom ?? l.nombre
  return { ...l, prix: (n) => (l.monnaieAvant ? `${l.monnaie(n)} ${devant(n)}` : `${devant(n)} ${l.monnaie(n)}`) }
}

const LANGUES: Partial<Record<LangCode, LangueDuMarche>> = {
  en: langue({
    nombre: anglais,
    monnaie: (n) => (n === 1 ? 'crown' : 'crowns'),
    clients: ['The lady', 'The gentleman', 'The grandmother', 'The grandfather', 'The girl', 'The boy', 'The neighbour', 'The driver'],
    replique: (prix, client, billet) => `That’s ${prix}. ${client} pays with ${billet}.`,
    feminin: {},
    pieges: FIN_DU_MOT,
  }),
  es: langue({
    nombre: espagnol,
    devantNom: espagnolDevantNom,
    monnaie: (n) => (n === 1 ? 'doblón' : 'doblones'),
    clients: ['La señora', 'El señor', 'La abuela', 'El abuelo', 'La chica', 'El chico', 'La vecina', 'El conductor'],
    replique: (prix, client, billet) => `Son ${prix}. ${client} paga con ${billet}.`,
    feminin: { 1: 'una' },
    pieges: SOIXANTE_SOIXANTE_DIX,
  }),
  de: langue({
    nombre: allemand,
    devantNom: (n) => (n === 1 ? 'eine' : allemand(n)),
    monnaie: () => 'Mark',
    clients: ['Die Dame', 'Der Herr', 'Die Oma', 'Der Opa', 'Das Mädchen', 'Der Junge', 'Die Nachbarin', 'Der Fahrer'],
    replique: (prix, client, billet) => `Das macht ${prix}. ${client} zahlt mit ${billet}.`,
    feminin: { 1: 'eine' },
    pieges: FIN_DU_MOT,
  }),
  it: langue({
    nombre: italien,
    devantNom: (n) => (n === 1 ? 'una' : italien(n)),
    monnaie: (n) => (n === 1 ? 'lira' : 'lire'),
    clients: ['La signora', 'Il signore', 'La nonna', 'Il nonno', 'La ragazza', 'Il ragazzo', 'La vicina', 'L’autista'],
    replique: (prix, client, billet) => `Sono ${prix}. ${client} paga con ${billet}.`,
    feminin: { 1: 'una' },
    pieges: SOIXANTE_SOIXANTE_DIX,
  }),
  ru: langue({
    nombre: russe,
    monnaie: (n) => ROUBLE[accordSlave(n, true)],
    clients: ['Женщина', 'Мужчина', 'Бабушка', 'Дедушка', 'Девочка', 'Мальчик', 'Соседка', 'Водитель'],
    replique: (prix, client, billet) => `С вас ${prix}. ${client} даёт ${billet}.`,
    feminin: { 1: 'одна', 2: 'две' },
    pieges: FIN_DU_MOT_SLAVE_EST,
  }),
  pl: langue({
    nombre: polonais,
    monnaie: (n) => ZLOTY[accordSlave(n, false)],
    clients: ['Ta pani', 'Ten pan', 'Babcia', 'Dziadek', 'Dziewczynka', 'Chłopiec', 'Sąsiadka', 'Kierowca'],
    replique: (prix, client, billet) => `To będzie ${prix}. ${client} daje ${billet}.`,
    feminin: { 1: 'jedna', 2: 'dwie' },
    pieges: FIN_DU_MOT,
  }),
  uk: langue({
    nombre: ukrainien,
    devantNom: ukrainienDevantNom,
    monnaie: (n) => HRYVNIA[accordSlave(n, true)],
    clients: ['Пані', 'Пан', 'Бабуся', 'Дідусь', 'Дівчинка', 'Хлопчик', 'Сусідка', 'Водій'],
    replique: (prix, client, billet) => `З вас ${prix}. ${client} дає ${billet}.`,
    feminin: { 1: 'одна', 2: 'дві' },
    pieges: FIN_DU_MOT_SLAVE_EST,
  }),
  sw: langue({
    nombre: swahili,
    monnaieAvant: true,
    monnaie: () => 'shilingi',
    clients: ['Mama', 'Baba', 'Bibi', 'Babu', 'Msichana', 'Mvulana', 'Jirani', 'Dereva'],
    replique: (prix, client, billet) => `Ni ${prix}. ${client} anatoa ${billet}.`,
    feminin: {},
    pieges: [[4, 8], [6, 7], [30, 80], [60, 70], [70, 90]],
  }),
  // Le yen s'écrit après le nombre, sans espace ; 四 se lit « よ » devant 円 (四円, 十四円).
  ja: {
    nombre: (n) => annoter(japonaisRuby(n)),
    lecture: (n) => readingOf(japonaisRuby(n)),
    monnaie: () => '円',
    prix: (n) => annoter(`${japonaisRuby(n).replace(/四\[よん\]$/, '四[よ]')}円[えん]`),
    clients: ['おばあさん', 'おじいさん', '女[おんな]の人[ひと]', '男[おとこ]の人[ひと]', '女[おんな]の子[こ]', '男[おとこ]の子[こ]', '隣[となり]の人[ひと]', '運転手[うんてんしゅ]さん'].map(annoter),
    replique: (prix, client, billet) => annoter(`${annote(prix)}です。${annote(client)}は${annote(billet)}円[えん]を出[だ]します。`),
    feminin: {},
    // « じゅうさん » et « さんじゅう » : les mêmes sons dans l'autre ordre.
    pieges: [[12, 20], ...FIN_DU_MOT],
  },
  // Le kuài (块) se dit au marché, à la place de 元 (yuán) qu'on écrit ; 2 devant 块 se dit 两 (liǎng).
  zh: {
    nombre: (n) => annoter(chinoisRuby(n)),
    lecture: (n) => pinyinOf(chinoisRuby(n)),
    monnaie: () => '块',
    prix: (n) => annoter(`${n === 2 ? '两[liǎng]' : chinoisRuby(n)}块[kuài]`),
    clients: ['阿[ā]姨[yí]', '大[dà]叔[shū]', '奶[nǎi]奶[nai]', '爷[yé]爷[ye]', '小[xiǎo]姑[gū]娘[niang]', '小[xiǎo]男[nán]孩[hái]', '邻[lín]居[jū]', '司[sī]机[jī]'].map(annoter),
    replique: (prix, client, billet) => annoter(`${annote(prix)}。${annote(client)}给[gěi]你[nǐ]${annote(billet)}块[kuài]。`),
    feminin: {},
    // « 十三 » et « 三十 » : les mêmes sons dans l'autre ordre ; 四 (sì) et 十 (shí) se confondent aussi.
    pieges: [[4, 10], ...FIN_DU_MOT],
  },
  // Le won s'écrit après le nombre, avec une espace : « 삼십칠 원 ». Les nombres sont sino-coréens.
  ko: {
    nombre: coreen,
    monnaie: () => '원',
    prix: (n) => `${coreen(n)} 원`,
    clients: ['아주머니', '아저씨', '할머니', '할아버지', '여자아이', '남자아이', '이웃 사람', '기사님'],
    replique: (prix, client, billet) => `${prix}입니다. ${client}${finitParConsonne(client) ? '은' : '는'} ${billet} 원을 내요.`,
    feminin: {},
    pieges: [[12, 20], ...FIN_DU_MOT],
  },
  el: langue({
    nombre: grec,
    monnaie: () => 'ευρώ',
    clients: ['Η κυρία', 'Ο κύριος', 'Η γιαγιά', 'Ο παππούς', 'Το κορίτσι', 'Το αγόρι', 'Η γειτόνισσα', 'Ο οδηγός'],
    replique: (prix, client, billet) => `Κάνει ${prix}. ${client} δίνει ${billet}.`,
    feminin: {},
    pieges: FIN_DU_MOT,
  }),
}

/** Nombres et prix du Marché dans cette langue ; rien pour le roumain (fonctions d'origine) ni pour une langue pas encore équipée. */
export const langueDuMarche = (lang: LangCode): LangueDuMarche | undefined => LANGUES[lang]
