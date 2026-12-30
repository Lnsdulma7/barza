// Noms que la Vendange ne fait pas tomber : leur genre ne se devine pas sur le mot seul.
// - pluriels (« gafas », « pantaloni », « okulary ») : la question « masculin ou féminin ? » se pose au singulier ;
// - noms à deux genres (« el / la turista », « der / die See ») : les deux réponses seraient justes.
import type { LangCode } from './langs'

const mots = (texte: string): ReadonlySet<string> => new Set(texte.trim().split(/\s+/))

const ECARTES: Partial<Record<LangCode, ReadonlySet<string>>> = {
  es: mots(`
    abdominales afueras agujetas ahorros ajustes apuntes auriculares comicios correos datos deberes diligencias elecciones escaleras
    gafas guantes hermanos impuestos ingresos llaves matemáticas muebles obras padres pantalones pecas pesas pruebas rayas rebajas
    tacones tallas tijeras urgencias vacaciones vaqueros verduras zapatillas
    antagonista artista cantante capital ciclista colega cómplice dentista editorial especialista estudiante frente guía intérprete
    joven modelo orden periodista policía protagonista testigo turista cura cólera corte parte pendiente mar`),
  it: mots(`
    Alpi Appennini baffi capelli contanti dimissioni ferie forbici genitori gradi nonni nozze occhiali pantaloni posate rifiuti rovine
    saldi scacchi soldi sottotitoli spaghetti spinaci stoviglie
    artista autista barista cantante capitale ciclista collega complice conoscente dentista farmacista fine fronte giornalista
    insegnante interprete musicista nipote parente protagonista regista specialista turista`),
  de: mots(`
    Erneuerbaren Geschwister Nebenkosten Querelen
    Band Erbe Gehalt Kiefer Kunde Leiter Mangel Messer Moment Schild See Steuer Tau Teil Tor Verdienst`),
  ru: mots(`
    заморозки издержки кущи лапти недра опята показания проценты уста новости деньги
    выскочка задира зазнайка коллега пустомеля сирота скряга судья транжира трудяга тёзка`),
  pl: mots(`
    brawa buraki buty dane dożynki drzwi dżinsy fajerwerki grzyby góry imieniny kapcie karty kolczyki kompetencje korepetycje
    kosmetyki krople krosna kwalifikacje lody ludzie meble media nadgodziny narty notatki nudności obcasy obcęgi odpady okulary
    oszczędności perfumy pieniądze pierogi plecy praktyki przepisy płatki rachunki rodzice rozważania rękawiczki sandały schody
    skarpetki soczewki spodnie studia urodziny usta wakacje wczasy wiadomości witaminy wybory wymagania wąsy włosy zajęcia zakupy
    zasoby zawody ziemniaki zęby ćwiczenia łyżwy ścieki śmieci światła święta żniwa życzenia
    pijaczyna zawalidroga`),
  uk: mots(`
    деруни чайові двері гроші вибори труднощі груди ліки сходи меблі сльози сутінки макарони стосунки ревнощі вареники налисники
    голубці Карпати відходи лижі шахи штани джинси шорти рукавички чоботи кросівки шкарпетки окуляри батьки діти рідні люди канікули
    колега суддя нероба скнара гульвіса рибалка собака лелека базікало`),
}

export const estEcarte = (mot: string, lang: LangCode): boolean => ECARTES[lang]?.has(mot) ?? false
