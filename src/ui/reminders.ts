// Rappels discrets (v0.10), côté page : activation dans Profil, trace de l'ouverture du jour.
// Le service worker (src/sw.ts) décide ensuite seul, avec src/engine/reminders.ts.
import { db, DEFAULT_SETTINGS, type Settings } from '../db/db'
import { countDue, localDay, REMINDER_MIN_INTERVAL_MS, REMINDER_TAG, reminderContent } from '../engine/reminders'
import { loadReviewContext } from '../db/review-data'

type PeriodicSyncManager = {
  register(tag: string, opts: { minInterval: number }): Promise<void>
  unregister(tag: string): Promise<void>
  getTags(): Promise<string[]>
}
type RegWithSync = ServiceWorkerRegistration & { periodicSync?: PeriodicSyncManager }

/** ok · pas-installee (onglet, autre navigateur ouvert en page) · non-supporte (Firefox, Safari…) · bloquees. */
export type ReminderSupport = 'ok' | 'pas-installee' | 'non-supporte' | 'bloquees'

async function patchSettings(patch: Partial<Settings>): Promise<void> {
  await db.transaction('rw', db.settings, async () => {
    const cur = await db.settings.get('me')
    await db.settings.put({ ...DEFAULT_SETTINGS, ...cur, ...patch, id: 'me' })
  })
}

function isInstalled(): boolean {
  return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: minimal-ui)').matches
}

async function registration(): Promise<RegWithSync | null> {
  if (!('serviceWorker' in navigator)) return null
  return ((await navigator.serviceWorker.getRegistration()) as RegWithSync | undefined) ?? null
}

export async function reminderSupport(): Promise<ReminderSupport> {
  if (!('serviceWorker' in navigator) || !('Notification' in window) || !('periodicSync' in ServiceWorkerRegistration.prototype)) return 'non-supporte'
  if (!isInstalled()) return 'pas-installee'
  if (Notification.permission === 'denied') return 'bloquees'
  return 'ok'
}

/** Active les rappels. Renvoie l'état réel (la permission peut être refusée). */
export async function enableReminders(): Promise<ReminderSupport> {
  const support = await reminderSupport()
  if (support !== 'ok') return support
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') return perm === 'denied' ? 'bloquees' : 'ok'
  const reg = await registration()
  if (!reg?.periodicSync) return 'non-supporte'
  const status = await navigator.permissions.query({ name: 'periodic-background-sync' as PermissionName }).catch(() => null)
  if (status && status.state !== 'granted') return 'pas-installee'
  await reg.periodicSync.register(REMINDER_TAG, { minInterval: REMINDER_MIN_INTERVAL_MS })
  await patchSettings({ reminders: true })
  return 'ok'
}

export async function disableReminders(): Promise<void> {
  const reg = await registration()
  await reg?.periodicSync?.unregister(REMINDER_TAG).catch(() => undefined)
  await patchSettings({ reminders: false })
}

/** Bouton « Voir un exemple de rappel » : même texte que le vrai, avec le nombre actuel. */
export async function showExampleReminder(): Promise<void> {
  const reg = await registration()
  if (!reg || Notification.permission !== 'granted') return
  const ctx = await loadReviewContext()
  const c = reminderContent(Math.max(1, countDue(ctx.cards, new Date(), ctx.liveItems)))
  await reg.showNotification(c.title, {
    body: c.body, tag: REMINDER_TAG, icon: 'icons/icon-192-v2.png', badge: 'icons/badge-96.png', lang: 'fr', data: { url: './#/reviser' },
  })
}

/** À chaque ouverture : pas de rappel ce jour-là, et le rappel déjà affiché s'efface. */
export async function markOpenedToday(): Promise<void> {
  const today = localDay(new Date())
  const cur = await db.settings.get('me')
  if (cur?.lastOpenedDay !== today) await patchSettings({ lastOpenedDay: today })
  const reg = await registration()
  const shown = await reg?.getNotifications({ tag: REMINDER_TAG }).catch(() => [])
  shown?.forEach((n) => n.close())
}
