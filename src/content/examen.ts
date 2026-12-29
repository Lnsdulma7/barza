// Contenu de « Préparer mon examen » : des packs à part (content/examen/), jamais installés dans Apprendre ni Réviser.
import type { Pack } from '../engine/content-types'
import type { SubjectConfig } from '../engine/examen'
import type { Localized } from '../engine/langs'

// Chargés à la demande : ils ne pèsent pas sur le paquet principal (le service worker les met quand même en cache).
const FILES = import.meta.glob<Pack>('/content/examen/*.json', { import: 'default' })
export const loadExamPacks = (): Promise<Pack[]> => Promise.all(Object.values(FILES).map((load) => load()))

const l = (key: string) => `gram.en.exam.pret-${key}`

export const EN_SUBJECTS: SubjectConfig[] = [{
  id: 'en:preterit',
  title: { fr: 'Prétérit', en: 'Past simple', pl: 'Past Simple' },
  family: { fr: 'Temps du passé', en: 'Past tenses', pl: 'Czasy przeszłe' },
  example: 'I played, I went',
  notions: [
    { title: { fr: 'Verbes réguliers et irréguliers', en: 'Regular and irregular verbs', pl: 'Czasowniki regularne i nieregularne' }, example: 'played, went', lessons: [l('reguliers'), l('irreguliers')] },
    { title: { fr: 'Questions et négations', en: 'Questions and negatives', pl: 'Pytania i przeczenia' }, example: 'Did you go? I didn’t', lessons: [l('questions'), l('reperes')] },
    { title: { fr: 'Prétérit en be + -ing', en: 'Past continuous', pl: 'Past Continuous' }, example: 'I was reading when…', lessons: [l('continu')] },
    { title: { fr: 'Prétérit ou present perfect', en: 'Past simple or present perfect', pl: 'Past Simple czy Present Perfect' }, example: 'I saw / I have seen', lessons: [l('parfait'), l('usedto'), l('modal')] },
  ],
  levels: [
    { examples: ['She {{played}} tennis yesterday.'], label: { fr: 'Former le prétérit', en: 'Forming the past simple', pl: 'Tworzenie Past Simple' }, lessons: [l('reguliers'), l('irreguliers')] },
    { examples: ['{{Did}} you {{go}} to school last week?', 'I {{didn’t see}} him.'], label: { fr: 'Irréguliers, questions, négations', en: 'Irregulars, questions, negatives', pl: 'Czasowniki nieregularne, pytania, przeczenia' }, lessons: [l('questions'), l('reperes')] },
    { examples: ['While I {{was reading}}, the phone {{rang}}.'], label: { fr: 'Deux temps du passé ensemble', en: 'Two past tenses together', pl: 'Dwa czasy przeszłe razem' }, lessons: [l('continu')] },
    { examples: ['I {{have lived}} here since 2020, but I {{moved}} last May.'], label: { fr: 'Choisir entre prétérit et present perfect', en: 'Past simple or present perfect', pl: 'Past Simple czy Present Perfect' }, lessons: [l('parfait'), l('usedto'), l('modal')] },
  ],
}]

/** Sujets annoncés mais pas encore écrits : visibles, non cliquables. */
export const EN_SOON: { family: Localized; titles: string[] }[] = [
  { family: { fr: 'Temps du passé', en: 'Past tenses', pl: 'Czasy przeszłe' }, titles: ['Present perfect', 'Past perfect'] },
  { family: { fr: 'Futur', en: 'Future', pl: 'Przyszłość' }, titles: [] },
  { family: { fr: 'Conditionnel', en: 'Conditionals', pl: 'Tryby warunkowe' }, titles: [] },
  { family: { fr: 'Présent', en: 'Present', pl: 'Czas teraźniejszy' }, titles: [] },
]
