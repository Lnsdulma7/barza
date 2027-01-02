// Préchargement, en tâche de fond, de ce qui n'est PAS dans le précache du service worker (scripts/precache-rules.ts) :
// le contenu de la langue apprise et les dessins de boss de son monde. Le service worker (src/sw.ts) garde chaque fichier au passage,
// donc tout reste disponible hors ligne sans avoir à tout installer d'un coup (184 Mo avant, 70 Mo environ maintenant).
// Une seule fois par version et par langue ; jamais en économie de données ni hors connexion ; quatre téléchargements à la fois.
import { dessinsDesBoss } from '../../scripts/precache-rules'
import { getTargetLang, type LangCode } from '../engine/langs'

interface ADemande {
  langues: Record<string, string[]>
  boss: string[]
}

const CLE = (lang: string) => `barza.prechauffe.${__APP_VERSION__}.${lang}`
const PARALLELE = 4

async function telecharger(urls: string[]): Promise<void> {
  const file = [...urls]
  await Promise.all(
    Array.from({ length: PARALLELE }, async () => {
      for (let u = file.shift(); u; u = file.shift()) {
        if (!navigator.onLine) return
        await fetch(u).then((r) => r.arrayBuffer()).catch(() => undefined)
      }
    }),
  )
}

export async function prechauffer(lang: LangCode = getTargetLang()): Promise<void> {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (!navigator.onLine || conn?.saveData || !navigator.serviceWorker?.controller) return
  if (localStorage.getItem(CLE(lang))) return
  const res = await fetch(`${import.meta.env.BASE_URL}a-la-demande.json`, { cache: 'no-store' }).catch(() => null)
  if (!res?.ok) return
  const liste = (await res.json()) as ADemande
  const { BOSS_NAMES } = await import('../db/objets-data')
  const fichiers = [...(liste.langues[lang] ?? []), ...dessinsDesBoss(liste.boss, Object.keys(BOSS_NAMES))]
  await telecharger(fichiers.map((f) => `${import.meta.env.BASE_URL}${f}`))
  if (navigator.onLine) localStorage.setItem(CLE(lang), '1')
}

/** À appeler une fois l'app affichée : attend un moment calme pour ne pas gêner le démarrage. */
export function prechaufferPlusTard(): void {
  const lancer = () => void prechauffer().catch(() => undefined)
  setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(lancer, { timeout: 30_000 }) : lancer()), 20_000)
}
