// Sprites de Barza (adresses), pour les pages qui l'affichent dans une image.
const URLS = import.meta.glob('../assets/cigogne/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

export function cigogneUrl(mood: string): string {
  return URLS[`../assets/cigogne/${mood}.svg`]
}
