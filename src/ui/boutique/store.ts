// Boutique en direct : solde, objets acquis, vente du jour, souhait (se recalcule à chaque achat).
import { liveQuery } from 'dexie'
import { loadShop } from '../../db/boutique-data'

export const shopLive = () => liveQuery(() => loadShop())

export const RAYONS = [
  { id: 'tout', label: 'Tout' },
  { id: 'cigogne', label: 'Cigogne' },
  { id: 'allies', label: 'Alliés' },
  { id: 'decor', label: 'Décors' },
  { id: 'confettis', label: 'Confettis' },
  { id: 'cri', label: 'Cris' },
  { id: 'cadre', label: 'Cadres' },
  { id: 'bulle', label: 'Bulles' },
  { id: 'theme', label: 'Thèmes' },
  { id: 'frise', label: 'Frises' },
  { id: 'sons', label: 'Sons' },
  { id: 'titre', label: 'Titres' },
  { id: 'utile', label: 'Utile' },
] as const
