// Budgets de performance par écran (mesurés par scripts/audit-perf.mjs, processeur ralenti 4×). Voir ce fichier avant d'en relever un :
// un budget qui monte est une régression à comprendre, pas un chiffre à ajuster.
export const LANGUES_PAR_DEFAUT = ['ro', 'en', 'es', 'de', 'it', 'ru', 'pl', 'uk', 'el', 'sw', 'ja']

export const ECRANS = [
  { nom: 'accueil', route: '' },
  { nom: 'reviser', route: 'reviser' },
  { nom: 'apprendre', route: 'apprendre' },
  { nom: 'lire', route: 'lire' },
  { nom: 'profil', route: 'profil' },
  { nom: 'social', route: 'social' },
  { nom: 'voyage', route: 'accueil/voyage' },
  { nom: 'calendrier', route: 'accueil/calendrier' },
  { nom: 'trophees', route: 'accueil/trophees' },
  { nom: 'stats', route: 'profil/stats' },
  { nom: 'succes', route: 'profil/succes' },
  { nom: 'boutique', route: 'profil/boutique' },
  { nom: 'reglages', route: 'profil/reglages' },
  { nom: 'quiz', route: 'reviser/quiz' },
  { nom: 'cartes', route: 'reviser/cartes' },
  { nom: 'points-faibles', route: 'reviser/points-faibles' },
  { nom: 'grammaire', route: 'apprendre/grammaire' },
  { nom: 'conjugaisons', route: 'apprendre/conjugaisons' },
  { nom: 'histoires', route: 'lire/histoires' },
  { nom: 'journal', route: 'lire/journal' },
  { nom: 'cecr', route: 'profil/cecr' },
  { nom: 'erreurs', route: 'profil/erreurs' },
  { nom: 'coeurs', route: 'profil/coeurs' },
  { nom: 'records', route: 'profil/records' },
  { nom: 'vestiaire', route: 'profil/vestiaire' },
]

/**
 * Plafonds par écran, mesurés le 2026-12-30 sur ro, en et uk (processeur ralenti 4×) puis arrondis largement :
 * - requetes : requêtes réseau déclenchées en ouvrant l'écran (avant correctif, Lire en faisait 107) ;
 * - kooctets : octets chargés (avant correctif, Lire en chargeait 4 231 Ko) ;
 * - lecturesPacks : lectures de la table des packs (avant correctif, jusqu'à 150 sur un écran) ;
 * - blocageMs / pireMs : temps où le fil principal est bloqué, au total et pour la pire image. Plafonds larges : ils ne
 *   retiennent que les catastrophes, car la machine d'intégration continue est plus lente et moins régulière qu'un poste.
 */
export const BUDGETS = {
  defaut: { requetes: 80, kooctets: 1500, lecturesPacks: 25, blocageMs: 1500, pireMs: 1200 },
  ecrans: {
    accueil: { kooctets: 3500 },
    voyage: { kooctets: 3500 },
    lire: { requetes: 45 },
    histoires: { requetes: 45 },
  },
}
