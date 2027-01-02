// Entry journey: felt level, reasons, encouragement, pace, weekly numbers, promise (parcours4 board).
export const parcours = {
  etapeAria: 'Step {n} of {total}',
  continuer: 'Continue',
  passer: 'Skip',
  retour: 'Back',
  pseudo: { titre: 'What should we call you?', aide: 'A nickname is enough, never your real name. You can change it in Profile.', champ: 'Your nickname' },
  priorites: {
    titre: 'What do you want to work on first?',
    aide: 'Tick one or more boxes.',
    liste: { lecture: 'Reading', ecoute: 'Listening', ecrit: 'Writing', oral: 'Speaking', gram: 'Grammar', conj: 'Verb conjugation', vocab: 'Vocabulary' },
    enregistrer: 'Save',
    tout: 'Work on everything',
    bouton: 'My priorities',
    fermer: 'Close',
  },
  decouverte: {
    kicker: 'First words', nouveau: 'New word', retrouve: 'Find it again', question: 'What does this word mean?', compris: 'Got it',
    bien: 'Well done!', cetait: 'It was: {sens}',
    felicitations: 'Your first steps in {langue}!', felicitationsTexte: 'You just learned {n} words. This is the start of something.',
  },
  ressenti: {
    titre: 'Do you already know some {langue}?',
    niveaux: { '0': 'I’ve never practised {langue}', '1': 'I’m a beginner in {langue}', '2': 'I know a few words', '3': 'I can hold a simple conversation', '4': 'I can talk about a range of topics', '5': 'I can talk about topics in depth' },
  },
  raisons: {
    titre: 'Why are you learning this language?',
    liste: { famille: 'Family, loved ones', travail: 'Work', voyage: 'Travel', etudes: 'Studies', installer: 'Settling in the country', culture: 'Culture, music, films', plaisir: 'For fun', autre: 'Another reason' },
    court: { famille: 'Family', travail: 'Work', voyage: 'Travel', etudes: 'Studies', installer: 'Settling in', culture: 'Culture', plaisir: 'Fun', autre: 'Your reason' },
  },
  enc: {
    titreUne: '{raison}, noted.',
    titreDeux: '{a} and {b}, noted.',
    titreBeaucoup: 'Plenty of good reasons!',
    une: {
      famille: { '0': 'We’ll help you talk with the people who matter to you.', '1': 'Talking with your loved ones in their language: let’s go.', '2': 'They’ll love it. We’ll get started together.' },
      travail: { '0': 'We’ll help you feel at ease with your colleagues.', '1': 'Meetings, chats, messages: we’ll help you find your words.', '2': 'A real asset for your work. Shall we start?' },
      voyage: { '0': 'We’ll help you get by on the road.', '1': 'Ask, order, chat: you’ll travel more easily.', '2': 'Safe travels! Let’s prepare your first conversations.' },
      etudes: { '0': 'We’ll help you follow your classes with confidence.', '1': 'Read, listen, understand: we’ll go at your pace.', '2': 'Your studies deserve a boost. Let’s go.' },
      installer: { '0': 'We’ll help you find your bearings.', '1': 'Neighbours, paperwork, shopping: we’ll help day to day.', '2': 'A fresh start? We’ll help you feel at home.' },
      culture: { '0': 'We’ll help you enjoy songs and films in the original language.', '1': 'Understanding lyrics without a translation: one step at a time.', '2': 'Culture from the inside is a great project.' },
      plaisir: { '0': 'Learning for fun? It’s the best reason there is.', '1': 'We’ll make every session a good moment.', '2': 'Curiosity, wordplay, discoveries: quite a programme.' },
      autre: { '0': 'Your reasons are yours. We’ll go together, at your pace.', '1': 'Whatever your reason, we’ll help you progress every day.', '2': 'Let’s go! Everything adapts to your pace.' },
    },
    paire: {
      'famille-travail': 'We’ll help you talk with the people who matter to you, and feel at ease with your colleagues.',
      'famille-voyage': 'Loved ones and travel: we’ll help you feel at ease, here and there.',
      'culture-voyage': 'We’ll help you travel, and understand what you hear along the way.',
      'etudes-travail': 'Classes and work: we’ll help you feel at ease in both.',
      'installer-travail': 'A new life, a new job: we’ll help you find your bearings everywhere.',
    },
    modele: 'We’ll help you {a}, and {b}.',
    beaucoup: 'We’ll help you {a}, {b}, and much more.',
    inf: {
      famille: 'talk with the people who matter to you', travail: 'feel at ease with your colleagues', voyage: 'get by when travelling',
      etudes: 'follow your classes', installer: 'find your bearings', culture: 'understand songs and films', plaisir: 'have fun while learning',
    },
  },
  rythme: { titre: 'How much time per day?' },
  represente: {
    titre: 'In one week, at {min} minutes a day:',
    mots: 'new words',
    scenes: 'everyday-life scenes',
    phrases: 'sentences said out loud',
  },
  promesse: { titre: 'In a month, you’ll be able to…', frere: 'And help me find my brother!', engager: 'I’m in' },
  cap: {
    famille: {
      debut: { t: 'Greet people and introduce yourself', s: 'The first words with your loved ones.' },
      a2: { t: 'Tell your family about your day', s: 'What you did, what you’re planning.' },
      b1: { t: 'Follow a conversation at the table', s: 'Even when everyone talks at once.' },
    },
    travail: {
      debut: { t: 'Say what you do for a living', s: 'One clear sentence to introduce yourself.' },
      a2: { t: 'Introduce yourself to your colleagues', s: 'Your role, your background, your projects.' },
      b1: { t: 'Take part in a simple meeting', s: 'Give your opinion and ask a question.' },
    },
    voyage: {
      debut: { t: 'Ask the way', s: 'And understand the answer.' },
      a2: { t: 'Get by at the market and in restaurants', s: 'Order, ask the price, pay.' },
      b1: { t: 'Chat with local people', s: 'Ask questions and follow the answers.' },
    },
    etudes: {
      debut: { t: 'Understand simple instructions', s: 'The words of the classroom and the course.' },
      a2: { t: 'Read a short course text', s: 'Spot the essentials.' },
      b1: { t: 'Follow a simple talk', s: 'Spot the main ideas.' },
    },
    installer: {
      debut: { t: 'Introduce yourself to your neighbours', s: 'Hello, your name, where you’re from.' },
      a2: { t: 'Do your shopping and simple errands', s: 'At the post office, the pharmacy, the town hall.' },
      b1: { t: 'Handle an appointment or a call', s: 'Book, move or confirm an appointment.' },
    },
    culture: {
      debut: { t: 'Recognise words in a song', s: 'The first words that keep coming back.' },
      a2: { t: 'Follow the words of a chorus', s: 'And sing along with everyone.' },
      b1: { t: 'Follow a simple film scene', s: 'Understand the gist of the exchanges.' },
    },
    plaisir: {
      debut: { t: 'Guess a word from context', s: 'The joy of working it out yourself.' },
      a2: { t: 'Understand a simple joke', s: 'And laugh at the right moment.' },
      b1: { t: 'Play with expressions', s: 'Understand common wordplay.' },
    },
    ecoute: {
      debut: { t: 'Understand a simple question', s: 'When people speak slowly.' },
      a2: { t: 'Follow a simple conversation', s: 'When people speak at a normal pace.' },
      b1: { t: 'Understand fast speech', s: 'Even when several people are talking.' },
    },
    oral: {
      debut: { t: 'Introduce yourself in a few sentences', s: 'Your name, where you’re from, what you like.' },
      a2: { t: 'Hold a simple conversation', s: 'Talk about yourself and your tastes.' },
      b1: { t: 'Defend your opinion', s: 'Make your case in a discussion.' },
    },
    lecture: {
      debut: { t: 'Read words and signs', s: 'In the street, at the market.' },
      a2: { t: 'Read a short message', s: 'Understand the gist of a text message.' },
      b1: { t: 'Read a simple article', s: 'Follow the general idea.' },
    },
  },
} as const
