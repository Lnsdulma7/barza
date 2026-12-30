// Préparation d'examen côté base locale : un état par langue apprise, dans le profil (donc sauvegardé avec lui ;
// champ facultatif, sans changement de schéma).
import { readPacks } from './packs-cache'
import Dexie, { liveQuery } from 'dexie'
import { EN_SUBJECTS, loadExamPacks } from '../content/examen'
import { completeStep, subjectFromConfig, subjectsFromGrammar, type ExamState, type ExamStep, type Results, type Subject } from '../engine/examen'
import { indexGrammar, type GrammarIndex } from '../engine/grammar'
import { getTargetLang } from '../engine/langs'
import { packsOfLang } from '../engine/packs'
import { dayKey } from '../engine/xp'
import { t } from '../i18n'
import { db, DEFAULT_PROFILE, type BarzaDB } from './db'

export interface ExamContext { state?: ExamState; subjects: Subject[]; idx: GrammarIndex }

export async function loadExam(base: BarzaDB = db): Promise<ExamContext> {
  const lang = getTargetLang()
  // Lecture de la base avant tout `await` hors Dexie, pour que liveQuery suive le profil.
  const profile = await base.profile.get('me')
  const state = profile?.examen?.[lang]
  try {
    if (lang === 'en') return { state, subjects: EN_SUBJECTS.map(subjectFromConfig), idx: indexGrammar(packsOfLang(await Dexie.waitFor(loadExamPacks()), 'en')) }
    const idx = indexGrammar(packsOfLang((await readPacks(base)).map((p) => p.data)))
    return { state, subjects: lang === 'ro' ? subjectsFromGrammar(idx, t('examen.grammaire')) : [], idx }
  } catch (e) {
    // Contenu illisible (fichier manquant après une mise à jour…) : l'accueil garde sa session normale.
    // La préparation reste enregistrée et reviendra au prochain chargement réussi.
    console.error(e)
    return { subjects: [], idx: indexGrammar([]) }
  }
}

export const examLive = () => liveQuery(() => loadExam())

export async function saveExam(state: ExamState | undefined, base: BarzaDB = db) {
  const lang = getTargetLang()
  await base.transaction('rw', base.profile, async () => {
    const cur = { ...DEFAULT_PROFILE, ...(await base.profile.get('me')) }
    const examen = { ...cur.examen }
    if (state) examen[lang] = state
    else delete examen[lang]
    await base.profile.put({ ...cur, examen, id: 'me' })
  })
}

export async function markExamStep(step: ExamStep, now = new Date(), base: BarzaDB = db) {
  const state = (await base.profile.get('me'))?.examen?.[getTargetLang()]
  if (state) await saveExam(completeStep(state, step, dayKey(now)), base)
}

/** Dernière réponse à chaque exercice du sujet. */
export async function examResults(idx: GrammarIndex, base: BarzaDB = db): Promise<Results> {
  const rows = await base.attempts.where('itemId').startsWith('ex.').sortBy('at')
  const out: Results = new Map()
  for (const a of rows) if (idx.exercises.has(a.itemId)) out.set(a.itemId, a.correct)
  return out
}
