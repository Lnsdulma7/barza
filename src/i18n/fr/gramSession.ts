// Session d'exercices de grammaire : leçon, rappel, boss (src/ui/screens/GramSession.svelte).
export const gramSession = {
  preparation: 'Préparation des exercices…',
  vide: { titre: 'Pas d’exercice', texte: 'Cette leçon n’a pas encore d’exercices.' },
  fin: {
    rappel: 'Rappel terminé',
    acquise: 'Leçon acquise',
    terminee: 'Leçon terminée',
    reussites: { one: '{n} réussite sur {total} du premier coup', other: '{n} réussites sur {total} du premier coup' },
  },
  bilan: {
    tientBien: 'La règle tient bien.',
    presque: 'Presque : la règle reviendra un peu plus tôt.',
    vite: 'Elle reviendra vite : relis la règle si besoin.',
    prochainRappel: 'Prochain rappel {quand}.',
    acquise: 'Tu as réussi au moins {pct} % des exercices : la leçon est acquise.',
    reviendra: 'Elle reviendra dans « À revoir » {quand}, en 3 exercices.',
    pasAcquise: 'Il faut {pct} % de réussite au premier essai pour acquérir la leçon. Relis la règle, puis réessaie : seule ta dernière réponse à chaque exercice compte.',
  },
  date: { plusTard: 'plus tard aujourd’hui', le: 'le {date}' },
  boutons: {
    relire: 'Relire la leçon',
    continuerConj: 'Continuer : conjugaison',
    refaire: 'Refaire les exercices',
    accueil: 'Retour à l’accueil',
  },
  quitterLabel: 'Quitter les exercices',
  deuxiemeEssai: 'deuxième essai',
  bienVu: 'Bien vu !',
  tuAsTouche: 'Tu as touché',
  phraseCorrigee: 'Phrase corrigée',
  diacritiques: 'Juste, mais attention aux diacritiques (ă, â, î, ș, ț).',
  revoirRegle: 'Revoir la règle',
  reviendra: 'Cet exercice reviendra en fin de série.',
  quitter: {
    titre: 'Quitter les exercices ?',
    gardees: 'Tes réponses sont gardées : elles comptent pour l’état de la leçon.',
  },
} as const
