/// <reference lib="webworker" />
// Service worker de Barza (stratégie injectManifest de vite-plugin-pwa depuis la v0.10).
// 1. Hors-ligne : précache versionné, mise à jour sur demande (« Nouvelle version disponible »).
// 2. Rappels discrets : Chrome réveille l'app installée quand il le décide (Periodic Background Sync) ;
//    on compte les cartes à revoir sur le téléphone et on affiche, au besoin, une notification locale.
//    Aucun appel réseau.
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import Dexie from 'dexie'
import { BarzaDB } from './db/db'
import { isLangCode, setTargetLang } from './engine/langs'
import { indexItems, packsOfLang } from './engine/packs'
import { countDue, decideReminder, localDay, REMINDER_TAG } from './engine/reminders'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (string | { url: string; revision: string | null })[] }

precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('index.html'), {
    // Pages statiques de confidentialité : servies telles quelles, pas remplacées par l'appli.
    denylist: [/\/confidentialite\//],
  }),
)
// Images de la scène « Le retour » (2,7 Mo, hors précache) : gardées après la première vue, pour la rejouer sans réseau.
registerRoute(
  ({ url }) => /\/retour-[\w-]+\.bin$/.test(url.pathname),
  async ({ request }) => {
    const cache = await caches.open('retour-scene')
    const gardee = await cache.match(request)
    if (gardee) return gardee
    const reponse = await fetch(request)
    if (reponse.ok) {
      await cache.put(request, reponse.clone())
      // Une seule version gardée : les paquets des versions précédentes sont retirés.
      for (const autre of await cache.keys()) if (autre.url !== request.url) await cache.delete(autre)
    }
    return reponse
  },
)

// Films de « Ta route » (2 à 6 Mo chacun, hors précache) : gardés dès leur premier chargement, pour les voir et les revoir sans réseau.
registerRoute(
  ({ url }) => /\/film-\d-[\w-]+\.bin$/.test(url.pathname),
  async ({ request }) => {
    const cache = await caches.open('films-ta-route')
    const garde = await cache.match(request)
    if (garde) return garde
    const reponse = await fetch(request)
    if (reponse.ok) {
      const copie = reponse.clone()
      try {
        await cache.put(request, copie)
        // Une seule version par film : le nom du fichier change quand ses images changent.
        const film = (url: string) => /\/film-(\d)-/.exec(url)?.[1]
        for (const autre of await cache.keys()) if (autre.url !== request.url && film(autre.url) === film(request.url)) await cache.delete(autre)
      } catch {
        // Stockage plein : le film passe quand même, il sera rechargé la prochaine fois.
      }
    }
    return reponse
  },
)

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()
})

/**
 * Version de la base telle qu'elle est, sans la mettre à niveau (0 si elle n'existe pas).
 * Une mise à niveau qui transforme les données se fait dans l'app, pas dans un réveil du service worker
 * que le navigateur peut couper à tout moment.
 */
async function storedVersion(): Promise<number> {
  const probe = new Dexie('barza')
  try {
    await probe.open()
    return probe.verno
  } catch {
    return 0
  } finally {
    probe.close()
  }
}

async function maybeRemind(): Promise<void> {
  if ((await storedVersion()) < 3) return
  const db = new BarzaDB()
  try {
    const now = new Date()
    const settings = await db.settings.get('me')
    if (isLangCode(settings?.targetLang)) setTargetLang(settings.targetLang)
    const state = {
      enabled: !!settings?.reminders,
      lastShownDay: settings?.reminderLastShownDay,
      lastOpenedDay: settings?.lastOpenedDay,
    }
    // Décision sans les cartes d'abord : la plupart des réveils s'arrêtent là.
    const early = decideReminder(state, 1, now)
    if (!early.show) return
    const [cards, packs] = await Promise.all([db.cards.where('due').belowOrEqual(now).toArray(), db.packs.toArray()])
    const live = new Set(indexItems(packsOfLang(packs.map((p) => p.data))).keys())
    const decision = decideReminder(state, countDue(cards, now, live), now)
    if (!decision.show) return
    if (Notification.permission !== 'granted') return
    await self.registration.showNotification(decision.content.title, {
      body: decision.content.body,
      tag: REMINDER_TAG,
      icon: 'icons/icon-192-v3.png',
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
