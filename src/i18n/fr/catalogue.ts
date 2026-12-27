// Catalogues : objets utilisables, boutique, accessoires, tenues, cadres, bulles, confettis, cris, thème Vară.
// (engine/objets.ts, engine/boutique.ts, ui/accessoires.ts, ui/cosmetiques.ts) ; textes lus à chaque accès (i18n/lazy.ts).
export const catalogue = {
  accChapeau: { nom: 'Chapeau de paille', desc: 'Pour les étés à la campagne, chez bunica.' },
  accLunettes: { nom: 'Lunettes de soleil', desc: 'Pour la route du sud, vers Cahul.' },
  accGhiocel: { nom: 'Perce-neige', desc: 'Ghiocel : première fleur du printemps, souvent offerte avec le mărțișor. Accroché au foulard.' },
  accCozonac: { nom: 'Cozonac', desc: 'Une part de brioche marbrée, celle des fêtes.' },
  themeCricova: { nom: 'Nuit de Cricova', desc: 'Bordeaux des caves de Cricova et or du vin. Toute l’interface change de couleurs.' },
  themeIarna: { nom: 'Iarnă', desc: 'L’hiver moldave : bleu givre et neige. Toute l’interface change de couleurs.' },
  friseVigne: { nom: 'Frise vigne', desc: 'Feuilles et grappes en point de croix.' },
  friseEtoile: { nom: 'Frise étoile', desc: 'L’étoile à huit branches des tapis moldaves.' },
  friseEpis: { nom: 'Frise épis', desc: 'Épis de blé en chevrons.' },
  timbreTambal: { nom: 'Sons Țambal', desc: 'Toutes les réponses jouées au țambal, le cymbalum des orchestres de mariage.' },
  timbreCloche: { nom: 'Sons Clochette', desc: 'Toutes les réponses jouées sur des clochettes claires.' },
  titreUcenic: { nom: '« Ucenic »', desc: 'Apprenti : sous ton nom dans le profil.' },
  titreCalator: { nom: '« Călător »', desc: 'Voyageur : sous ton nom dans le profil.' },
  titreVorbaret: { nom: '« Vorbăreț »', desc: 'Bavard : sous ton nom dans le profil.' },
  titrePovestitor: { nom: '« Povestitor »', desc: 'Conteur : sous ton nom dans le profil.' },
  titreGospodar: { nom: '« Gospodar »', desc: 'Bon maître de maison : sous ton nom dans le profil.' },
  accFluier: { nom: 'Fluier', desc: 'La flûte de berger des collines, tenue devant le corps.' },
  accBatista: { nom: 'Batistă brodée', desc: 'Un mouchoir brodé au point de croix, glissé sous l’aile.' },
  accCasquette: { nom: 'Casquette plate', desc: 'Une casquette en tweed, comme dans le Yorkshire.' },
  accBonnet: { nom: 'Bonnet écossais', desc: 'Un bonnet à pompon des Highlands.' },
  accHoux: { nom: 'Branche de houx', desc: 'Une branche de houx aux baies rouges, tenue sous l’aile.' },
  accChene: { nom: 'Couronne de chêne', desc: 'Une couronne de feuilles et de glands, comme le Green Man.' },
  accTasse: { nom: 'Tasse de thé', desc: 'Une tasse de thé bien chaud, comme chez Nan Peggy.' },
  accMarron: { nom: 'Marron sur ficelle', desc: 'Un marron au bout d’une ficelle, pour le jeu des conkers.' },
  accHautdeforme: { nom: 'Haut-de-forme bleu', desc: 'Un haut-de-forme bleu à azulejo, comme l’Home dels Nassos à Barcelone.' },
  accTxapela: { nom: 'Béret basque', desc: 'Une txapela noire, comme celle de Nerea à Anboto.' },
  accSuroit: { nom: 'Suroît de marin', desc: 'Un suroît jaune, comme celui de Xoán à Finisterre.' },
  accEventail: { nom: 'Éventail', desc: 'Un éventail à rayures, comme la dame de la Tarasca à Grenade.' },
  accChurros: { nom: 'Cornet de churros', desc: 'Un cornet de churros tout chauds, comme chez Carmen à Madrid.' },
  accGuitare: { nom: 'Petite guitare', desc: 'Une petite guitare, comme celle de Lola à Grenade.' },
  accGrelots: { nom: 'Bonnet à grelots', desc: 'Un bonnet à deux cornes et à grelots, comme Till Eulenspiegel à Brunswick.' },
  accChapeauplume: { nom: 'Chapeau à plume', desc: 'Un chapeau rouge à plume verte, comme le joueur de flûte de Hamelin.' },
  accCasquevelo: { nom: 'Casque de vélo', desc: 'Un casque de vélo jaune, comme celui de Greta à Brême.' },
  accBretzel: { nom: 'Bretzel', desc: 'Un bretzel doré et salé, comme celui d’Emre à Hamelin.' },
  accCoucou: { nom: 'Pendule à coucou', desc: 'Une petite pendule à coucou, comme en Forêt-Noire.' },
  accOreiller: { nom: 'Oreiller de Frau Holle', desc: 'Un oreiller bien gonflé : quand on le secoue, il neige.' },
  accSpice: { nom: 'Coroniță d’épis', desc: 'Une couronne d’épis de blé, comme à la moisson.' },
  gel: { nom: 'Gel de série', desc: 'Protège ta série un jour où tu ne peux pas jouer, après les gels gagnés. Un seul acheté en réserve.' },
  suffixeTenue: 'Visible dans toutes les scènes.',
  suffixeCri: 'Quand tu touches Barza.',
  suffixeBulle: 'Pour les messages de Barza.',
} as const

export const tenues = {
  lilia: { nom: 'Ie de fête de Lilia', desc: 'Manches sombres brodées de rouge et d’ocre, pour les jours de fête.' },
  nicu: { nom: 'Căciulă de Nicu', desc: 'Bonnet d’agneau noir à la place de sa casquette grise.' },
  bunica: { nom: 'Tablier de fête de bunica', desc: 'Tablier rouge brodé, celui du dimanche.' },
} as const

export const cadres = {
  brode: { nom: 'Cadre brodé', desc: 'Point de croix rouge et ocre autour de ta pastille.' },
  dore: { nom: 'Cadre doré', desc: 'Un anneau d’or, comme une médaille.' },
  vigne: { nom: 'Cadre vigne', desc: 'Un cercle vert vigne, piqué de grains de raisin.' },
} as const

export const bulles = {
  papier: { nom: 'Bulle papier', desc: 'Les mots de Barza sur un papier crème.' },
  brodee: { nom: 'Bulle brodée', desc: 'Un liseré en point de croix rouge.' },
  bois: { nom: 'Bulle bois peint', desc: 'Bois brun peint, fleur ocre dans le coin.' },
} as const

export const confettis = {
  pommier: { nom: 'Pétales de pommier', desc: 'Des pétales roses et blancs, au printemps des vergers.' },
  raisin: { nom: 'Grains de raisin', desc: 'Une pluie de grains violets et verts.' },
  flocons: { nom: 'Flocons', desc: 'De la neige qui tombe en douceur.' },
} as const

export const cris = {
  rafale: { nom: 'Grande rafale', desc: 'Un long claquement de bec, avec son écho.' },
  fluier: { nom: 'Petit fluier', desc: 'Trois notes de flûte de berger.' },
  trille: { nom: 'Trille joyeux', desc: 'Un trille d’oiseau, vif et gai.' },
} as const

export const themeVara = { nom: 'Vară', desc: 'L’été moldave : tournesol, blé mûr et ciel chaud. Toute l’interface change de couleurs.' } as const

export const accessoires = {
  sac: { nom: 'Sac de voyage' },
  chapeau: { nom: 'Chapeau de paille', avec: 'son chapeau de paille' },
  lunettes: { nom: 'Lunettes de soleil', avec: 'ses lunettes de soleil' },
  ghiocel: { nom: 'Perce-neige', avec: 'son perce-neige' },
  cozonac: { nom: 'Cozonac', avec: 'sa part de cozonac' },
  martisor: { nom: 'Mărțișor', avec: 'son mărțișor' },
  caciula: { nom: 'Căciulă', avec: 'sa căciulă' },
  couronne: { nom: 'Couronne de fleurs', avec: 'sa couronne de fleurs' },
  raisin: { nom: 'Grappe de raisin', avec: 'sa grappe de raisin' },
  toque: { nom: 'Toque de diplômée', avec: 'sa toque de diplômée' },
  fluier: { nom: 'Fluier', avec: 'son fluier' },
  batista: { nom: 'Batistă brodée', avec: 'sa batistă brodée' },
  spice: { nom: 'Coroniță d’épis', avec: 'sa coroniță d’épis' },
  casquette: { nom: 'Casquette plate', avec: 'sa casquette' },
  bonnet: { nom: 'Bonnet écossais', avec: 'son bonnet écossais' },
  houx: { nom: 'Branche de houx', avec: 'sa branche de houx' },
  chene: { nom: 'Couronne de chêne', avec: 'sa couronne de chêne' },
  tasse: { nom: 'Tasse de thé', avec: 'sa tasse de thé' },
  marron: { nom: 'Marron sur ficelle', avec: 'son marron' },
  hautdeforme: { nom: 'Haut-de-forme bleu', avec: 'son haut-de-forme' },
  txapela: { nom: 'Béret basque', avec: 'sa txapela' },
  suroit: { nom: 'Suroît de marin', avec: 'son suroît' },
  eventail: { nom: 'Éventail', avec: 'son éventail' },
  churros: { nom: 'Cornet de churros', avec: 'ses churros' },
  guitare: { nom: 'Petite guitare', avec: 'sa guitare' },
  grelots: { nom: 'Bonnet à grelots', avec: 'son bonnet à grelots' },
  chapeauplume: { nom: 'Chapeau à plume', avec: 'son chapeau à plume' },
  casquevelo: { nom: 'Casque de vélo', avec: 'son casque de vélo' },
  bretzel: { nom: 'Bretzel', avec: 'son bretzel' },
  coucou: { nom: 'Pendule à coucou', avec: 'sa pendule à coucou' },
  oreiller: { nom: 'Oreiller de Frau Holle', avec: 'son oreiller' },
} as const

export const objets = {
  potionVerte: { nom: 'Potion', effet: '+1 cœur, si tu en as au moins 1.' },
  potion: { nom: 'Super potion', effet: '+3 cœurs, si tu en as au moins 1.' },
  plume: { nom: 'Plume de résurrection', effet: 'Proposée quand tu n’as plus de cœurs : +5, à la place de la récupération.' },
  bouclier: { nom: 'Bouclier', effet: 'Se lève en début d’exercice : aucun cœur perdu jusqu’à la fin.' },
  lanterne: { nom: 'Lanterne', effet: 'Pendant une question : 2 propositions écartées (ou le début de la réponse). Pas de cœur perdu sur cette question ; note plafonnée à A.' },
  fer: { nom: 'Fer à cheval', effet: 'À armer pendant un exercice : annule ta prochaine erreur. Note plafonnée à S.' },
  epee: { nom: 'Épée', effet: 'Saute une question : elle ne revient pas, ni XP, ni cœur. Pas en boss.' },
  sablier: { nom: 'Sablier', court: 'Un chrono par question (9 s en QCM, 22 s à taper). Temps écoulé = erreur.', effet: 'Un chrono par question (9 s en QCM, 22 s à taper). Temps écoulé = erreur. +50 % d’XP.' },
  ardei: { nom: 'Ardei iute', court: 'Tout à taper, aucun choix proposé.', effet: 'Tout à taper, aucun choix proposé. +50 % d’XP.' },
  pimenton: { nom: 'Boîte de pimentón', court: 'Tout à taper, aucun choix proposé.', effet: 'Tout à taper, aucun choix proposé. +50 % d’XP.' },
  raifort: { nom: 'Pot de raifort', court: 'Tout à taper, aucun choix proposé.', effet: 'Tout à taper, aucun choix proposé. +50 % d’XP.' },
  moutarde: { nom: 'Pot de moutarde', court: 'Tout à taper, aucun choix proposé.', effet: 'Tout à taper, aucun choix proposé. +50 % d’XP.' },
  clochette: { nom: 'Clochette', court: 'Voix seule : le mot {cible} n’est pas écrit.', effet: 'Voix seule : le mot {cible} n’est pas écrit. +30 % d’XP.' },
  aiguille: { nom: 'Aiguille', court: 'Diacritiques exigés : « presque juste » compte faux.', effet: 'Diacritiques exigés : « presque juste » compte faux. +30 % d’XP.' },
  miroir: { nom: 'Miroir', court: 'Tout dans le sens français → {cible}.', effet: 'Tout dans le sens français → {cible}. +30 % d’XP.' },
  familleCoeurs: 'Pour les cœurs',
  familleAider: 'Pour t’aider',
  famillePimenter: 'Pour pimenter (+XP)',
} as const
