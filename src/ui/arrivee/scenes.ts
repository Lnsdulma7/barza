// Scènes SVG de l'accueil (feu de camp) réutilisées par les pages d'arrivée : ids préfixés pour que deux scènes coexistent.
const scenes = import.meta.glob<string>('../home/scenes/*.svg', { query: '?raw', import: 'default' })

export async function sceneRaw(name: string, prefix: string): Promise<string> {
  const load = scenes[`../home/scenes/${name}.svg`]
  if (!load) return ''
  const s = await load()
  return s
    .replace(/id="([^"]+)"/g, (_, i) => `id="${prefix}${i}"`)
    .replace(/href="#([^"]+)"/g, (_, i) => `href="#${prefix}${i}"`)
    .replace(/url\(#([^)]+)\)/g, (_, i) => `url(#${prefix}${i})`)
    .replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ')
}
