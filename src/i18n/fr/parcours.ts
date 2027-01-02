// Parcours d'entrée : niveau ressenti, raisons, encouragement, rythme, chiffres, promesse (planche parcours4).
export const parcours = {
  etapeAria: 'Étape {n} sur {total}',
  continuer: 'Continuer',
  passer: 'Passer',
  retour: 'Retour',
  pseudo: { titre: 'Comment veux-tu qu’on t’appelle ?', aide: 'Un pseudo suffit, jamais ton vrai nom. Tu pourras le changer dans Profil.', champ: 'Ton pseudo' },
  priorites: {
    titre: 'Que veux-tu travailler en priorité ?',
    aide: 'Coche une ou plusieurs cases.',
    liste: { lecture: 'Compréhension écrite', ecoute: 'Compréhension orale', ecrit: 'Expression écrite', oral: 'Expression orale', gram: 'Grammaire', conj: 'Conjugaison', vocab: 'Vocabulaire' },
    enregistrer: 'Enregistrer',
    tout: 'Tout travailler',
    bouton: 'Mes priorités',
    fermer: 'Fermer',
  },
  decouverte: {
    kicker: 'Premiers mots', nouveau: 'Nouveau mot', retrouve: 'Retrouve-le', question: 'Que veut dire ce mot ?', compris: 'J’ai compris',
    bien: 'Bien joué !', cetait: 'C’était : {sens}',
    felicitations: 'Tes premiers pas en {langue} !', felicitationsTexte: 'Tu viens d’apprendre {n} mots. C’est le début de quelque chose.',
  },
  ressenti: {
    titre: 'Tu as déjà des bases en {langue} ?',
    niveaux: { '0': 'Je n’ai jamais pratiqué le {langue}', '1': 'Je débute en {langue}', '2': 'Je connais quelques mots', '3': 'Je tiens une conversation simple', '4': 'Je parle de sujets variés', '5': 'Je parle de sujets approfondis' },
  },
  raisons: {
    titre: 'Pourquoi apprends-tu cette langue ?',
    liste: { famille: 'Famille, proches', travail: 'Travail', voyage: 'Voyage', etudes: 'Études', installer: 'M’installer dans le pays', culture: 'Culture, musique, films', plaisir: 'Pour le plaisir', autre: 'Autre raison' },
    court: { famille: 'Famille', travail: 'Travail', voyage: 'Voyage', etudes: 'Études', installer: 'S’installer', culture: 'Culture', plaisir: 'Plaisir', autre: 'Ta raison' },
  },
  enc: {
    titreUne: '{raison}, c’est noté.',
    titreDeux: '{a} et {b}, c’est noté.',
    titreBeaucoup: 'Beaucoup de bonnes raisons !',
    une: {
      famille: { '0': 'On va t’aider à échanger avec ceux qui comptent pour toi.', '1': 'Parler avec tes proches dans leur langue : c’est parti.', '2': 'Les tiens vont apprécier. On s’y met ensemble.' },
      travail: { '0': 'On va t’aider à être à l’aise avec tes collègues.', '1': 'Réunions, échanges, messages : on va t’aider à trouver tes mots.', '2': 'Un vrai atout pour ton travail. On commence ?' },
      voyage: { '0': 'On va t’aider à te débrouiller sur la route.', '1': 'Demander, commander, échanger : tu vas voyager plus sereinement.', '2': 'Bonne route ! On prépare tes premiers échanges.' },
      etudes: { '0': 'On va t’aider à suivre tes cours sereinement.', '1': 'Lire, écouter, comprendre : on avance à ton rythme.', '2': 'Tes études méritent un bon coup de pouce. Allons-y.' },
      installer: { '0': 'On va t’aider à prendre tes repères.', '1': 'Voisins, démarches, courses : on va t’aider au quotidien.', '2': 'Nouveau départ ? On t’aide à te sentir chez toi.' },
      culture: { '0': 'On va t’aider à profiter des chansons et des films en version originale.', '1': 'Comprendre les paroles sans traduction : on y va pas à pas.', '2': 'La culture vue de l’intérieur, c’est un beau projet.' },
      plaisir: { '0': 'Apprendre pour le plaisir ? C’est la meilleure des raisons.', '1': 'On va faire de chaque session un bon moment.', '2': 'Curiosité, jeux de mots, découvertes : tout un programme.' },
      autre: { '0': 'Tes raisons t’appartiennent. On avance ensemble, à ton rythme.', '1': 'Quelle que soit ta raison, on t’aide à progresser chaque jour.', '2': 'C’est parti ! Tout s’adapte à ton rythme.' },
    },
    paire: {
      'famille-travail': 'On va t’aider à échanger avec ceux qui comptent pour toi, et à être à l’aise avec tes collègues.',
      'famille-voyage': 'Des proches et des voyages : on va t’aider à te sentir à l’aise, ici comme là-bas.',
      'culture-voyage': 'On va t’aider à voyager, et à comprendre ce que tu entendras en route.',
      'etudes-travail': 'Cours et travail : on va t’aider à être à l’aise dans les deux.',
      'installer-travail': 'Nouvelle vie, nouveau travail : on va t’aider à prendre tes repères partout.',
    },
    modele: 'On va t’aider à {a}, et à {b}.',
    beaucoup: 'On va t’aider à {a}, à {b}, et bien plus.',
    inf: {
      famille: 'échanger avec ceux qui comptent pour toi', travail: 'être à l’aise avec tes collègues', voyage: 'te débrouiller en voyage',
      etudes: 'suivre tes cours', installer: 'prendre tes repères', culture: 'comprendre chansons et films', plaisir: 't’amuser en apprenant',
    },
  },
  rythme: { titre: 'Combien de temps par jour ?' },
  represente: {
    titre: 'En une semaine, à {min} minutes par jour :',
    mots: 'mots nouveaux',
    scenes: 'scènes de la vie quotidienne',
    phrases: 'phrases dites à voix haute',
  },
  promesse: { titre: 'Dans un mois, tu pourras…', frere: 'Et m’aider à retrouver mon frère !', engager: 'S’engager' },
  cap: {
    famille: {
      debut: { t: 'Saluer et te présenter', s: 'Les premiers mots avec les tiens.' },
      a2: { t: 'Raconter ta journée à tes proches', s: 'Ce que tu as fait, ce que tu prévois.' },
      b1: { t: 'Suivre une discussion à table', s: 'Même quand tout le monde parle en même temps.' },
    },
    travail: {
      debut: { t: 'Dire ton métier et ton poste', s: 'Une phrase claire pour te présenter.' },
      a2: { t: 'Te présenter à tes collègues', s: 'Ton poste, ton parcours, tes projets.' },
      b1: { t: 'Prendre part à une réunion simple', s: 'Donner ton avis et poser une question.' },
    },
    voyage: {
      debut: { t: 'Demander ton chemin', s: 'Et comprendre la réponse.' },
      a2: { t: 'Te débrouiller au marché et au restaurant', s: 'Commander, demander le prix, payer.' },
      b1: { t: 'Échanger avec les gens du pays', s: 'Poser des questions et suivre les réponses.' },
    },
    etudes: {
      debut: { t: 'Comprendre des consignes simples', s: 'Les mots de la classe et du cours.' },
      a2: { t: 'Lire un texte court de cours', s: 'Repérer l’essentiel.' },
      b1: { t: 'Suivre un exposé simple', s: 'Repérer les idées principales.' },
    },
    installer: {
      debut: { t: 'Te présenter à tes voisins', s: 'Bonjour, ton prénom, d’où tu viens.' },
      a2: { t: 'Faire tes courses et tes démarches simples', s: 'À la poste, à la pharmacie, à la mairie.' },
      b1: { t: 'Gérer un rendez-vous ou un appel', s: 'Prendre, déplacer ou confirmer un rendez-vous.' },
    },
    culture: {
      debut: { t: 'Reconnaître des mots dans une chanson', s: 'Les premiers mots qui reviennent.' },
      a2: { t: 'Suivre les paroles d’un refrain', s: 'Et le chanter avec les autres.' },
      b1: { t: 'Suivre une scène de film simple', s: 'Comprendre l’essentiel des échanges.' },
    },
    plaisir: {
      debut: { t: 'Deviner un mot grâce au contexte', s: 'Le plaisir de comprendre par toi-même.' },
      a2: { t: 'Comprendre une blague simple', s: 'Et en rire au bon moment.' },
      b1: { t: 'Jouer avec les expressions', s: 'Comprendre les jeux de mots courants.' },
    },
    ecoute: {
      debut: { t: 'Comprendre une question simple', s: 'Quand on te parle lentement.' },
      a2: { t: 'Suivre une conversation simple', s: 'Quand on te parle à un rythme normal.' },
      b1: { t: 'Comprendre quand on parle vite', s: 'Même quand plusieurs personnes parlent.' },
    },
    oral: {
      debut: { t: 'Te présenter en quelques phrases', s: 'Ton prénom, d’où tu viens, ce que tu aimes.' },
      a2: { t: 'Tenir une conversation simple', s: 'Parler de toi, de tes goûts.' },
      b1: { t: 'Défendre ton avis', s: 'Argumenter dans une discussion.' },
    },
    lecture: {
      debut: { t: 'Lire des mots et des panneaux', s: 'Dans la rue, au marché.' },
      a2: { t: 'Lire un message court', s: 'Comprendre l’essentiel d’un SMS.' },
      b1: { t: 'Lire un article simple', s: 'Suivre l’idée générale.' },
    },
  },
} as const
