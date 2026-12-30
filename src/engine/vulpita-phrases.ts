// Ce que dit Vulpita dans le Jeu du jour, dans la langue apprise. La traduction affichée à côté vient du catalogue.
import { getTargetLang, type LangCode } from './langs'

export type VulpitaPhraseId =
  /** Vendange : la règle du jour (mots féminins, masculins, neutres). */
  | 'f' | 'm' | 'n'
  /** Marché : accueil au stand, jeu fini pour aujourd'hui, invitation. */
  | 'stand' | 'fini' | 'marche'
  | 'bravo1' | 'bravo2' | 'bravo3' | 'bravo4' | 'oups1' | 'oups2' | 'oups3'

/** Un genre absent n'existe pas dans la langue : pas de neutre en espagnol ni en italien, aucun genre en anglais. */
const PHRASES: Partial<Record<LangCode, Partial<Record<VulpitaPhraseId, string>>>> = {
  ro: {
    f: 'Hai la cules! Doar cuvintele feminine.',
    m: 'Hai la cules! Doar cuvintele masculine.',
    n: 'Hai la cules! Doar cuvintele neutre.',
    stand: 'Bună ziua! Ajută-mă la tarabă.',
    fini: 'Gata pe azi! Ne vedem mâine la piață.',
    marche: 'Hai la piață cu mine!',
    bravo1: 'Exact, mulțumesc!',
    bravo2: 'Bravo!',
    bravo3: 'Perfect, așa e!',
    bravo4: 'Ai socotit bine!',
    oups1: 'Hm, nu chiar…',
    oups2: 'Mai socotește o dată!',
    oups3: 'Hai că poți!',
  },
  en: {
    stand: 'Hello! Help me at my stall.',
    fini: 'That’s it for today! See you tomorrow at the market.',
    marche: 'Come to the market with me!',
    bravo1: 'Exactly, thank you!',
    bravo2: 'Bravo!',
    bravo3: 'Perfect, that’s it!',
    bravo4: 'You counted well!',
    oups1: 'Hmm, not quite…',
    oups2: 'Count again!',
    oups3: 'Come on, you can do it!',
  },
  es: {
    f: '¡A vendimiar! Solo las palabras femeninas.',
    m: '¡A vendimiar! Solo las palabras masculinas.',
    stand: '¡Hola! Ayúdame en el puesto.',
    fini: '¡Por hoy ya está! Nos vemos mañana en el mercado.',
    marche: '¡Ven al mercado conmigo!',
    bravo1: '¡Exacto, gracias!',
    bravo2: '¡Bravo!',
    bravo3: '¡Perfecto, así es!',
    bravo4: '¡Has contado bien!',
    oups1: 'Mmm, no del todo…',
    oups2: '¡Cuenta otra vez!',
    oups3: '¡Vamos, tú puedes!',
  },
  de: {
    f: 'Auf zur Weinlese! Nur weibliche Wörter.',
    m: 'Auf zur Weinlese! Nur männliche Wörter.',
    n: 'Auf zur Weinlese! Nur sächliche Wörter.',
    stand: 'Hallo! Hilf mir am Stand.',
    fini: 'Für heute ist Schluss! Wir sehen uns morgen auf dem Markt.',
    marche: 'Komm mit mir auf den Markt!',
    bravo1: 'Genau, danke!',
    bravo2: 'Bravo!',
    bravo3: 'Perfekt, genau so!',
    bravo4: 'Du hast richtig gezählt!',
    oups1: 'Hm, nicht ganz…',
    oups2: 'Zähl noch einmal nach!',
    oups3: 'Komm, du schaffst das!',
  },
  it: {
    f: 'Andiamo a vendemmiare! Solo le parole femminili.',
    m: 'Andiamo a vendemmiare! Solo le parole maschili.',
    stand: 'Ciao! Aiutami alla bancarella.',
    fini: 'Per oggi è tutto! Ci vediamo domani al mercato.',
    marche: 'Vieni al mercato con me!',
    bravo1: 'Esatto, grazie!',
    bravo2: 'Ottimo!',
    bravo3: 'Perfetto, proprio così!',
    bravo4: 'Hai contato bene!',
    oups1: 'Mmh, non proprio…',
    oups2: 'Conta ancora una volta!',
    oups3: 'Dai, ce la fai!',
  },
  ru: {
    f: 'Пойдём собирать виноград! Только слова женского рода.',
    m: 'Пойдём собирать виноград! Только слова мужского рода.',
    n: 'Пойдём собирать виноград! Только слова среднего рода.',
    stand: 'Привет! Помоги мне за прилавком.',
    fini: 'На сегодня всё! Увидимся завтра на рынке.',
    marche: 'Пойдём со мной на рынок!',
    bravo1: 'Верно, спасибо!',
    bravo2: 'Молодец!',
    bravo3: 'Отлично, именно так!',
    bravo4: 'Всё верно посчитано!',
    oups1: 'Хм, не совсем…',
    oups2: 'Посчитай ещё раз!',
    oups3: 'Давай, у тебя получится!',
  },
  pl: {
    f: 'Chodźmy na winobranie! Tylko słowa rodzaju żeńskiego.',
    m: 'Chodźmy na winobranie! Tylko słowa rodzaju męskiego.',
    n: 'Chodźmy na winobranie! Tylko słowa rodzaju nijakiego.',
    stand: 'Cześć! Pomóż mi przy straganie.',
    fini: 'Na dzisiaj koniec! Do zobaczenia jutro na targu.',
    marche: 'Chodź ze mną na targ!',
    bravo1: 'Zgadza się, dziękuję!',
    bravo2: 'Brawo!',
    bravo3: 'Idealnie, właśnie tak!',
    bravo4: 'Dobrze policzone!',
    oups1: 'Hm, nie do końca…',
    oups2: 'Policz jeszcze raz!',
    oups3: 'No dalej, dasz radę!',
  },
  uk: {
    f: 'Ходімо збирати виноград! Тільки слова жіночого роду.',
    m: 'Ходімо збирати виноград! Тільки слова чоловічого роду.',
    n: 'Ходімо збирати виноград! Тільки слова середнього роду.',
    stand: 'Привіт! Допоможи мені за прилавком.',
    fini: 'На сьогодні все! До завтра на ринку.',
    marche: 'Ходи зі мною на ринок!',
    bravo1: 'Так, дякую!',
    bravo2: 'Молодець!',
    bravo3: 'Чудово, саме так!',
    bravo4: 'Добре пораховано!',
    oups1: 'Гм, не зовсім…',
    oups2: 'Порахуй ще раз!',
    oups3: 'Давай, ти зможеш!',
  },
}

/** Phrase de Vulpita ; une langue pas encore équipée garde le roumain. */
export function vulpitaDit(id: VulpitaPhraseId): string {
  return PHRASES[getTargetLang()]?.[id] ?? PHRASES.ro![id]!
}
