// Saisons de la scène du feu (v0.36, VALIDÉ par Léo le 2026-12-17) : saisons « météo » de l'hémisphère nord,
// d'après la date du téléphone. Bascule le 1er mars (jour du Mărțișor, début du printemps en Moldavie),
// le 1er juin, le 1er septembre et le 1er décembre, à minuit. L'hiver a deux habillages : « colinde au village »
// jusqu'à Boboteaza (19 janvier), puis « neige douce » jusqu'à fin février (revue designer).

export type Saison = 'printemps' | 'ete' | 'automne' | 'hiver'
/** Habillage de la scène : une saison, ou l'hiver des colinde. Nom des fichiers : `<habillage>-<moment>.svg`. */
export type Habillage = Saison | 'hiver-colinde'

export function saisonAt(d: Date = new Date()): Saison {
  const m = d.getMonth() + 1
  if (m >= 3 && m <= 5) return 'printemps'
  if (m >= 6 && m <= 8) return 'ete'
  if (m >= 9 && m <= 11) return 'automne'
  return 'hiver'
}

export function habillageAt(d: Date = new Date()): Habillage {
  const m = d.getMonth() + 1
  if (m === 12 || (m === 1 && d.getDate() <= 19)) return 'hiver-colinde'
  return saisonAt(d)
}

/** Clé d'une saison précise (« hiver:2026 » couvre décembre 2026 à février 2027). */
export function saisonKey(d: Date = new Date()): string {
  const s = saisonAt(d)
  const y = s === 'hiver' && d.getMonth() < 2 ? d.getFullYear() - 1 : d.getFullYear()
  return `${s}:${y}`
}

/** Phrase de Barza à la première ouverture d'une saison. */
export const SAISON_BULLE: Record<Saison, [string, string]> = {
  printemps: ['A venit primăvara!', 'Le printemps est là !'],
  ete: ['Vara e în toi!', 'L’été bat son plein !'],
  automne: ['A venit toamna.', 'L’automne est arrivé.'],
  hiver: ['Iarna bate la ușă.', 'L’hiver frappe à la porte.'],
}

/** Description de la scène pour les lecteurs d'écran. */
export const HABILLAGE_LABEL: Record<Habillage, string> = {
  printemps: 'au printemps, sous le noyer en fleurs',
  ete: 'en été, devant les tournesols',
  automne: 'en automne, sous les feuilles qui tombent',
  'hiver-colinde': 'en hiver, sous la neige, avec l’étoile des colinde',
  hiver: 'en hiver, sous la neige',
}
