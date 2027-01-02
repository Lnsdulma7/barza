// Empreinte (hash) de chaque pack de content/packs/ : identifiant du pack -> empreinte courte du fichier.
// Utilisée par le build (vite.config.ts, module virtuel `virtual:packs-manifest`) et par les tests.
// Au démarrage, l'app compare ces empreintes à celles déjà installées sur le téléphone et ne recharge que les packs modifiés.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export function packsManifest(dossier = 'content/packs'): Record<string, string> {
  const manifeste: Record<string, string> = {}
  for (const nom of readdirSync(dossier).filter((n) => n.endsWith('.json')).sort()) {
    manifeste[nom.replace(/\.json$/, '')] = createHash('sha1').update(readFileSync(join(dossier, nom))).digest('base64url').slice(0, 10)
  }
  return manifeste
}
