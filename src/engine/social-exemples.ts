// Joueurs et amis d'exemple de l'aperçu (SOCIAL_APERCU) : rien de tout cela n'est réel, et l'écran le dit.
import type { Foulard, Joueur } from './social'

const GROUPE: [string, Foulard, number, number][] = [
  ['Vera', 'vera', 2310, 410], ['Luca', 'noa', 2045, 380], ['Kenji', 'ana', 1890, 220], ['Sofia', 'ines', 1720, 300],
  ['Amir', 'tomas', 1560, 180], ['', 'leo', 1480, 240], ['Edi', 'tomas', 1395, 150], ['Maja', 'noa', 1310, 260],
  ['Pablo', 'mihai', 1180, 90], ['Hana', 'vera', 1090, 200], ['Nils', 'ana', 985, 120], ['Chloé', 'ines', 930, 0],
  ['Radu', 'mihai', 860, 140], ['Emma', 'noa', 790, 80], ['Joao', 'tomas', 705, 60], ['Lina', 'vera', 640, 0],
  ['Omar', 'noa', 560, 110], ['Greta', 'ines', 410, 0], ['Tariq', 'ana', 300, 50], ['Zoé', 'tomas', 180, 0],
]

/** Le groupe de ligue d'exemple. La ligne « moi » porte le pseudo et le foulard choisis. */
export function groupeExemple(pseudo: string, foulard: Foulard): Joueur[] {
  return GROUPE.map(([nom, couleur, xp, jour], i) =>
    nom ? { id: `ex${i}`, nom, couleur, xp, jour } : { id: 'moi', nom: pseudo, couleur: foulard, xp, jour, moi: true },
  )
}

export type AmiId = 'ana' | 'mihai' | 'ines' | 'tomas'

export interface Ami {
  id: AmiId
  nom: string
  foulard: Foulard
  langue: 'ro' | 'en' | 'es'
  niveau: 'A2' | 'B1'
  mots: number
  histoires: number
  /** Nom propre ; « Londres » est traduit à l'affichage. */
  ville: string
  /** Mots d'encouragement, dans la langue que l'ami apprend. */
  bravos: [string, string, string]
  /** Ce que sa cigogne dit dans le nid, dans la langue qu'il apprend. */
  bulle: string
}

const ROUMAIN: [string, string, string] = ['Bravo!', 'Foarte bine!', 'Felicitări!']

export const AMIS: Record<AmiId, Ami> = {
  ana: { id: 'ana', nom: 'Ana', foulard: 'ana', langue: 'ro', niveau: 'B1', mots: 31, histoires: 3, ville: 'Soroca', bravos: ROUMAIN, bulle: 'Am reușit!' },
  mihai: { id: 'mihai', nom: 'Mihai', foulard: 'mihai', langue: 'en', niveau: 'A2', mots: 18, histoires: 2, ville: 'Londres', bravos: ['Well done!', 'Great!', 'Bravo!'], bulle: 'Ready?' },
  ines: { id: 'ines', nom: 'Inès', foulard: 'ines', langue: 'es', niveau: 'A2', mots: 12, histoires: 1, ville: 'Madrid', bravos: ['¡Bravo!', '¡Muy bien!', '¡Genial!'], bulle: '¡Lo logré!' },
  tomas: { id: 'tomas', nom: 'Tomas', foulard: 'tomas', langue: 'ro', niveau: 'A2', mots: 8, histoires: 1, ville: 'Orhei', bravos: ROUMAIN, bulle: 'Hai!' },
}

export function isAmi(x: string): x is AmiId {
  return x in AMIS
}
