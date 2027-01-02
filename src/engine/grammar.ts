// Grammaire (L0, G1-G4) : leçons, exercices rédigés, état des leçons, leçon conseillée.
// Logique pure, sans base de données, testée dans tests/grammar.test.ts.
// Décisions (2026-12-09) : maquettes Lot 6 validées ; une leçon est « acquise » à 80 % de ses exercices
// réussis à la dernière tentative ; l'accès aux leçons est libre, avec une leçon conseillée ;
// une carte FSRS par leçon acquise (table `skills`, kind « lecon »), rappelée par 3 exercices.
import type { ExerciseItem, LessonItem, Pack } from './content-types'
import { tx } from './langs'
import { gradeText, normalize, sentenceTiles, shuffle, type Rng, type Verdict } from './quiz'
import { Rating } from './skills'
import { lazyFields, lazyObject, msg } from '../i18n/lazy'

/** Thèmes de grammaire, dans l'ordre d'affichage. La clé est le 2e segment de l'ID (`gram.<thème>.<slug>`). */
export const GRAM_THEMES: { id: string; title: string; summary: string; topics: string }[] = (['noms', 'cas', 'pronoms', 'adjectifs', 'nombres', 'syntaxe', 'enbase', 'entemps', 'enconditions', 'enstructures', 'envoix', 'esbase', 'estiempos', 'esmodo', 'esestructuras', 'debase', 'detiempos', 'demodo', 'destructuren', 'itbase', 'ittempi', 'itmodo', 'itstrutture', 'rubase', 'rutemps', 'rumodo', 'rustructures', 'plbase', 'plcas', 'pltemps', 'plmode', 'plstructures', 'ukbase', 'ukcas', 'uktemps', 'ukmode', 'ukstructures', 'swbase', 'swclasses', 'swtemps', 'swmode', 'swstructures', 'elbase', 'elcas', 'eltemps', 'elmode', 'elstructures', 'jabase', 'jaformes', 'jaliens', 'jaregistres', 'zhbase', 'zhformes', 'zhliens', 'zhregistres', 'kobase', 'koformes', 'koliens', 'koregistres', 'frbase', 'frtemps', 'frmode', 'frstructures'] as const).map((id) =>
  lazyFields({ id }, { title: () => msg(`grammaireMoteur.themes.${id}.title`), summary: () => msg(`grammaireMoteur.themes.${id}.summary`), topics: () => msg(`grammaireMoteur.themes.${id}.topics`) }),
)

export const MASTERY_RATIO = 0.8

/** Thème des leçons d'anglais (`gram.en.<slug>`) : l'anglais n'a pas les thèmes du roumain, ses leçons sont regroupées ici. */
const EN_THEMES: Record<string, string[]> = {
  enbase: ['to-be-present', 'possessives', 'have-present', 'there-is', 'can', 'like-want', 'where-is', 'weather-it', 'telling-time', 'by-transport', 'adjectives-place', 'have-to', 'could-requests', 'because-so'],
  entemps: ['present-continuous', 'past-perfect', 'past-simple', 'past-continuous', 'going-to', 'present-perfect-for-since', 'simple-past-vs-perfect', 'present-perfect-experience', 'future-perfect', 'used-to', 'future-past'],
  enconditions: ['first-conditional', 'second-conditional', 'third-conditional', 'mixed-conditionals', 'unless-provided', 'wish-if-only', 'subjunctive'],
  envoix: ['passive-culture', 'passive-simple', 'passive-reporting', 'reported-speech', 'causative-verbs', 'causative-have', 'participle-clauses', 'modal-perfect', 'phrasal-verbs'],
}

/** Thème des leçons d'espagnol (`gram.es.<slug>`), regroupées comme celles de l'anglais. */
const ES_THEMES: Record<string, string[]> = {
  esbase: ['ser-present', 'tener-present', 'gustar-present', 'hora-ser', 'hay-present', 'poder-present', 'estar-lugar', 'doler-present', 'tiempo-hace', 'ir-presente', 'adjetivos-genero', 'presente-regular', 'reflexivos', 'posesivos', 'negacion', 'comparativos', 'mucho-poco', 'ir-a-infinitivo', 'ser-estar'],
  estiempos: ['perfecto-compuesto', 'preterito-regular', 'imperfecto', 'indefinido-imperfecto', 'futuro-simple', 'condicional', 'indefinido-irregular', 'estar-gerundio'],
  esmodo: ['imperativo-usted', 'imperativo-tu', 'creo-que-subj', 'subjuntivo-deseo', 'imperativo-pronombres', 'dudar-negar', 'aunque', 'relativo-subjuntivo', 'conjunciones-subj', 'subjuntivo-imperfecto'],
  esestructuras: ['pronombres-od-oi', 'por-para', 'se-impersonal', 'gustar-verbos', 'pasiva-ser', 'si-condicional', 'pluscuamperfecto', 'perifrasis', 'estilo-indirecto', 'futuro-probabilidad', 'condicional-perfecto', 'pronombres-dobles'],
}

/** Thème des leçons de russe (`gram.ru.<slug>`). */
const RU_THEMES: Record<string, string[]> = {
  rubase: ['alphabet-lire', 'etre-absent', 'ty-vy', 'moy-moya', 'u-menya-est', 'hotet-present', 'odin-dva', 'v-na-lieu', 'glagoly-at', 'glagoly-it', 'idti-v-kuda', 'bolit', 'kholodno', 'kakoy-tsvet', 'na-transporte', 'proshedshee', 'budu', 'net-genitif', 'vinitelnyy', 'nravitsya', 'iz-genitif', 'mne-grustno', 'mozhno-nado', 'vid', 'dumayu-chto', 'kotoryy', 'esli', 'tvoritelnyy', 'imperativ', 'sya', 'sravnenie', 'idti-khodit', 'buduschee-sov', 'predlogi-mesta', 'datelnyy', 'prichastie', 'deeprichastie', 'khotya', 'passiv'],
  rutemps: [],
  rumodo: [],
  rustructures: [],
}

/** Thème des leçons d'allemand (`gram.de.<slug>`) ; ajouter chaque nouvelle leçon à son thème. */
const DE_THEMES: Record<string, string[]> = {
  debase: ['sein-present', 'haben-present', 'moechten', 'uhrzeit', 'artikel-genus', 'praesens-regulaer', 'es-gibt', 'wehtun', 'es-wetter', 'farben', 'mit-dativ', 'modalverben', 'trennbare-verben', 'possessiv', 'w-fragen', 'negation', 'reflexiv'],
  detiempos: ['perfekt-haben', 'perfekt-sein', 'praeteritum', 'futur'],
  demodo: ['konjunktiv-sollte', 'irreal-wenn', 'imperativ'],
}

/** Thèmes des leçons d'italien (`gram.it.<slug>`) ; ajouter chaque nouvelle leçon à son thème. */
const IT_THEMES: Record<string, string[]> = {
  itbase: ['essere-presente', 'avere-presente', 'piacere-presente', 'che-ore-sono', 'c-e-ci-sono', 'andare-presente', 'presente-are', 'mi-fa-male', 'tempo-fa', 'colori-accordo', 'in-treno', 'pronomi-diretti', 'possessivi', 'verbi-riflessivi', 'indefiniti-negazione', 'pronomi-indiretti', 'pronomi-relativi', 'verbi-modali', 'preposizioni-articolate'],
  ittempi: ['passato-prossimo-avere','passato-prossimo-essere','futuro-semplice', 'imperfetto', 'forma-passiva', 'trapassato-prossimo', 'stare-gerundio', 'passato-remoto', 'discorso-indiretto', 'gerundio-participio'],
  itmodo: ['imperativo-lei', 'imperativo-tu', 'condizionale-presente', 'congiuntivo-presente', 'periodo-ipotetico', 'congiuntivo-imperfetto', 'periodo-ipotetico-passato'],
}

/** Thèmes des leçons de polonais (`gram.pl.<slug>`) ; ajouter chaque nouvelle leçon à son thème. */
const PL_THEMES: Record<string, string[]> = {
  plbase: ['alfabet-czytac', 'byc-present', 'bez-zaimka', 'rodzaj', 'pan-pani', 'moj-moja', 'miec', 'czasowniki-am', 'czasowniki-e', 'czasowniki-i', 'boli-mnie', 'przymiotnik', 'liczby', 'lubie-podoba', 'trzeba-mozna', 'zaimki-krotkie', 'sie', 'swoj', 'godzina', 'stopniowanie', 'liczba-mnoga'],
  plcas: ['biernik', 'nie-dopelniacz', 'w-na-gdzie', 'dopelniacz', 'do-z-od', 'narzednik', 'celownik', 'przyimki-miejsca', 'liczebniki-przypadki', 'zbiorowe', 'wolacz'],
  pltemps: ['przeszly', 'przyszly-bede', 'aspekt', 'przyszly-dokonany', 'meskoosobowy', 'isc-jechac', 'przedrostki-ruchu'],
  plmode: ['rozkazujacy', 'przypuszczajacy', 'gdyby', 'zeby', 'oby-niech'],
}

/** Thèmes des leçons d'ukrainien (`gram.uk.<slug>`) ; ajouter chaque nouvelle leçon à son thème. */
const UK_THEMES: Record<string, string[]> = {
  ukbase: ['alfavit-chytannia', 'buty-teper', 'bez-zaimennyka', 'rid', 'vy-pane', 'miy-moya', 'maty', 'dii-ayu', 'dii-eshy', 'dii-ysh', 'prykmetnyk', 'chysla', 'boliat', 'hodyna', 'mnozhyna', 'liubliu-podobaietsia', 'sia', 'porivniannia', 'svii', 'treba-mozhna'],
  ukcas: ['znakhidnyi', 'nemaie', 'de-v-na', 'do-z-vid', 'rodovyi', 'orudnyi', 'zaimennyky-vidminky', 'davalnyi', 'chyslivnyky-vidminky', 'prykmetnyk-vidminky', 'pryimennyky-mistsia', 'klychnyi'],
  uktemps: ['ity-yikhaty', 'mynulyi', 'maibutnie-budu', 'vydy', 'pryystavky-rukhu', 'maibutnie-zov'],
  ukmode: ['yakby', 'umovnyi', 'nakaz', 'shchob', 'nekhai-oby'],
  ukstructures: ['yakyi', 'nepriama-mova', 'bezosobovi-no-to', 'khoch-popry', 'chym-tym', 'diieprykmetnyk', 'diiepryslivnyk', 'imennyk-vid-diieslova', 'sia-bezosobove', 'strazhdalnyi-stan', 'poriadok-sliv', 'zbirni'],
}

/** Thèmes des leçons de grec (`gram.el.<slug>`) ; ajouter chaque nouvelle leçon à son thème. */
const EL_THEMES: Record<string, string[]> = {
  elbase: ['alfavito', 'eimai', 'arthro-genos', 'arthro-aoristo', 'echo', 'rimata-o', 'rimata-ao', 'plithyntikos', 'epitheto', 'ktitika', 'arithmoi', 'ora-meres', 'erotimatika', 'arnisi', 'sygkritika', 'imerominia-kairos', 'epirrimata', 'ypertatiko'],
  elcas: ['aitiatiki', 'prothesis-se-apo', 'geniki', 'antonymies', 'prothesis-topou', 'deiktikes', 'syndyasmos-klitikon', 'plithyntikos-anomala', 'geniki-plithyntiki'],
  eltemps: ['aoristos', 'anomala-aoristou', 'mellontas', 'paratatikos', 'rimata-omai', 'paratatikos-aoristos', 'parakeimenos', 'stigmiaios-synechis'],
  elmode: ['mou-aresei', 'theloboro-na', 'ypotaktiki-na', 'prostaktiki', 'synthiki-an', 'ypo-protasi-eicha'],
  elstructures: ['oti-pos', 'schetiki-pou', 'syndesmoi', 'arnisi-kanenas', 'pathitiki-foni', 'metochi-menos', 'ontas', 'aplo-apodosi', 'taxi-lexeon', 'schetiki-opoios', 'apoteleso', 'aitia-epeidi', 'paragogi', 'aoristos-ypotaktiki'],
}

/** Thèmes des leçons de swahili (`gram.sw.<slug>`) ; ajouter chaque nouvelle leçon à son thème. */
const SW_THEMES: Record<string, string[]> = {
  swbase: ['matamshi', 'ni-si', 'salamu', 'viwakilishi', 'swali', 'kiambishi-nafsi', 'kuwa-na', 'nambari', 'saa'],
  swclasses: ['m-wa', 'ki-vi', 'm-mi', 'ji-ma', 'n-n', 'u-u', 'kivumishi', 'viashiria', 'a-unganifu', 'vimiliki', 'mahali-ni', 'kiambishi-tendwa', 'po-ko-mo', 'pa-ku-mu', 'ote-enyewe-ingine'],
  swtemps: ['na-sasa', 'li-zamani', 'ta-baadaye', 'me-timilifu', 'kukanusha-sasa', 'kukanusha-zamani', 'kukanusha-baadaye', 'ja-bado', 'hu-mazoea', 'ka-hadithi', 'ki-wakati', 'kuwa-mchanganyiko', 'po-wakati'],
  swmode: ['amri', 'ki-sharti', 'nge-ngali', 'e-ili'],
  swstructures: ['kulinganisha', 'amba', 'ye-o', 'tendea', 'tendwa', 'sababisha', 'tendana', 'tendeka', 'ji-nafsi', 'rejeshi-hasi', 'viunganishi', 'ndiye-ndicho'],
}

/** Thèmes des leçons de chinois (`gram.zh.<slug>`). */
const ZH_THEMES: Record<string, string[]> = {
  zhbase: ['shi-de', 'ma-ne', 'bu-mei', 'you', 'de-possession', 'zhe-na', 'liangci', 'shuzi', 'shijian', 'weizhi', 'hen-xingrongci', 'xiang-yao', 'hui-neng', 'le-wancheng', 'shei-shenme'],
  zhformes: ['ye-dou', 'zai-jinxing', 'guo', 'le-xinshijian', 'bi-bijiao', 'geng-zui', 'cong-dao', 'gen-he', 'yinwei-suoyi', 'danshi-keshi', 'ruguo', 'de-buyu', 'jieguo-buyu', 'fangxiang-buyu', 'yixia'],
  zhliens: ['ba-zi', 'bei-beidong', 'lian-dou', 'yue-yue', 'yi-jiu', 'suiran', 'zhiyou-cai', 'budan-erqie', 'keyi-buyu', 'shiyi-jianyu', 'cunxian-ju', 'zhuanyi-shi', 'fuci-cai-jiu', 'yijing-hai', 'dui-guanyu'],
  zhregistres: ['bi-jiaowei', 'tuiduan', 'fanwen', 'yiwei-yijue', 'jixiang', 'xiang-zhi-yu', 'jiegou-shumian', 'fuju-dingyu', 'chengyu-yongfa', 'zhuyu-hua', 'zhuan-zhe', 'zhengshi-koyu'],
}

/** Thèmes des leçons de japonais (`gram.ja.<slug>`) ; ajouter chaque nouvelle leçon à son thème. */
const JA_THEMES: Record<string, string[]> = {
  jabase: ['wa-desu', 'ka-shitsumon', 'no-shoyuu', 'kore-sore-are', 'kono-sono-ano', 'ko-so-a-do-basho', 'i-keiyoushi', 'na-keiyoushi', 'masu-genzai', 'wo-mokutekigo', 'ni-he-de', 'masu-kako', 'arimasu-imasu', 'kazu-josuushi', 'mo-to-ya'],
  jaformes: ['te-kei', 'te-kudasai', 'te-imasu', 'nai-kei', 'ta-kei-futsu', 'futsuukei', 'tai-hoshii', 'ga-kedo', 'dekiru-kanou', 'hou-ga-ii', 'hikaku', 'temo-ii', 'nakereba', 'naru-suru', 'mae-ato'],
  jaliens: ['tara-conditionnel', 'ba-conditionnel', 'to-nara', 'ukemi', 'shieki', 'ishi-kei', 'rashii-sou-you', 'te-miru-oku-shimau', 'tsunagu-kakeru', 'rentaikei', 'koto-no', 'hazu-kamoshirenai', 'youni', 'ageru-morau-kureru', 'sugiru-yasui'],
  jaregistres: ['sonkeigo', 'kenjougo', 'teineigo-keigo', 'shieki-ukemi', 'ni-yotte-ni-tsuite', 'wake-mono', 'bakari-dake', 'nagara-tsutsu-toki', 'gimu-ganbou', 'kako-reikei', 'bunshou-taii', 'ni-chigainai-hazu'],
}

/** Thèmes des leçons de coréen (`gram.ko.<slug>`) ; ajouter chaque nouvelle leçon à son thème. */
const KO_THEMES: Record<string, string[]> = {
  kobase: ['particules-theme-sujet', 'ida-yeyo', 'eul-reul', 'e-eseo', 'haeyoche-present', 'hapnida', 'an-ji-anta', 'itda-eopda', 'i-geu-jeo', 'chiffres-sino-natifs', 'compteurs', 'wa-gwa-hago-do', 'ui-possessif', 'juseyo-imperatif', 'heure-date'],
  koformes: ['passe-eot', 'futur-eulgeoyeyo', 'go-sipda', 'su-itda', 'eoya-hada', 'eodo-doeda', 'ji-maseyo', 'go-enchainer', 'eoseo', 'eunikka', 'eulkkayo', 'irreguliers-b-d', 'irreguliers-eu-reu', 'eureo-gada', 'comparer-boda'],
  koliens: ['adnominal', 'geot-gatda', 'ryeogo-hada', 'gi-ttaemune', 'neunde', 'myeon', 'geona', 'neun-dongan', 'jeon-hu', 'eo-boda', 'go-itda-eo-itda', 'passif', 'causatif', 'ge-doeda', 'discours-rapporte'],
  koregistres: ['neun-barame', 'neurago', 'ppeonhada', 'eulsurok', 'deoni', 'jamaja', 'eulrende', 'geodeunyo-janayo', 'eulmanhada', 'neun-pyeonida', 'honorifique-si', 'niveaux-de-parole'],
}

/** Thèmes des leçons de français (`gram.fr.<slug>`) ; ajouter chaque nouvelle leçon à son thème. */
const FR_THEMES: Record<string, string[]> = {
  frbase: [],
  frtemps: [],
  frmode: [],
}

/** Retire l'indice final entre parenthèses (« … дома. (работать) ») : il s'affiche, mais n'est pas lu à voix haute. */
function withoutHint(text: string): string {
  return text.replace(/([.!?…。！？」])\s*\([^()]*\)\s*$/, '$1')
}

export function themeOfLesson(id: string): string {
  const [, theme, slug] = id.split('.')
  if (theme === 'en') return Object.entries(EN_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'enstructures'
  if (theme === 'es') return Object.entries(ES_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'esestructuras'
  if (theme === 'fr') return Object.entries(FR_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'frstructures'
  if (theme === 'ru') return Object.entries(RU_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'rustructures'
  if (theme === 'pl') return Object.entries(PL_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'plstructures'
  if (theme === 'uk') return Object.entries(UK_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'ukstructures'
  if (theme === 'zh') return Object.entries(ZH_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'zhregistres'
  if (theme === 'ja') return Object.entries(JA_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'jaregistres'
  if (theme === 'ko') return Object.entries(KO_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'koregistres'
  if (theme === 'sw') return Object.entries(SW_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'swstructures'
  if (theme === 'el') return Object.entries(EL_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'elstructures'
  if (theme === 'de') return Object.entries(DE_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'destructuren'
  if (theme === 'it') return Object.entries(IT_THEMES).find(([, slugs]) => slugs.includes(slug))?.[0] ?? 'itstrutture'
  return theme ?? 'divers'
}

export function themeTitle(id: string): string {
  return GRAM_THEMES.find((t) => t.id === id)?.title ?? id
}

/**
 * Ordre d'apprentissage des leçons, par langue. Sans lui, elles suivent l'ordre alphabétique des packs, donc des thèmes de
 * vocabulaire. Une leçon absente de la liste passe à la fin.
 */
const ORDRE_LECONS: Record<string, string[]> = {
  zh: [
    // A1
    'shi-de', 'ma-ne', 'bu-mei', 'you', 'de-possession', 'zhe-na', 'liangci', 'shuzi', 'shijian', 'weizhi', 'hen-xingrongci', 'xiang-yao', 'hui-neng', 'le-wancheng', 'shei-shenme',
    // A2
    'ye-dou', 'zai-jinxing', 'guo', 'le-xinshijian', 'bi-bijiao', 'geng-zui', 'cong-dao', 'gen-he', 'yinwei-suoyi', 'danshi-keshi', 'ruguo', 'de-buyu', 'jieguo-buyu', 'fangxiang-buyu', 'yixia',
    // B1
    'ba-zi', 'bei-beidong', 'lian-dou', 'yue-yue', 'yi-jiu', 'suiran', 'zhiyou-cai', 'budan-erqie', 'keyi-buyu', 'shiyi-jianyu', 'cunxian-ju', 'zhuanyi-shi', 'fuci-cai-jiu', 'yijing-hai', 'dui-guanyu',
    // B2
    'bi-jiaowei', 'tuiduan', 'fanwen', 'yiwei-yijue', 'jixiang', 'xiang-zhi-yu', 'jiegou-shumian', 'fuju-dingyu', 'chengyu-yongfa', 'zhuyu-hua', 'zhuan-zhe', 'zhengshi-koyu',
  ],
  ko: [
    // A1
    'particules-theme-sujet', 'ida-yeyo', 'eul-reul', 'e-eseo', 'haeyoche-present', 'hapnida', 'an-ji-anta', 'itda-eopda', 'i-geu-jeo', 'chiffres-sino-natifs', 'compteurs', 'wa-gwa-hago-do', 'ui-possessif', 'juseyo-imperatif', 'heure-date',
    // A2
    'passe-eot', 'futur-eulgeoyeyo', 'go-sipda', 'su-itda', 'eoya-hada', 'eodo-doeda', 'ji-maseyo', 'go-enchainer', 'eoseo', 'eunikka', 'eulkkayo', 'irreguliers-b-d', 'irreguliers-eu-reu', 'eureo-gada', 'comparer-boda',
    // B1
    'adnominal', 'geot-gatda', 'ryeogo-hada', 'gi-ttaemune', 'neunde', 'myeon', 'geona', 'neun-dongan', 'jeon-hu', 'eo-boda', 'go-itda-eo-itda', 'passif', 'causatif', 'ge-doeda', 'discours-rapporte',
    // B2
    'neun-barame', 'neurago', 'ppeonhada', 'eulsurok', 'deoni', 'jamaja', 'eulrende', 'geodeunyo-janayo', 'eulmanhada', 'neun-pyeonida', 'honorifique-si', 'niveaux-de-parole',
  ],
  ja: [
    // A1
    'wa-desu', 'ka-shitsumon', 'no-shoyuu', 'kore-sore-are', 'kono-sono-ano', 'ko-so-a-do-basho', 'i-keiyoushi', 'na-keiyoushi', 'masu-genzai', 'wo-mokutekigo', 'ni-he-de', 'masu-kako', 'arimasu-imasu', 'kazu-josuushi', 'mo-to-ya',
    // A2
    'te-kei', 'te-kudasai', 'te-imasu', 'nai-kei', 'ta-kei-futsu', 'futsuukei', 'tai-hoshii', 'ga-kedo', 'dekiru-kanou', 'hou-ga-ii', 'hikaku', 'temo-ii', 'nakereba', 'naru-suru', 'mae-ato',
    // B1
    'tara-conditionnel', 'ba-conditionnel', 'to-nara', 'ukemi', 'shieki', 'ishi-kei', 'rashii-sou-you', 'te-miru-oku-shimau', 'tsunagu-kakeru', 'rentaikei', 'koto-no', 'hazu-kamoshirenai', 'youni', 'ageru-morau-kureru', 'sugiru-yasui',
    // B2
    'sonkeigo', 'kenjougo', 'teineigo-keigo', 'shieki-ukemi', 'ni-yotte-ni-tsuite', 'wake-mono', 'bakari-dake', 'nagara-tsutsu-toki', 'gimu-ganbou', 'kako-reikei', 'bunshou-taii', 'ni-chigainai-hazu',
  ],
  el: [
    // A1
    'alfavito', 'eimai', 'arthro-genos', 'arthro-aoristo', 'echo', 'rimata-o', 'rimata-ao', 'aitiatiki', 'plithyntikos', 'epitheto', 'ktitika', 'arithmoi', 'ora-meres', 'erotimatika', 'arnisi', 'prothesis-se-apo',
    // A2
    'mou-aresei', 'theloboro-na', 'geniki', 'antonymies', 'aoristos', 'anomala-aoristou', 'mellontas', 'paratatikos', 'sygkritika', 'prothesis-topou', 'rimata-omai', 'imerominia-kairos', 'deiktikes', 'epirrimata',
    // B1
    'ypotaktiki-na', 'prostaktiki', 'oti-pos', 'schetiki-pou', 'paratatikos-aoristos', 'parakeimenos', 'syndyasmos-klitikon', 'synthiki-an', 'plithyntikos-anomala', 'geniki-plithyntiki', 'syndesmoi', 'arnisi-kanenas', 'stigmiaios-synechis',
    // B2
    'pathitiki-foni', 'ypo-protasi-eicha', 'metochi-menos', 'ontas', 'aplo-apodosi', 'taxi-lexeon', 'ypertatiko', 'schetiki-opoios', 'apoteleso', 'aitia-epeidi', 'paragogi', 'aoristos-ypotaktiki',
  ],
  sw: [
    // A1
    'matamshi', 'ni-si', 'salamu', 'viwakilishi', 'swali', 'm-wa', 'ki-vi', 'm-mi', 'ji-ma', 'n-n', 'u-u', 'kiambishi-nafsi', 'na-sasa', 'kuwa-na', 'nambari', 'saa',
    // A2
    'kivumishi', 'viashiria', 'a-unganifu', 'vimiliki', 'li-zamani', 'ta-baadaye', 'me-timilifu', 'amri', 'mahali-ni', 'kiambishi-tendwa', 'kukanusha-sasa', 'kukanusha-zamani', 'kukanusha-baadaye', 'po-ko-mo',
    // B1
    'pa-ku-mu', 'ja-bado', 'hu-mazoea', 'ka-hadithi', 'ki-sharti', 'nge-ngali', 'e-ili', 'kulinganisha', 'amba', 'ye-o', 'tendea', 'tendwa', 'ki-wakati',
    // B2
    'sababisha', 'tendana', 'tendeka', 'ji-nafsi', 'rejeshi-hasi', 'ote-enyewe-ingine', 'kuwa-mchanganyiko', 'viunganishi', 'ndiye-ndicho', 'po-wakati',
  ],
  uk: [
    // A1
    'alfavit-chytannia', 'buty-teper', 'vy-pane', 'bez-zaimennyka', 'rid', 'miy-moya', 'maty', 'dii-ayu', 'dii-ysh', 'dii-eshy', 'znakhidnyi', 'nemaie', 'prykmetnyk', 'chysla', 'de-v-na', 'boliat',
    // A2
    'liubliu-podobaietsia', 'treba-mozhna', 'sia', 'mnozhyna', 'orudnyi', 'rodovyi', 'do-z-vid', 'hodyna', 'ity-yikhaty', 'mynulyi', 'maibutnie-budu', 'porivniannia', 'svii', 'zaimennyky-vidminky',
    // B1
    'vydy', 'maibutnie-zov', 'nakaz', 'davalnyi', 'pryimennyky-mistsia', 'yakyi', 'shchob', 'pryystavky-rukhu', 'nepriama-mova', 'yakby', 'umovnyi', 'chyslivnyky-vidminky', 'prykmetnyk-vidminky',
    // B2
    'sia-bezosobove', 'strazhdalnyi-stan', 'bezosobovi-no-to', 'imennyk-vid-diieslova', 'diieprykmetnyk', 'diiepryslivnyk', 'khoch-popry', 'chym-tym', 'nekhai-oby', 'poriadok-sliv', 'klychnyi', 'zbirni',
  ],
  pl: [
    // A1
    'alfabet-czytac', 'byc-present', 'pan-pani', 'bez-zaimka', 'rodzaj', 'moj-moja', 'miec', 'czasowniki-am', 'czasowniki-i', 'czasowniki-e', 'biernik', 'nie-dopelniacz', 'przymiotnik', 'liczby', 'w-na-gdzie', 'boli-mnie',
    // A2
    'lubie-podoba', 'trzeba-mozna', 'sie', 'liczba-mnoga', 'narzednik', 'dopelniacz', 'do-z-od', 'godzina', 'isc-jechac', 'przeszly', 'przyszly-bede', 'zaimki-krotkie', 'swoj', 'stopniowanie',
    // B1
    'aspekt', 'przyszly-dokonany', 'rozkazujacy', 'meskoosobowy', 'celownik', 'przyimki-miejsca', 'ktory', 'zeby', 'przypuszczajacy', 'gdyby', 'przedrostki-ruchu', 'liczebniki-przypadki', 'mowa-zalezna',
    // B2
    'sie-bezosobowe', 'strona-bierna', 'bezosobowe-no-to', 'rzeczownik-odczasownikowy', 'imieslow-przymiotnikowy', 'imieslow-przyslowkowy', 'choc-mimo', 'im-tym', 'oby-niech', 'wolacz', 'zbiorowe', 'szyk-zdania',
  ],
}
const RANGS = new Map<string, number>(Object.entries(ORDRE_LECONS).flatMap(([lang, slugs]) => slugs.map((s, i) => [`gram.${lang}.${s}`, i] as const)))

/** Range les leçons d'une langue qui a un ordre d'apprentissage ; les autres langues gardent l'ordre des packs. */
function parOrdre(lessons: LessonItem[]): LessonItem[] {
  if (!lessons.some((l) => RANGS.has(l.id))) return lessons
  const rang = (l: LessonItem) => RANGS.get(l.id) ?? RANGS.size
  return [...lessons].sort((a, b) => rang(a) - rang(b))
}

export interface GrammarIndex {
  /** Leçons dans l'ordre d'apprentissage de la langue, sinon dans l'ordre des packs. */
  lessons: LessonItem[]
  lessonById: Map<string, LessonItem>
  exercises: Map<string, ExerciseItem>
  /** Exercice → leçon qui le contient. */
  lessonOfExercise: Map<string, string>
}

export function indexGrammar(packs: Pack[]): GrammarIndex {
  const trouvees: LessonItem[] = []
  const exercises = new Map<string, ExerciseItem>()
  for (const p of packs)
    for (const it of p.items) {
      if (it.deprecated) continue
      if (it.type === 'lesson') trouvees.push(it)
      else if (it.type === 'exercise') exercises.set(it.id, it)
    }
  const lessons = parOrdre(trouvees)
  const lessonOfExercise = new Map<string, string>()
  for (const l of lessons) for (const e of l.exercises) if (!lessonOfExercise.has(e)) lessonOfExercise.set(e, l.id)
  return { lessons, lessonById: new Map(lessons.map((l) => [l.id, l])), exercises, lessonOfExercise }
}

/** Thèmes qui ont au moins une leçon, dans l'ordre de GRAM_THEMES (les inconnus à la fin). */
export function themesWithLessons(idx: GrammarIndex): { id: string; title: string; lessons: LessonItem[] }[] {
  const by = new Map<string, LessonItem[]>()
  for (const l of idx.lessons) {
    const t = themeOfLesson(l.id)
    by.set(t, [...(by.get(t) ?? []), l])
  }
  const known = GRAM_THEMES.filter((t) => by.has(t.id)).map((t) => ({ id: t.id, title: t.title, lessons: by.get(t.id)! }))
  const other = [...by.keys()].filter((k) => !GRAM_THEMES.some((t) => t.id === k)).map((k) => ({ id: k, title: k, lessons: by.get(k)! }))
  return [...known, ...other]
}

// ————— Questions —————

export type GramKind = ExerciseItem['kind']

export interface GramQuestion {
  key: string
  exerciseId: string
  kind: GramKind
  instruction: string
  /** cloze : texte avant / après le trou. */
  cloze?: { before: string; after: string }
  /** Énoncé (transform, choice) ou phrase à corriger (error-spot). */
  prompt: string
  /** Propositions (cloze à choix, choice). */
  choices?: string[]
  /** error-spot : les mots à toucher. order : les tuiles mélangées. */
  tokens?: string[]
  /** Indices des mots fautifs (error-spot). */
  wrongTokens?: number[]
  /** Réponses acceptées (texte). */
  accepted: string[]
  /** Réponse affichée à la correction. */
  answer: string
  /** Phrase roumaine complète et correcte, pour l'audio. */
  speak: string
  translation: string
  explain?: string
}

const DEFAULT_INSTRUCTIONS: Record<GramKind, string> = lazyObject({
  cloze: () => msg('grammaireMoteur.instructions.cloze'),
  order: () => msg('grammaireMoteur.instructions.order'),
  transform: () => msg('grammaireMoteur.instructions.transform'),
  'error-spot': () => msg('grammaireMoteur.instructions.errorSpot'),
  'minimal-pair': () => msg('grammaireMoteur.instructions.minimalPair'),
  choice: () => msg('grammaireMoteur.instructions.choice'),
})

const HOLE = /\{\{(.+?)\}\}/

/** Mots d'une phrase à toucher (error-spot) : séparés par les espaces, ponctuation collée gardée. */
export function wordsOf(sentence: string): string[] {
  return sentence.trim().split(/\s+/)
}

/** Construit la question d'un exercice. Renvoie undefined si l'exercice est mal formé. */
export function toQuestion(ex: ExerciseItem, rng: Rng, n = 0): GramQuestion | undefined {
  const base = {
    key: `${ex.id}#${n}`,
    exerciseId: ex.id,
    kind: ex.kind,
    instruction: ex.instruction ? tx(ex.instruction) : DEFAULT_INSTRUCTIONS[ex.kind],
    translation: ex.fr,
    explain: ex.explain ? tx(ex.explain) : undefined,
  }
  const first = ex.accept['1'] ?? []
  switch (ex.kind) {
    case 'cloze': {
      const m = ex.prompt.match(HOLE)
      if (!m || m.index === undefined || !first.length) return undefined
      const before = ex.prompt.slice(0, m.index)
      const after = ex.prompt.slice(m.index + m[0].length)
      const answer = first[0]
      const choices = ex.options ? shuffle(ex.options, rng) : undefined
      return { ...base, cloze: { before, after }, prompt: ex.prompt, choices, accepted: first, answer, speak: before + answer + withoutHint(after) }
    }
    case 'choice': {
      if (!ex.options || !first.length) return undefined
      return { ...base, prompt: ex.prompt, choices: shuffle(ex.options, rng), accepted: first, answer: first[0], speak: first[0] }
    }
    case 'transform':
      if (!first.length) return undefined
      return { ...base, prompt: ex.prompt, accepted: first, answer: first[0], speak: first[0] }
    case 'order': {
      const answer = first[0] ?? ex.prompt
      const tiles = sentenceTiles(answer)
      let mixed = shuffle(tiles, rng)
      for (let i = 0; i < 5 && mixed.join(' ') === tiles.join(' ') && tiles.length > 1; i++) mixed = shuffle(tiles, rng)
      return { ...base, prompt: '', tokens: mixed, accepted: first.length ? first : [ex.prompt], answer, speak: answer }
    }
    case 'error-spot': {
      const tokens = wordsOf(ex.prompt)
      const faux = (ex.accept.faux ?? []).map(normalize)
      const wrongTokens = tokens.map((t, i) => (faux.includes(normalize(t)) ? i : -1)).filter((i) => i >= 0)
      const correct = ex.accept.correct ?? []
      if (!wrongTokens.length || !correct.length) return undefined
      return { ...base, prompt: ex.prompt, tokens, wrongTokens, accepted: correct, answer: correct[0], speak: correct[0] }
    }
    default:
      return undefined
  }
}

/** Les questions d'une leçon, mélangées. */
export function lessonQuestions(lesson: LessonItem, idx: GrammarIndex, rng: Rng): GramQuestion[] {
  const out: GramQuestion[] = []
  for (const id of shuffle(lesson.exercises, rng)) {
    const ex = idx.exercises.get(id)
    const q = ex && toQuestion(ex, rng)
    if (q) out.push(q)
  }
  return out
}

/**
 * Correction. `answer` : texte tapé, proposition choisie, phrase reconstituée (order)
 * ou indice du mot touché (error-spot).
 */
export function gradeGram(q: GramQuestion, answer: string | number): Verdict {
  if (q.kind === 'error-spot') return typeof answer === 'number' && q.wrongTokens!.includes(answer) ? 'juste' : 'faux'
  if (q.choices) return q.accepted.map(normalize).includes(normalize(String(answer))) ? 'juste' : 'faux'
  return gradeText(String(answer), q.accepted)
}

/** Texte de la réponse donnée, pour le journal (error-spot : le mot touché). */
export function givenText(q: GramQuestion, answer: string | number): string {
  return typeof answer === 'number' ? (q.tokens?.[answer] ?? '') : answer
}

// ————— Session de leçon —————

export interface GramSession {
  queue: GramQuestion[]
  total: number
  answered: number
  firstTry: number
  combo: number
  bestCombo: number
  /** Exercices ratés au premier essai. */
  missed: string[]
}

export function startGramSession(questions: GramQuestion[]): GramSession {
  return { queue: questions, total: questions.length, answered: 0, firstTry: 0, combo: 0, bestCombo: 0, missed: [] }
}

/**
 * Passe à la suite. Une question ratée revient une fois, en fin de file (deuxième essai, non compté dans le score).
 * « presque » compte comme réussi mais casse le combo (décision du 2026-12-09).
 */
export function answerGram(s: GramSession, verdict: Verdict, retries = true): GramSession {
  const [q, ...rest] = s.queue
  if (!q) return s
  const retry = q.key.endsWith('#retry')
  const ok = verdict !== 'faux'
  const next: GramSession = { ...s, queue: rest, answered: retry ? s.answered : s.answered + 1 }
  if (!retry) {
    if (ok) next.firstTry++
    else next.missed = [...s.missed, q.exerciseId]
  }
  next.combo = verdict === 'juste' ? s.combo + 1 : 0
  next.bestCombo = Math.max(s.bestCombo, next.combo)
  if (!ok && !retry && retries) next.queue = [...rest, { ...q, key: `${q.exerciseId}#retry` }]
  return next
}

/** Épée (v0.16.3) : la question en tête est sautée pour de bon, hors du total si elle n'avait jamais été posée. */
export function skipGram(s: GramSession): GramSession {
  const [q, ...rest] = s.queue
  if (!q) return s
  return { ...s, queue: rest, total: q.key.endsWith('#retry') ? s.total : s.total - 1 }
}

export function isGramRetry(q: GramQuestion): boolean {
  return q.key.endsWith('#retry')
}

// ————— État des leçons —————

export interface AttemptLike {
  itemId: string
  exercise: string
  correct: boolean
  verdict?: Verdict
  at: Date
}

export type LessonState = 'nouvelle' | 'encours' | 'acquise' | 'arevoir'

export interface LessonProgress {
  state: LessonState
  /** Part des exercices dont la dernière tentative est réussie. */
  score: number
  done: number
  total: number
  lastAt?: Date
}

/** Préfixe des tentatives d'exercices de grammaire dans la table `attempts`. */
export const GRAM_ATTEMPT = 'gram:'

/** Dernière tentative de chaque exercice. */
export function latestByExercise(attempts: AttemptLike[]): Map<string, AttemptLike> {
  const m = new Map<string, AttemptLike>()
  for (const a of attempts) {
    if (!a.exercise.startsWith(GRAM_ATTEMPT)) continue
    const prev = m.get(a.itemId)
    if (!prev || prev.at.getTime() <= a.at.getTime()) m.set(a.itemId, a)
  }
  return m
}

/**
 * État d'une leçon d'après la dernière tentative de chacun de ses exercices.
 * `due` : rappel de la leçon arrivé à échéance (révision espacée, à brancher) → « à revoir ».
 */
export function lessonProgress(lesson: LessonItem, latest: Map<string, AttemptLike>, due = false): LessonProgress {
  const total = lesson.exercises.length
  let done = 0
  let ok = 0
  let lastAt: Date | undefined
  for (const id of lesson.exercises) {
    const a = latest.get(id)
    if (!a) continue
    done++
    if (a.correct) ok++
    if (!lastAt || a.at > lastAt) lastAt = a.at
  }
  const score = total ? ok / total : 0
  let state: LessonState = done === 0 ? 'nouvelle' : score >= MASTERY_RATIO ? 'acquise' : 'encours'
  if (state === 'acquise' && due) state = 'arevoir'
  return { state, score, done, total, lastAt }
}

/** Erreurs récentes (ratés) par leçon, à partir des tentatives de grammaire. */
export function recentMisses(attempts: AttemptLike[], idx: GrammarIndex, since: Date): Map<string, number> {
  const m = new Map<string, number>()
  for (const a of attempts) {
    if (!a.exercise.startsWith(GRAM_ATTEMPT) || a.correct || a.at < since) continue
    const l = idx.lessonOfExercise.get(a.itemId)
    if (l) m.set(l, (m.get(l) ?? 0) + 1)
  }
  return m
}

/**
 * Leçon conseillée (L0) : d'abord une leçon « à revoir », puis la leçon non acquise qui a le plus d'erreurs
 * récentes, puis une leçon en cours, puis la première nouvelle (en commençant par le niveau du test).
 */
export function recommendLesson(
  idx: GrammarIndex,
  progress: Map<string, LessonProgress>,
  misses: Map<string, number>,
  level?: string,
): { lesson: LessonItem; reason: string } | undefined {
  const ls = idx.lessons
  const st = (l: LessonItem) => progress.get(l.id)?.state ?? 'nouvelle'
  const due = ls.find((l) => st(l) === 'arevoir')
  if (due) return { lesson: due, reason: msg('grammaireMoteur.reasons.revoir') }
  const withMisses = ls
    .filter((l) => st(l) !== 'acquise' && (misses.get(l.id) ?? 0) > 0)
    .sort((a, b) => (misses.get(b.id) ?? 0) - (misses.get(a.id) ?? 0))[0]
  if (withMisses) {
    const n = misses.get(withMisses.id)!
    return { lesson: withMisses, reason: msg('grammaireMoteur.reasons.erreurs', { n }) }
  }
  const started = ls.find((l) => st(l) === 'encours')
  if (started) return { lesson: started, reason: msg('grammaireMoteur.reasons.commencee') }
  const fresh = ls.filter((l) => st(l) === 'nouvelle')
  const atLevel = level ? fresh.find((l) => l.level.startsWith(level.slice(0, 2))) : undefined
  const pick = atLevel ?? fresh[0]
  if (pick) return { lesson: pick, reason: msg('grammaireMoteur.reasons.prochaine') }
  return undefined
}

// ————— Mémo (G4) —————

/** Tableaux Markdown d'un texte, chacun avec la ligne de texte qui le précède s'il y en a une. */
export function markdownTables(md: string): string[] {
  const out: string[] = []
  let cur: string[] = []
  for (const line of md.split('\n')) {
    if (line.trim().startsWith('|')) cur.push(line)
    else if (cur.length) {
      out.push(cur.join('\n'))
      cur = []
    }
  }
  if (cur.length) out.push(cur.join('\n'))
  return out
}

/** Durée estimée d'une leçon, en minutes (lecture + ~40 s par exercice). */
export function lessonMinutes(lesson: LessonItem): number {
  return Math.max(3, Math.round(2 + (lesson.exercises.length * 40) / 60))
}

// ————— Rappel espacé des leçons (validé par Léo le 2026-12-09 : une carte FSRS par leçon) —————

/** Nombre d'exercices d'un rappel de leçon (« À revoir »). */
export const RECALL_SIZE = 3

/**
 * Note FSRS d'une série d'exercices d'après la réussite au premier essai :
 * ≥ 80 % → Good, ≥ 50 % → Hard, sinon Again (rappel de 3 : 3/3 Good, 2/3 Hard, 0-1/3 Again).
 */
export function lessonGrade(rate: number): Rating.Good | Rating.Hard | Rating.Again {
  if (rate >= MASTERY_RATIO) return Rating.Good
  if (rate >= 0.5) return Rating.Hard
  return Rating.Again
}

/**
 * Faut-il noter la carte de la leçon à la fin d'une série ? La carte est créée à la première
 * acquisition (≥ 80 %) ; ensuite, chaque série complète ou chaque rappel la note.
 */
export function shouldGradeLesson(hasSkill: boolean, rate: number): boolean {
  return hasSkill || rate >= MASTERY_RATIO
}

/** Les questions d'un rappel : RECALL_SIZE exercices de la leçon tirés au hasard. */
export function recallQuestions(lesson: LessonItem, idx: GrammarIndex, rng: Rng): GramQuestion[] {
  return lessonQuestions(lesson, idx, rng).slice(0, RECALL_SIZE)
}
