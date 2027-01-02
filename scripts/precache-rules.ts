// Ce qui va dans le cache hors-ligne installé d'un coup (précache) et ce qui est gardé « à la demande ».
// Avant (v0.338) : 4 791 fichiers, 184 Mo, installés en une fois : sur certains téléphones l'installation du service worker échouait
// (diagnostic « Service worker : absent »). Maintenant : le cœur de l'app en précache ; le reste est gardé à la première vue
// (src/sw.ts) et préchargé en tâche de fond pour la langue apprise (src/ui/prechauffage.ts), donc toujours disponible hors ligne.
// Utilisé par vite.config.ts (build) et par tests/precache-rules.test.ts.

/** Langues dont le contenu reste dans le précache : langue par défaut (roumain, sans préfixe), français et anglais. */
export const LANGUES_PRECACHE = ['fr', 'en']
const AUTRES = ['es', 'de', 'it', 'ru', 'pl', 'el', 'uk', 'sw', 'ja', 'zh', 'ko']

/** Fichier de contenu d'une langue autre que celles du précache : `assets/ja.core.a1.bunpou-HASH.js` → « ja ». */
export function langueDuFichier(nom: string): string | null {
  const m = /(?:^|\/)assets\/([a-z]{2})\.[^/]+\.js$/.exec(nom)
  return m && AUTRES.includes(m[1]) ? m[1] : null
}

/** Dessin de boss (défi, moqueur, touché, vaincu, effigie) : 62 Mo pour les 14 mondes ; seuls ceux du monde joué servent. */
export const estDessinDeBoss = (nom: string): boolean => /(?:^|\/)assets\/[^/]+-(?:defi|moqueur|touche|vaincu|effigie)-[\w-]{8}\.svg$/.test(nom)

/** Vrai si le fichier est gardé à la demande plutôt que dans le précache. */
export const estADemande = (nom: string): boolean => langueDuFichier(nom) !== null || estDessinDeBoss(nom)

/** Fichiers de boss de la liste dont le nom commence par l'un des identifiants donnés (`afanc` → `assets/afanc-defi-HASH.svg`). */
export function dessinsDesBoss(tous: string[], ids: string[]): string[] {
  const set = new Set(ids)
  return tous.filter((f) => {
    const nom = f.replace(/^.*\//, '')
    const m = /^(.+)-(?:defi|moqueur|touche|vaincu|effigie)-[\w-]{8}\.svg$/.exec(nom)
    return !!m && set.has(m[1])
  })
}
