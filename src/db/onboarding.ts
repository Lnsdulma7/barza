// Écritures du premier lancement. Règle : ne jamais écraser la progression existante.
// On ne touche qu'à des champs précis du profil et des réglages, en fusionnant avec l'existant ;
// cartes, historique, tentatives, journal… ne sont jamais lus en écriture ici.
import { db, DEFAULT_PROFILE, DEFAULT_SETTINGS, type BarzaDB, type Profile, type Settings } from './db'
import { dayKey } from '../engine/xp'
import { frozenHistory, MINUTES_CUTOVER, minutesFor, streakSeconds, xpGoalFor, minutesFromXpGoal, withMinutes, type Minutes } from '../engine/minutes'
import { ONBOARDING_VERSION, shouldShowOnboarding, withPlacement, type PlacementResult } from '../engine/placement'

/** Fusionne un changement dans le profil (créé avec les valeurs par défaut s'il n'existe pas). */
export async function patchProfile(patch: Partial<Omit<Profile, 'id'>>, base: BarzaDB = db) {
  await base.transaction('rw', base.profile, async () => {
    const cur = await base.profile.get('me')
    await base.profile.put({ ...DEFAULT_PROFILE, ...cur, ...patch, id: 'me' })
  })
}

export async function patchSettings(patch: Partial<Omit<Settings, 'id'>>, base: BarzaDB = db) {
  await base.transaction('rw', base.settings, async () => {
    const cur = await base.settings.get('me')
    await base.settings.put({ ...DEFAULT_SETTINGS, ...cur, ...patch, id: 'me' })
  })
}

/** Y a-t-il déjà de la progression (au moins une révision) ? */
export async function hasProgress(base: BarzaDB = db): Promise<boolean> {
  return (await base.reviewLog.count()) > 0
}

export async function needsOnboarding(base: BarzaDB = db): Promise<boolean> {
  const [profile, progress] = await Promise.all([base.profile.get('me'), hasProgress(base)])
  return shouldShowOnboarding(profile, progress)
}

/** Objectif du jour en XP (v0.11). L'ancien champ `dailyGoal` (cartes) est gardé pour les anciennes versions. */
export async function saveDailyGoal(goalXp: number, base: BarzaDB = db, now = new Date()) {
  await base.transaction('rw', base.profile, async () => {
    const cur = { ...DEFAULT_PROFILE, ...(await base.profile.get('me')) }
    // Les minutes des jours passés sont figées avant de toucher à l'objectif en XP (jamais de série recalculée après coup) ;
    // le nouvel objectif devient le nouveau rythme (dès aujourd'hui au premier lancement, dès demain ensuite).
    const today = dayKey(now)
    const dailyMinutes = withMinutes(frozenHistory(cur), minutesFromXpGoal(goalXp), today, { current: minutesFor(cur, today), immediate: !cur.onboarding })
    await base.profile.put({ ...cur, dailyMinutes, dailyGoalXp: goalXp, dailyGoal: Math.round(goalXp / 10), id: 'me' })
  })
}

/** Range le niveau estimé sous sa langue : tester l'anglais n'efface jamais le niveau de roumain. */
export async function savePlacement(result: PlacementResult, lang: string = 'ro', base: BarzaDB = db) {
  await base.transaction('rw', base.profile, async () => {
    const cur = { ...DEFAULT_PROFILE, ...(await base.profile.get('me')) }
    await base.profile.put({ ...withPlacement(cur, lang, result), id: 'me' })
  })
}

/** Fin du parcours (terminé ou passé) : il ne s'affichera plus. */
export async function finishOnboarding(base: BarzaDB = db, now = new Date()) {
  await patchProfile({ onboarding: { version: ONBOARDING_VERSION, at: now } }, base)
}

/**
 * Objectif du jour en MINUTES. Premier choix (parcours de démarrage) : appliqué tout de suite ; ensuite : dès demain,
 * pour que la session et le seuil de série du jour en cours ne changent pas. `dailyGoalXp` est mis à jour pour les
 * écrans encore en XP (200/400/600/900).
 */
export async function saveDailyMinutes(value: Minutes, opts: { immediate?: boolean } = {}, base: BarzaDB = db, now = new Date()) {
  const today = dayKey(now)
  await base.transaction('rw', base.profile, async () => {
    const cur = { ...DEFAULT_PROFILE, ...(await base.profile.get('me')) }
    const history = withMinutes(frozenHistory(cur), value, today, { current: minutesFor(cur, today), immediate: opts.immediate })
    const xpGoal = xpGoalFor(value)
    await base.profile.put({ ...cur, dailyMinutes: history, ...(opts.immediate ? { dailyGoalXp: xpGoal, dailyGoal: xpGoal / 10 } : {}), id: 'me' })
  })
}

/**
 * Fin du test d'entrée d'un nouvel apprenant : crédite l'équivalent en temps actif de la moitié du temps prévu aujourd'hui,
 * donc la série du jour est validée. Une seule fois (le crédit est écrit une fois, jamais cumulé). Renvoie vrai si crédité.
 */
export async function crediterTestEntree(now = new Date(), base: BarzaDB = db): Promise<boolean> {
  const cur = await base.profile.get('me')
  if (cur?.creditTest) return false
  const day = dayKey(now)
  if (day < MINUTES_CUTOVER) return false
  const seconds = streakSeconds(minutesFor({ ...DEFAULT_PROFILE, ...cur }, day))
  await patchProfile({ creditTest: { day, seconds } }, base)
  return true
}
