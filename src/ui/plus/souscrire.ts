// Souscrire et se désabonner : la formule change tout de suite, puis les cœurs suivent ses règles.
import { coeursDeLaFormule } from '../../db/hearts-data'
import type { Formule } from '../../engine/abonnement'
import { regles } from '../../engine/hearts'
import { activerPlus, arreterPlus } from './actif.svelte'

async function changer(appliquer: () => void): Promise<void> {
  const avant = regles()
  appliquer()
  // Base indisponible : les avantages restent ouverts, seuls les cœurs ne sont pas remplis.
  await coeursDeLaFormule(avant, regles()).catch(() => undefined)
}

export const souscrire = (formule: Formule): Promise<void> => changer(() => activerPlus(formule))
/** Revient à Gratuit. À l'ouverture de la vente, ouvrir ici la gestion de l'abonnement du store. */
export const seDesabonner = (): Promise<void> => changer(arreterPlus)
