/// <reference lib="webworker" />
// Service worker de Barza (stratégie injectManifest de vite-plugin-pwa depuis la v0.10).
// 1. Hors-ligne : précache versionné, mise à jour sur demande (« Nouvelle version disponible »).
// 2. Rappels discrets : Chrome réveille l'app installée quand il le décide (Periodic Background Sync) ;
//    on compte les cartes à revoir sur le téléphone et on affiche, au besoin, une notification locale.
//    Aucun appel réseau.
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { BarzaDB } from './db/db'
import { indexItems } from './engine/packs'
import { countDue, decideReminder, localDay, REMINDER_TAG } from './engine/reminders'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (string | { url: string; revision: string | null })[] }

precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')))

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()
})

async function maybeRemind(): Promise<void> {
  const db = new BarzaDB()
  try {
    const now = new Date()
    const settings = await db.settings.get('me')
    const state = {
      enabled: !!settings?.reminders,
      lastShownDay: settings?.reminderLastShownDay,
      lastOpenedDay: settings?.lastOpenedDay,
    }
    // Décision sans les cartes d'abord : la plupart des réveils s'arrêtent là.
    const early = decideReminder(state, 1, now)
    if (!early.show) return
    const [cards, packs] = await Promise.all([db.cards.where('due').belowOrEqual(now).toArray(), db.packs.toArray()])
    const live = new Set(indexItems(packs.map((p) => p.data)).keys())
    const decision = decideReminder(state, countDue(cards, now, live), now)
    if (!decision.show) return
    if (Notification.permission !== 'granted') return
    await self.registration.showNotification(decision.content.title, {
      body: decision.content.body,
      tag: REMINDER_TAG,
      icon: 'icons/icon-192.png',
      badge: 'icons/badge-96.png',
      lang: 'fr',
      data: { url: './#/reviser' },
    })
    await db.settings.update('me', { reminderLastShownDay: localDay(now) })
  } finally {
    db.close()
  }
}

self.addEventListener('periodicsync', (event) => {
  const e = event as ExtendableEvent & { tag: string }
  if (e.tag === REMINDER_TAG) e.waitUntil(maybeRemind())
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL(event.notification.data?.url ?? './#/reviser', self.registration.scope).href
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const win = wins[0] as WindowClient | undefined
      if (win) {
        await win.navigate(url).catch(() => undefined)
        await win.focus()
      } else {
        await self.clients.openWindow(url)
      }
    })(),
  )
})
