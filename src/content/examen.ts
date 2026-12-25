// Contenu de « Préparer mon examen » : des packs à part (content/examen/), jamais installés dans Apprendre ni Réviser.
import type { Pack } from '../engine/content-types'
import type { SubjectConfig } from '../engine/examen'

// Chargés à la demande : ils ne pèsent pas sur le paquet principal (le service worker les met quand même en cache).
const FILES = import.meta.glob<Pack>('/content/examen/*.json', { import: 'default' })
export const loadExamPacks = (): Promise<Pack[]> => Promise.all(Object.values(FILES).map((load) => load()))

const l = (key: string) => `gram.en.exam.pret-${key}`

export const EN_SUBJECTS: SubjectConfig[] = [{
  id: 'en:preterit',
  title: { fr: 'Prétérit', en: 'Past simple' },
  family: { fr: 'Temps du passé', en: 'Past tenses' },
  example: 'I played, I went',
  notions: [
    { title: { fr: 'Verbes réguliers et irréguliers', en: 'Regular and irregular verbs' }, example: 'played, went', lessons: [l('reguliers'), l('irreguliers')] },
    { title: { fr: 'Questions et négations', en: 'Questions and negatives' }, example: 'Did you go? I didn’t', lessons: [l('questions'), l('reperes')] },
    { title: { fr: 'Prétérit en be + -ing', en: 'Past continuous' }, example: 'I was reading when…', lessons: [l('continu')] },
    { title: { fr: 'Prétérit ou present perfect', en: 'Past simple or present perfect' }, example: 'I saw / I have seen', lessons: [l('parfait'), l('usedto'), l('modal')] },
  ],
  levels: [
    { examples: ['She {{played}} tennis yesterday.'], label: { fr: 'Former le prétérit', en: 'Forming the past simple' }, lessons: [l('reguliers'), l('irreguliers')] },
    { examples: ['{{Did}} you {{go}} to school last week?', 'I {{didn’t see}} him.'], label: { fr: 'Irréguliers, questions, négations', en: 'Irregulars, questions, negatives' }, lessons: [l('questions'), l('reperes')] },
    { examples: ['While I {{was reading}}, the phone {{rang}}.'], label: { fr: 'Deux temps du passé ensemble', en: 'Two past tenses together' }, lessons: [l('continu')] },
    { examples: ['I {{have lived}} here since 2020, but I {{moved}} last May.'], label: { fr: 'Choisir entre prétérit et present perfect', en: 'Past simple or present perfect' }, lessons: [l('parfait'), l('usedto'), l('modal')] },
  ],
}]

/** Sujets annoncés mais pas encore écrits : visibles, non cliquables. */
export const EN_SOON: { family: { fr: string; en: string }; titles: string[] }[] = [
  { family: { fr: 'Temps du passé', en: 'Past tenses' }, titles: ['Present perfect', 'Past perfect'] },
  { family: { fr: 'Futur', en: 'Future' }, titles: [] },
  { family: { fr: 'Conditionnel', en: 'Conditionals' }, titles: [] },
  { family: { fr: 'Présent', en: 'Present' }, titles: [] },
]
