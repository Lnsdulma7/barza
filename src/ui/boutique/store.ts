// Boutique en direct : solde, objets acquis, vente du jour, souhait (se recalcule à chaque achat).
import { liveQuery } from 'dexie'
import { loadShop } from '../../db/boutique-data'

export const shopLive = () => liveQuery(() => loadShop())

export const RAYONS = ['tout', 'cigogne', 'allies', 'confettis', 'cri', 'cadre', 'bulle', 'theme', 'frise', 'sons', 'titre', 'utile'] as const
