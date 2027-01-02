// Cœurs en direct : suit la base (liveQuery) et recalcule la recharge chaque minute.
import { liveQuery } from 'dexie'
import { readable } from 'svelte/store'
import { db } from '../../db/db'
import { BOOT_TARGET_LANG } from '../../engine/langs'
import { initial, nextRegenAt, regen, triesLeft, type HeartsState } from '../../engine/hearts'
import { dayKey } from '../../engine/xp'

export interface HeartsView {
  count: number
  /** Prochain cœur rechargé (sous 5). */
  nextAt?: Date
  /** Essais de récupération restants aujourd'hui. */
  tries: number
  state: HeartsState
}

export function view(raw: HeartsState | undefined, now = Date.now()): HeartsView {
  const s = regen(raw ?? initial(now), now)
  const n = nextRegenAt(s, now)
  return { count: s.count, nextAt: n ? new Date(n) : undefined, tries: triesLeft(s, dayKey(new Date(now))), state: s }
}

export const heartsLive = readable<HeartsView | undefined>(undefined, (set) => {
  let raw: HeartsState | undefined
  let loaded = false
  const sub = liveQuery(() => db.profile.get('me')).subscribe((p) => {
    raw = p?.hearts
    loaded = true
    set(view(raw))
  })
  const t = setInterval(() => loaded && set(view(raw)), 30_000)
  return () => {
    sub.unsubscribe()
    clearInterval(t)
  }
})

export const hhmm = (d: Date) => `${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`

const ICONS = Object.fromEntries(
  Object.entries(import.meta.glob('../../assets/objets/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)
    .map(([k, v]) => [k.replace(/^.*\/|\.svg$/g, ''), v]),
)
// Monde anglais : le pot de moutarde prend la place du piment.
if (BOOT_TARGET_LANG === 'en' && ICONS.moutarde) {
  ICONS.ardei = ICONS.moutarde
  ICONS.coffre = ICONS['en-coffre']
  ICONS['coffre-ouvert'] = ICONS['en-coffre-ouvert']
}
// Monde espagnol : la boîte de pimentón prend la place du piment.
if (BOOT_TARGET_LANG === 'es' && ICONS.pimenton) {
  ICONS.ardei = ICONS.pimenton
  ICONS.coffre = ICONS['es-coffre']
  ICONS['coffre-ouvert'] = ICONS['es-coffre-ouvert']
}
// Monde allemand : le pot de raifort prend la place du piment.
if (BOOT_TARGET_LANG === 'de' && ICONS.raifort) {
  ICONS.ardei = ICONS.raifort
  ICONS.coffre = ICONS['de-coffre']
  ICONS['coffre-ouvert'] = ICONS['de-coffre-ouvert']
}
// Monde russe : la tasse de sbiten prend la place du piment.
if (BOOT_TARGET_LANG === 'ru' && ICONS.sbiten) {
  ICONS.ardei = ICONS.sbiten
  ICONS.coffre = ICONS['ru-coffre']
  ICONS['coffre-ouvert'] = ICONS['ru-coffre-ouvert']
}
// Monde polonais : le bocal de ćwikła prend la place du piment.
if (BOOT_TARGET_LANG === 'pl' && ICONS.cwikla) {
  ICONS.ardei = ICONS.cwikla
  ICONS.coffre = ICONS['pl-coffre']
  ICONS['coffre-ouvert'] = ICONS['pl-coffre-ouvert']
}
// Monde ukrainien : le bocal d'ail mariné prend la place du piment.
if (BOOT_TARGET_LANG === 'uk' && ICONS.ail) {
  ICONS.ardei = ICONS.ail
  ICONS.coffre = ICONS['uk-coffre']
  ICONS['coffre-ouvert'] = ICONS['uk-coffre-ouvert']
}
// Monde grec : le pot de tyrokafteri prend la place du piment.
if (BOOT_TARGET_LANG === 'el' && ICONS.tyrokafteri) {
  ICONS.ardei = ICONS.tyrokafteri
  ICONS.coffre = ICONS['el-coffre']
  ICONS['coffre-ouvert'] = ICONS['el-coffre-ouvert']
}
// Monde swahili : l'achari ya embe (condiment de mangue et de piment) prend la place du piment.
if (BOOT_TARGET_LANG === 'sw' && ICONS.achari) {
  ICONS.ardei = ICONS.achari
  ICONS.coffre = ICONS['sw-coffre']
  ICONS['coffre-ouvert'] = ICONS['sw-coffre-ouvert']
}
// Monde japonais : le yuzu koshō (zeste de yuzu et piment vert) prend la place du piment.
if (BOOT_TARGET_LANG === 'ja' && ICONS.yuzukosho) {
  ICONS.ardei = ICONS.yuzukosho
  ICONS.coffre = ICONS['ja-coffre']
  ICONS['coffre-ouvert'] = ICONS['ja-coffre-ouvert']
}
// Monde chinois : l'huile de piment (làjiāoyóu) prend la place du piment.
if (BOOT_TARGET_LANG === 'zh' && ICONS.lajiaoyou) {
  ICONS.ardei = ICONS.lajiaoyou
  ICONS.coffre = ICONS['zh-coffre']
  ICONS['coffre-ouvert'] = ICONS['zh-coffre-ouvert']
}
// Monde coréen : la pâte de piment gochujang prend la place du piment.
if (BOOT_TARGET_LANG === 'ko' && ICONS.gochujang) {
  ICONS.ardei = ICONS.gochujang
  ICONS.coffre = ICONS['ko-coffre']
  ICONS['coffre-ouvert'] = ICONS['ko-coffre-ouvert']
}
// Monde italien : l'huile pimentée prend la place du piment.
if (BOOT_TARGET_LANG === 'it' && ICONS.huile) {
  ICONS.ardei = ICONS.huile
  ICONS.coffre = ICONS['it-coffre']
  ICONS['coffre-ouvert'] = ICONS['it-coffre-ouvert']
}
export const objetIcon = (id: string) => ICONS[id]
