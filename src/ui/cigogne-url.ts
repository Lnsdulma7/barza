import { BOOT_TARGET_LANG } from '../engine/langs'

// Sprites de Barza (adresses) : foulard anglais (en-*) quand le monde appris est l'anglais.
const URLS = import.meta.glob('../assets/cigogne/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

export function cigogneUrl(mood: string): string {
  const base = (name: string) => URLS[`../assets/cigogne/${name}.svg`]
  return (BOOT_TARGET_LANG === 'en' && base(`en-${mood}`)) || base(mood)
}
