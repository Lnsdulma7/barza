// Packs embarqués dans l'app : tous les fichiers de content/packs/.
// En développement seulement, le mini jeu d'exemple de content/demo/ est ajouté.
// Chargés à la demande (import dynamique) : ils pèsent ≈ 3 Mo et ne doivent pas ralentir le premier affichage.
import type { Pack } from '../engine/content-types'
import type { LangCode } from '../engine/langs'
import { packLangOfId } from '../db/packs-cache'

const real = import.meta.glob<Pack>(['/content/packs/*.json', '!/content/packs/ja.*.json', '!/content/packs/ko.*.json', '!/content/packs/zh.*.json'], { import: 'default' })
// Les langues asiatiques (≈ 130 packs chacune) ont leur propre table, chargée à la demande : elle pèserait sur le démarrage.
const asie = () => import('./embedded-asie')
const demo = import.meta.env.DEV || import.meta.env.VITE_DEMO === '1'
  ? import.meta.glob<Pack>('/content/demo/*.json', { import: 'default' })
  : {}

let cache: Promise<Pack[]> | undefined
const byLang = new Map<LangCode, Promise<Pack[]>>()

/**
 * Les packs embarqués, par lots de `taille` fichiers chargés à la demande : l'installation les traite un lot après l'autre
 * pour ne jamais garder les 1 100 packs en mémoire d'un coup.
 */
export async function* packsEmbarquesParLots(taille = 40): AsyncGenerator<Pack[]> {
  const chargeurs = [...Object.values(real), ...Object.values(await asieChargeurs()), ...Object.values(demo)]
  for (let i = 0; i < chargeurs.length; i += taille) yield Promise.all(chargeurs.slice(i, i + taille).map((load) => load()))
}

/** Tous les packs embarqués (chargés une seule fois, puis gardés en mémoire). */
export function loadEmbeddedPacks(): Promise<Pack[]> {
  cache ??= asieChargeurs().then((a) => Promise.all([...Object.values(real), ...Object.values(a), ...Object.values(demo)].map((load) => load())))
  return cache
}

/**
 * Les packs embarqués d'une seule langue (plus les fêtes et autres packs sans langue) : le nom du fichier porte la langue,
 * comme l'identifiant installé. Évite de charger les 1 100 fichiers quand un écran n'a besoin que de la langue apprise.
 */
export function loadEmbeddedPacksOfLang(lang: LangCode): Promise<Pack[]> {
  let hit = byLang.get(lang)
  if (!hit) {
    hit = (lang === 'ja' || lang === 'ko' || lang === 'zh' ? asieChargeurs() : Promise.resolve({} as Record<string, () => Promise<Pack>>)).then((a) => {
      const wanted = Object.entries({ ...real, ...a, ...demo }).filter(([path]) => {
        const owner = packLangOfId(path.split('/').pop()!)
        return owner === undefined || owner === lang
      })
      return Promise.all(wanted.map(([, load]) => load()))
    })
    byLang.set(lang, hit)
  }
  return hit
}

async function asieChargeurs(): Promise<Record<string, () => Promise<Pack>>> {
  return (await asie()).asie
}
