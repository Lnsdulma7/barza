// Conversation with an ally (Storklang v8).

export const conversation = {
  quitter: 'Leave the conversation',
  barreAria: 'Conversation: {n} of {total} exchanges',
  filAria: 'Conversation with {nom}',
  ecouter: 'Listen to {nom}',
  reflechit: '{nom} is thinking…',
  choisis: 'Choose your answer',
  ecris: 'Write your answer',
  envoyer: 'Send',
  micDicter: 'Dictate your answer',
  micEcoute: 'Listening…',
  micRien: 'I did not hear anything. Try again or type your answer.',
  micRefuse: 'The microphone is blocked. Allow it in your phone settings, or type your answer.',
  micErreur: 'Dictation did not start. You can type your answer.',
  continuer: 'Continue',
  presque: 'Almost!',
  faux: 'Not quite',
  accents: 'Mind the accents: ă, â, î, ș, ț.',
  laBonne: 'The right answer',
  introuvable: 'This conversation no longer exists.',
  erreurReseau: 'The message did not go through. Check your connection and try again.',
  reseau: {
    titre: 'You are offline',
    texte: 'You can still talk with {nom}: she offers you answers to choose from.',
    suite: 'Free conversation will come back with the network.',
    cta: 'Continue with {nom}',
  },
  plafond: {
    titre: 'See you tomorrow for free conversation',
    texte: 'Meanwhile, {nom} offers you answers to choose from.',
    cta: 'Continue with {nom}',
  },
  consentement: {
    titre: 'Chat freely with {nom}',
    texte: '{nom} answers you thanks to Claude, Anthropic’s AI, which receives your written messages.',
    doux: 'Your first name is not sent. You can turn this option off in the settings.',
    simule: 'For now, {nom}’s replies are simulated: nothing is sent.',
    simulePlusTard: 'Later, {nom} will reply using Claude, Anthropic’s AI, which will receive your written messages. You can turn this off in the settings.',
    accepter: 'Accept and continue',
    plusTard: 'Later',
  },
  fin: {
    titreRo: 'Ce conversație frumoasă!',
    titreEn: 'What a lovely conversation!',
    titre: 'What a lovely conversation!',
    essaiRo: 'Bravo pentru încercare!',
    essaiEn: 'Well done for trying!',
    essai: 'Well done for trying!',
    justes: 'correct sentences',
    sur: 'out of {total}',
    adieuRo: 'Pe mâine!',
    adieuEn: 'See you tomorrow!',
    adieu: 'See you tomorrow!',
    revoir: { one: 'Review my mistake', other: 'Review my {n} mistakes' },
    terminer: 'Done',
  },
  revue: {
    titre: 'My mistakes',
    ta: 'Your answer',
    juste: 'The right answer',
    retour: 'Done',
  },
}

export const convReglages = {
  titre: 'Conversation with the AI',
  ia: 'Free conversation with the AI',
  iaAide: 'Bunica answers your written messages thanks to Claude, Anthropic’s AI. Turn it off here at any time: the conversations with answers to choose from stay available.',
  sim: 'Simulate the AI (test)',
  simAide: 'Nothing is sent: prepared answers replace the AI while you try it out.',
}

export const convTuile = {
  sous: '10 exchanges, answers to choose from',
  sousMeilleure: 'Best score: {n} out of {total}',
}
