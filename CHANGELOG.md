# Changelog

## 0.339.3 — 2027-01-02 — Téléchargement allégé : le cache hors-ligne passe de 184 Mo à 77 Mo

- Cause probable du « Service worker : absent » : le service worker (qui permet le hors-ligne) devait télécharger 4 791 fichiers / 184 Mo d'un coup pour s'installer, et l'installation échouait sur le téléphone de Léo depuis la v0.336 (117 Mo en v0.319, où il était actif). Non confirmé sur le téléphone : à vérifier avec le prochain diagnostic.
- Installé d'un coup : le cœur de l'app, le roumain, le français et l'anglais (2 461 fichiers, 77 Mo). Gardés à la première vue puis préchargés en tâche de fond (une fois par version, jamais en économie de données) : le contenu des 11 autres langues et les dessins de boss du monde joué. Le hors-ligne reste complet pour la langue apprise.
- Le diagnostic indique maintenant si le service worker est enregistré/actif/en attente et la liste des caches.
- Nettoyage du cache à la demande à chaque mise à jour (anciens fichiers retirés). Progression et sauvegardes non touchées.

## 0.339.2 — 2027-01-02 — Accueil moins gourmand : la scène se met au repos quand tu touches

- Mesure (téléphone simulé 4× plus lent, accueil au repos) : la scène animée occupait environ deux tiers du processeur, même sans rien toucher, et retardait les touchers.
- La scène de l'accueil se met en pause dès que le doigt se pose (changement de page, boutons) et reprend 1,2 s après le dernier toucher.
- Si le téléphone peine (beaucoup d'images en retard pendant les premières secondes, ou deux touchers qui mettent plus de 150 ms à réagir), la scène reste en pose calme pendant 3 jours (mêmes règles que « réduire les animations », sans modifier ce réglage). Mesure : 3 856 ms → 438 ms de travail en 6 s.

## 0.339.1 — 2027-01-02 — Apprendre : pages blanches, retours et boutons

- Pages de conjugaison signalées blanches (boss des irréguliers, fiches de temps, tous les verbes) : leur style est désormais chargé avec l'app ; si une page ne se charge pas, l'app recharge une fois puis l'explique au lieu de rester blanche. Cause exacte non reproduite hors du téléphone.
- Retour : leçon ouverte depuis le Mémo → Mémo ; Mémo ouvert depuis une leçon → la leçon ; Mémo ouvert depuis Conjugaison → Conjugaison ; flèche d'une leçon → liste des leçons.
- Grammaire : les leçons de « Ton programme » sont des cartes à toucher numérotées ; celle en cours est bordée de rouge.
- Apprendre : les trois raccourcis du bas sont retirés ; « Voir les leçons » et « Voir les temps et les verbes » deviennent des boutons.

## 0.339.0 — 2027-01-02 — Niveau « Jamais pratiqué », bilan honnête, bouton d'écoute centré

- Nouveau premier choix au niveau ressenti : « Je n'ai jamais pratiqué {langue} ». Il saute le test de niveau et le bilan, enregistre A1 palier 1 comme point de départ (marqué sans test), puis mène aux priorités et à l'accueil. Les niveaux ressentis 1 à 5 enregistrés gardent leur sens.
- Le pur débutant n'a pas de test : il fait à la place 6 étapes de premiers mots (3 mots du pack « Salutations » à découvrir avec écoute et lecture, puis 3 questions à trois choix), sans cœur ni XP perdus. Puis une page « Tes premiers pas en {langue} ! », la série du jour validée, et les priorités.
- Bilan : zéro bonne réponse n'affiche plus « Tu comprends quelques mots » ; le bilan dit « On commence par le début » et laisse les jauges vides. Un bloc sans aucune bonne réponse reste vide (« — »). Valable pour toutes les langues apprises, roumain compris : zéro bonne réponse donne A1 palier 1.
- Test d'écoute : le bouton et « Plus lentement » sont de nouveau centrés (une règle des exercices écrasait le conteneur du test).
- Textes en 8 langues d'interface ; « Je débute » reformulé en espagnol, polonais, roumain et russe pour ne plus ressembler à « jamais pratiqué ».

## 0.338.0 — 2027-01-02 — Première visite d'une langue : corrections

- Accueil : dans une langue autre que le roumain, la carte de conversation IA (voilée), la tuile « Ton niveau » (A1) et la tuile « Préparer mon examen » (« Bientôt disponible » quand la langue n'a pas de sujet) sont affichées. « Pour toi maintenant » devient « Pour aller plus loin ».
- Réviser : à la première visite, plus de « Tout est revu » : « Rien à revoir pour l'instant ».
- Parcours d'entrée : nouvelle dernière page « Comment veux-tu qu'on t'appelle ? » (pseudo, facultatif) avant l'animation de la série. Profil : « Ton pseudo », sans explication.

## 0.337.0 — 2027-01-02 — Mises à jour : la page « Je prépare tes mots… » presque jamais visible

- Seuls les mots de la langue apprise sont installés sur le téléphone (avant : les 14 langues à chaque mise à jour). Changer de langue apprise installe celle-ci une fois.
- Après une mise à jour, l'app compare l'empreinte de chaque pack (calculée au build) à celle déjà installée et ne recopie que ceux qui ont changé. La page « Je prépare tes mots… » ne s'affiche que s'il y a plus de 12 packs à recopier (première mise à jour vers cette version, changement de langue, importation d'une sauvegarde).
- Mesures en simulation (processeur ralenti 4 fois) : 1er lancement de l'ancienne version 11,5 s de page ; première mise à jour vers celle-ci ≈ 1 s (roumain) ; mise à jour suivante sans changement de contenu : aucune page ; un seul pack modifié : seul ce pack est réécrit. Passage au japonais (134 packs) ≈ 4,5 s.
- Cartes, progression et sauvegardes : inchangées. Les mots des autres langues déjà installés restent en place, ceux des langues jamais ouvertes ne sont plus copiés.

## 0.336.0 — 2027-01-02 — Coréen : langue, monde, traductions, ouvert de A1 à C2

- Le coréen (`ko`) est ajouté et ouvert de A1 à C2 : 5 004 mots, 57 leçons de grammaire, test de niveau, monde, objets, 12 fêtes et Jeu du jour.
- Traductions en anglais, espagnol, allemand, italien, russe et polonais de tout le contenu coréen.
- Aucune relecture par un locuteur natif : le coréen des exemples et les traductions n'ont pas été relus par un natif.

## 0.335.0 — 2027-01-02 — Chinois : langue, vocabulaire, grammaire et monde (langue masquée)

- Le chinois (`zh`, caractères simplifiés, pinyin à tons colorés) est ajouté sur la base du japonais fusionné, sans rien ouvrir : 4 030 mots A1-C2, 57 leçons de grammaire, test de niveau, page des tons, monde complet (8 étapes, 6 alliés, 16 boss, 47 scènes, 14 histoires avec pinyin, objets, 12 fêtes). Détail de la construction : entrées 0.330.0 à 0.334.0 ci-dessous.
- Le mécanisme d'annotation (furigana, pinyin) est commun au japonais et au chinois.
- Traductions en anglais, espagnol, allemand, italien, russe et polonais de tout le contenu chinois (≈ 10 800 textes par langue). Rétro-traduction à l'aveugle de 800 textes par langue : 28 vrais écarts corrigés (0,6 %). Aucune relecture par un locuteur natif.
- Jeu du jour (Marché : nombres en hanzi et pinyin, 块), phrases de Barza et de Vulpița, défis des alliés.
- Le chinois apparaît dans les langues à apprendre, ouvert de A1 à C2 (C1 et C2 ouverts à la demande de Léo).
- Démarrage ramené à 2 958 Ko : les packs japonais et chinois se chargent à la demande, les petites images des skins et du mini-jeu ne sont plus incluses dans le code.

## 0.334.0 — 2027-01-02 — Japonais : C1 et C2 ouverts, traductions vérifiées par rétro-traduction

- Le japonais est ouvert de A1 à C2 (C1 et C2 ouverts à la demande de Léo).
- Rétro-traduction à l'aveugle de 800 textes par langue (4 800 au total) : 11 vrais écarts corrigés (par exemple « premier étage » en anglais, un proverbe polonais, un idiome allemand).
- Aucune relecture par un locuteur natif.

## 0.333.0 — 2027-01-02 — Japonais : traduit en 6 langues, cours ouvert de A1 à B2

- Tout le contenu japonais (5 014 mots, 57 leçons, test de niveau, monde, fêtes) est traduit en anglais, espagnol, allemand, italien, russe et polonais (12 573 textes par langue).
- Relecture indépendante sur un échantillon de 1 200 textes par langue (non-natifs) : 247 corrections, puis corrections de cohérence sur tout le corpus (« to » des verbes anglais, classificateur polonais, déclinaison de Toyooka en russe, etc.).
- Le japonais devient une langue à apprendre : A1 à B2 en ligne, C1 et C2 écrits mais retenus jusqu'à l'accord de Léo.
- Aucune relecture par un locuteur natif : le japonais des exemples et les traductions n'ont pas été relus par un natif.

## 0.332.0 — 2027-01-02 — Japonais : Jeu du jour, phrases de Barza, furigana dans tout le monde (langue masquée)

- Jeu du jour en japonais : nombres de 0 à 100 en kanji avec lecture, 円 après le nombre, Marché seul (pas de Vendange, le japonais n'a pas de genre), phrases de Vulpița en kana.
- Phrases de Barza en japonais, noms des 16 boss et des 8 étapes dans les 8 langues d'interface.
- Furigana et romaji (réglables) dans les scènes, les histoires, les défis de boss, l'étape, le carnet, l'allié et le Marché.
- Les textes japonais ajoutés n'ont pas été relus par un locuteur natif. Le japonais reste masqué.

## 0.331.0 — 2027-01-01 — Monde japonais : objets et fêtes (langue masquée)

- Objets : 3 coffres (jour en boîte de paulownia, boss en laque, fête en furoshiki) et coffre ouvert, yuzu koshō (zeste de yuzu et piment vert, qui pimente comme le piment), 6 accessoires de Barza (feuille du Tanuki, bonnet poulpe, bob de terrain, clochette à ours, bol de matcha, théâtre de papier), 16 médailles de boss avec leur cadrage.
- 12 fêtes japonaises (Shōgatsu, Setsubun, Hinamatsuri, Hanami, Kodomo no hi, Tanabata, Obon, Tsukimi, jour de la cigogne de Toyooka, Shichi-go-san, Tōji, Ōmisoka), plus l'anniversaire et Ziua Barzei : 14 packs de mots et d'expressions (français seul, kanji avec lectures), un point de grammaire en kana par fête, cartes, skins, couleurs et 12 icônes. L'icône d'Obon est une lanterne (choix de Léo), à la place du cheval de concombre.
- Dates : fixes, et règle `table` de 2027 à 2032 pour Setsubun, Tsukimi et Tōji. Hanami (27 mars) et Obon (13 août) sont des repères, la date réelle dépend de la région.
- La fiche de fête et l'écran de fin montrent les furigana des vœux. Contenus japonais chargés à la demande.
- Doutes : aucun texte relu, ni par un relecteur indépendant, ni par un natif ; quatre vœux composés par nous sont marqués « doute » (Hinamatsuri, Kodomo no hi, Obon, cigogne) ; « バルザ » (Barza) est notre transcription ; le jour de la cigogne est notre fête, pas une journée officielle.
- Le japonais reste hors de la liste des langues à apprendre : rien ne devient visible.

## 0.330.0 — 2027-01-01 — Monde japonais : voyage, quête, scènes, histoires, dessins (langue masquée)

- Voyage en 8 étapes (Tokyo, Nikkō, Kyoto, Nara, Osaka, vallée d'Iya, Okinawa, Toyooka), 6 alliés, 8 boss de ville (Tanuki, Tengu, Kitsune, Kodama, Kappa, Nue, Kijimunā, Ryūjin) et 8 boss d'Apprendre (Nurikabe, Chōchin-obake, Kasa-obake, Bakeneko, Rokurokubi, Nopperabō, Yamabiko, Zashiki-warashi) reliés aux leçons de grammaire japonaise.
- 47 scènes et 14 histoires en japonais (kanji avec lectures) et traduction française, 96 dessins origami validés par Léo (boss, alliés, icônes de culture).
- Relecture indépendante par 3 relecteurs (agents non natifs) : grammaire, traductions, faits culturels (cigognes de Toyooka, pont d'Iya) corrigés. Aucune validation par un locuteur natif.
- Pas encore : furigana dans les scènes et histoires, objets, fêtes, Jeu du jour. Le japonais reste masqué.
## 0.334.0 — 2027-01-01 — Chinois : objets et fêtes (langue masquée)

- 3 coffres, huile de piment (辣椒油) à la place du piment, 6 accessoires de Barza, 16 médailles, 12 fêtes du calendrier chinois (dates 2027-2029 en table, Petit Nouvel An le 30 janvier) et l'anniversaire de Barza ; pinyin affiché dans les histoires et les scènes.
- Budget de démarrage : 3 006 Ko pour 3 000 Ko permis (voir la PR).

## 0.333.0 — 2027-01-01 — Chinois : scènes et histoires (langue masquée)

- 47 scènes d'alliés (A1 16, A2 14, B1 9, B2 8) et 14 histoires graduées sur la route du monde chinois, en français seul, avec pinyin stocké (`ruby`) ; l'affichage du pinyin dans les scènes et histoires reste à brancher.
- Lexique français : nettoyage de lignes d'avertissement collées par erreur.

## 0.332.0 — 2027-01-01 — Chinois : voyage, quête, boss et alliés (langue masquée)

- Monde chinois câblé (modèle grec) : voyage de 8 étapes (Pékin, Xī'ān, Chéngdū, Guìlín, Hángzhōu, Huángshān, Dūnhuáng, lac Póyáng), 6 alliés, quête avec 16 boss (8 de ville, 8 d'Apprendre rattachés aux thèmes de grammaire), 96 dessins en 4 humeurs.
- Textes en français et en anglais seulement ; pas encore de scènes, histoires, objets ni fêtes.

## 0.331.0 — 2027-01-01 — Chinois : grammaire et test de niveau A1-B2 (langue masquée)

- 57 leçons de grammaire chinoise (A1 15, A2 15, B1 15, B2 12 ; 467 exercices) en 4 thèmes, relues par un relecteur indépendant non natif (68 corrections), caractères simplifiés avec espaces entre les mots.
- Test de niveau chinois (48 questions, écoute comprise), textes des thèmes en 8 langues.
- Contrôle de fréquence du chinois (`check:frequence`) ; rétro-traduction à l'aveugle du vocabulaire : 2 écarts corrigés sur 4 030 entrées.

## 0.330.0 — 2027-01-01 — Chinois : moteur d'écritures, pinyin et tons (rien de visible)

- Le chinois (`zh`) est ajouté comme langue à apprendre, masquée : code de langue, drapeau, voix zh-CN, schéma des packs. Choix de Léo : caractères simplifiés, pinyin à accents avec une couleur par ton (masquable).
- Moteur (`src/engine/ecritures-zh.ts`) : pinyin annoté `你[nǐ]好[hǎo]` dans le champ `ruby`, tons, chiffres de ton (ni3 hao3) ↔ accents, correction d'une réponse tapée en caractères, en pinyin à accents ou à chiffres (« presque » si les tons manquent).
- Page Écritures du chinois (Apprendre) : les quatre tons, sons de départ et d'arrivée du pinyin (toucher = écouter), entraînement « quel pinyin ? ». Cartes du quiz et de la session en caractères colorés selon le ton, pinyin dessous.
- Vocabulaire chinois A1-C2 : 4 030 entrées en 120 packs (liste HSK 3.0 pour les niveaux et le pinyin ; A1 637, A2 671, B1 687, B2 677, C1 691, C2 667), traduction française, une phrase d'exemple annotée en pinyin par entrée. Relecture par 12 relecteurs indépendants (non natifs), vérification des caractères à plusieurs lectures. Aucune validation par un locuteur natif.
- Natures de mot « classificateur » et « particule » ajoutées (schéma, 7 langues d'interface).
- Contrôle du contenu : pinyin obligatoire sur chaque caractère, syllabes valides, ponctuation chinoise.

## 0.329.0 — 2027-01-01 — Japonais : grammaire et test de niveau A1-B2 (langue masquée)

- 57 leçons de grammaire japonaise (A1 15, A2 15, B1 15, B2 12) et 470 exercices, en français seul, japonais en kana avec espaces entre les mots : particules, ます, adjectifs, forme en て, ない, た, conditionnels, passif, causatif, keigo, style écrit. Quatre thèmes : bases, formes du verbe, relier et nuancer, politesse et écrit.
- Test de niveau japonais de 48 questions (vocabulaire, grammaire, expressions, écoute), de A1 à B2.
- Moteur : un 。 ou un ？ avant l'indice entre parenthèses ne le fait plus lire à voix haute ; le 。 final n'apparaît plus sur les tuiles « remets dans l'ordre ».
- Relecture indépendante des leçons par 4 relecteurs (agents non natifs) : réponses valables ajoutées, distracteurs ambigus remplacés, explications corrigées (environ 75 corrections). Aucune validation par un locuteur natif.
- Le japonais reste masqué : il n'est pas encore dans les langues proposées.

## 0.328.1 — 2026-12-31 — Japonais : moteur d'écritures (rien de visible)

- Le japonais (`ja`) est ajouté comme langue à apprendre, masquée : code de langue, drapeau, voix ja-JP, schéma des packs.
- Moteur d'écritures (`src/engine/ecritures-ja.ts`) : tableaux hiragana/katakana, conversion romaji ↔ kana (Hepburn et Kunrei, petit っ, ん, voyelles longues), furigana écrits `食[た]べる` dans un champ `ruby` du mot et des exemples, correction d'une réponse tapée en kana, romaji ou kanji (« presque » si seule la longueur d'une voyelle ou le syllabaire diffère).
- Contrôle du contenu japonais : tout kanji doit avoir sa lecture, `ruby` doit redonner le texte, pas de lettre latine ni de ponctuation latine.
- Page « Écritures » (Apprendre, visible seulement quand le japonais est la langue apprise, donc pas encore pour les utilisateurs) : tableaux hiragana et katakana (signes de base, voisés, contractés), toucher un signe le lit, romaji masquable, entraînement de 10 questions « quel romaji ? ». Textes dans les 7 langues d'interface.
- Furigana (lecture au-dessus des kanji) et romaji sous le texte sur les cartes de révision et dans le quiz, réglables depuis la page Écritures ; une réponse tapée en kana, romaji ou kanji est acceptée.
- Vocabulaire japonais A1 : 695 entrées en 20 thèmes (salutations, famille, nombres, jours et mois, nourriture, ville, transports, verbes, adjectifs…), chacune avec ses lectures furigana, une phrase d'exemple et sa traduction. Relu par 5 relecteurs indépendants non natifs, sans source externe : aucune lecture de kanji fausse repérée, environ 60 corrections de sens et d'exemples intégrées, doublons retirés. Le contrôle de qualité sait chercher un mot japonais dans une phrase sans espaces.
- Vocabulaire japonais A2 : 817 entrées en 22 thèmes (voyage, santé, travail, sentiments, fêtes et culture, verbes, adverbes…), relu par 4 relecteurs indépendants non natifs : une lecture et plusieurs découpages de furigana corrigés, 21 classes grammaticales et une soixantaine de sens et d'exemples corrigés.
- Vocabulaire japonais B1 : 807 entrées en 20 thèmes (actualités, politique, environnement, technologie, santé, travail, verbes composés, adverbes et onomatopées, expressions figées, géographie du Japon…), relu par 4 relecteurs indépendants non natifs : environ 150 corrections (lectures, exemples, traductions) et 40 doublons supprimés.
- Vocabulaire japonais B2 : 898 entrées en 22 thèmes (droit, sciences, médecine, économie, médias, histoire, psychologie, keigo, idiomes, catastrophes…), relu par 4 relecteurs indépendants non natifs (environ 60 corrections). Les lectures ont aussi été comparées à l'analyseur janome pour A1-B2 : 406 écarts sur 5 913 textes, tous des choix de l'analyseur (にほん/にっぽん, nombres, 何) et aucune lecture fausse trouvée.
- Vocabulaire japonais C1 : 899 entrées en 22 thèmes (politique, droit, économie, sciences, philosophie, littérature, verbes et adjectifs N1, proverbes, keigo…), relu par 4 relecteurs indépendants non natifs (environ 70 corrections, un doublon supprimé).
- Vocabulaire japonais C2 : 898 entrées en 24 thèmes (droit, finance, médecine, philosophie, littérature, histoire, arts, yojijukugo, proverbes, saisons, keigo épistolaire…), relu par 4 relecteurs indépendants non natifs (environ 60 corrections, 2 doublons ou mots rares supprimés). Le japonais compte maintenant 5 014 entrées de A1 à C2, toujours cachées.
- Vérifications ajoutées après coup : lectures de 1 700 mots C1, C2 et B2 comparées à Wiktionnaire anglais (aucune lecture fausse, les écarts viennent de l'outil de lecture) ; rétro-traduction à l'aveugle des 5 014 entrées (6 écarts, des synonymes) ; LanguageTool japonais ajouté au contrôle de grammaire (23 alertes sur 5 014 phrases, aucune faute réelle).
- Contrôle de fréquence des mots ajouté pour le japonais (analyseur janome + table de wordfreq) : 9 avertissements sur 4 000 mots A1-B2, seulement des mots de thème précis ou des artefacts (十一月, 十二月), aucun niveau à changer.
- Pas encore : la grammaire, le monde japonais, la vérification des lectures sur un dictionnaire.

## 0.328.0 — 2027-01-01 — Swahili : C1 et C2 ouverts

- Le swahili est ouvert de A1 à C2 (accord de Léo) : 1 417 mots C1/C2 de vocabulaire s'ajoutent aux cartes.
- C1/C2 : vocabulaire seul, relu par des relecteurs indépendants non natifs et rétro-traduit à l'aveugle ; peu de mots sûrs, proverbes et idiomes non vérifiés un par un.
- Pas fait : relecture par un locuteur natif, contrôle de grammaire et de fréquence (pas d'outil pour le swahili).

## 0.327.0 — 2026-12-31 — Swahili : cours ouvert de A1 à B2 (C1 et C2 retenus), traduit en 6 langues

- Le swahili rejoint les langues à apprendre (Kiswahili), de A1 à B2. C1 et C2 (1 417 mots) restent masqués en attendant l'accord de Léo.
- Tout le cours swahili (vocabulaire, 53 leçons, test de niveau, voyage, quête, scènes, histoires, fêtes, objets) est traduit en anglais, espagnol, allemand, italien, russe et polonais (10 764 à 10 893 textes par langue), avec relecture indépendante non native : 12 relecteurs, 6 600 textes relus avec rétro-traduction à l'aveugle, environ 1,3 % corrigés (formes genrées, faux sens, calques, tutoiement).
- Noms des 16 boss et des 8 étapes traduits dans les 8 langues d'interface.
- Le Jeu du jour (Marché, Vulpița) était déjà en swahili depuis la 0.326.0.
- Pas fait : relecture par un locuteur natif, contrôle de grammaire automatique (pas d'outil pour le swahili), contrôle de fréquence (pas de liste), idiomes un par un.

## 0.326.0 — 2026-12-31 — Jeu du jour en swahili (langue masquée)

- Marché : les nombres de 0 à 100 en toutes lettres (sifuri, moja… kumi, kumi na moja… ishirini, thelathini… mia moja), prix en « shilingi » placée avant le nombre (« shilingi ishirini na tano »), 8 clients (Mama, Baba, Bibi, Babu, Msichana, Mvulana, Jirani, Dereva), réplique « Ni … ». Pièges à l'oreille : nne/nane (4/8), sita/saba (6/7), thelathini/themanini (30/80), sitini/sabini (60/70), sabini/tisini (70/90). Les formes de 1 à 9 sont celles qui vont avec « shilingi » (classes 9/10, invariables) ; « mbili », « tatu »… changeraient devant un nom d'une autre classe, ce que le Marché n'a pas à montrer.
- Vendange : pas de Vendange en swahili (les noms ont des classes, pas de genre), comme en anglais ; le Jeu du jour joue le Marché.
- Vulpița parle swahili (accueil au stand, fin de jeu, invitation, bravos et encouragements).
- Doutes à lever avec un locuteur natif : « mia moja » pour 100 (« mia » seul se dit aussi), « anatoa » pour « tend le billet », « Basi kwa leo ! » et « Haya, unaweza ! ». Relu par un relecteur indépendant non natif (aucune correction nécessaire), sans validation native.
- Le swahili reste hors de la liste des langues à apprendre : rien ne devient visible.

## 0.325.0 — 2026-12-31 — Monde swahili : objets et fêtes (langue masquée)

- Objets : 3 coffres (jour en palmier tressé, boss en bois de Zanzibar, fête en kanga) et coffre ouvert, l'achari ya embe (condiment de mangue et de piment, qui pimente comme le piment), 6 accessoires de Barza (kilemba, kofialapwani, kofia, dau, ardoise, jumellesamina : `jumelles` est déjà pris par le monde ukrainien), 16 médailles de boss avec leur cadrage (8 boss de ville, 8 d'Apprendre).
- 12 fêtes swahilies (Mwaka Mpya, Siku ya Wanyamapori, Idd el-Fitr, Pasaka, Mei Mosi, Siku ya Mama, Idd el-Hajj, Siku ya Kiswahili, Mwaka Kogwa, Nane Nane, Siku ya Ndege Wanaohama, Krismasi), plus l'anniversaire et Ziua Barzei : 14 packs de mots et d'expressions, noms courts, un point de grammaire par fête, cartes, skins, couleurs et 12 icônes (ni drapeau, ni symbole d'État, ni croix, ni animal sacrifié).
- Calendrier : nouvelle règle de date `table` (moteur, validateur, test) pour les deux fêtes lunaires, Idd el-Fitr et Idd el-Hajj : une date par année de 2027 à 2032, hors table pas de fête cette année-là et pas d'erreur. Dates calculées (calendrier Umm al-Qura), à un jour près (l'observation de la lune peut les décaler) ; 2027 à 2029 recoupées avec la table de R. H. van Gent, 2030 à 2032 non recoupées. Mwaka Kogwa : date fixe du 23 juillet, approximation.
- Les contenus propres au swahili (textes de fêtes, skins) se chargent à la demande, sans import statique ; garde-fous de performance respectés.
- Doutes à lever avec un locuteur natif : tous les textes sont sans relecture native ; ils ont été relus par un relecteur indépendant non natif (une correction) ; salutations « Heri ya… » composées par analogie pour Mwaka Kogwa, Siku ya Wanyamapori, Siku ya Mama, Mei Mosi, Nane Nane, Siku ya Kiswahili et Siku ya Ndege Wanaohama (marquées « doute » sur les cartes), « Idd Mubarak ! » et « Krismasi njema ! » étant courants ; `korongo` au sens de cigogne ou grue (le même mot désigne un ravin) ; `kofialapwani` est un identifiant technique, pas un mot swahili ; nom « achari ya embe » à confirmer ; Siku ya Kiswahili est férié au titre de Saba Saba (affiché « férié » seulement) ; le 9 décembre, Ziua Barzei tombe sur une fête d'État que l'application ne montre pas ; kofia et kilemba sont des coiffes d'homme à l'origine, à confirmer pour Barza ; croissant et lanterne de l'Idd el-Fitr et pilau de l'Idd el-Hajj à faire valider par une personne musulmane de la côte.
- Le swahili reste hors de la liste des langues à apprendre : rien ne devient visible.

## 0.324.0 — 2026-12-31 — Grec : C1 et C2 ouverts, vérifications complétées

- Le grec est ouvert de A1 à C2 (accord de Léo).
- Vérifications ajoutées : rétro-traduction aveugle de 1 440 traductions (6 langues, 1 erreur déjà corrigée), 1 025 des 1 351 mots C1/C2 confirmés sur le Wiktionnaire anglais, les 326 autres relus par un relecteur indépendant (2 corrections : « εκτόνωσε », exemple de « μυζήθρα »).
- Pas fait : relecture par un locuteur natif, vérification web des idiomes un par un.

## 0.323.0 — 2026-12-31 — Grec : cours ouvert de A1 à B2 (C1 et C2 retenus)

- Le grec rejoint les langues à apprendre (Ελληνικά), de A1 à B2. C1 et C2 restent masqués en attendant l'accord de Léo.
- Jeu du jour en grec : le Marché compte en euros (formes neutres : ένα, δύο, τρία, τέσσερα), la Vendange lit le genre sur l'article (ο, η, το) et ne montre que le nom, phrases de Vulpița en grec.
- Noms des 16 boss et des 8 étapes traduits dans les 8 langues d'interface.
- Relecture indépendante non native ; pas de validation humaine grecque, pas de rétro-traduction aveugle des traductions.

## 0.322.0 — 2026-12-31 — Grec : traductions du cours en six langues (langue masquée)

- Les 11 664 textes français du cours de grec (mots, exemples, 55 leçons, test de niveau, voyage, quête, scènes, histoires) sont traduits en anglais, espagnol, allemand, italien, russe et polonais, par six traducteurs puis un relecteur indépendant (non natif) par langue : 750 textes relus chacun, 157 corrections. Contrôles automatiques : marques, guillemets, dictionnaires.
- Relecture sur échantillon seulement : l'erreur la plus fréquente trouvée est une formulation genrée pour l'utilisateur ou un calque du français ; il peut en rester dans le reste. Pas de relecture par un locuteur natif.
- Le grec reste masqué.

## 0.321.0 — 2026-12-31 — Monde grec : objets et 12 fêtes (langue masquée)

- Objets : trois coffres (bois peint à l'olivier, noyer sculpté, étoffe tissée), le pot de tyrokafteri qui remplace le piment, six accessoires (couronne d'olivier, casque d'escalade, casquette de pêcheur, lyra, besace tissée, bâton de berger) et 16 médailles de boss. Tous validés par Léo.
- 12 fêtes grecques (Nouvel An, Journée de la langue grecque, Tsiknopempti, 1er mars, Kathara Deftera, Pâques orthodoxe, 1er mai, Klidonas, 15 août, Saint-Dimitri, Journée de l'olivier, Noël) avec icônes, mini-leçons, cartes de vœux et skins des fêtes partagées ; 14 packs de vocabulaire en 7 langues de glose.
- Textes écrits puis contrôlés (check:content, tests). Relecture indépendante non native ; plusieurs coutumes (Klidonas, vassilopita, 9 février, 26 novembre) vérifiées seulement par titres de recherche. Validation humaine grecque souhaitable.
- Le grec reste masqué.

## 0.320.0 — 2026-12-31 — Grec : 55 leçons de grammaire et test de niveau (langue masquée)

- 55 leçons de grammaire grecque de A1 à B2 (16 + 14 + 13 + 12), chacune avec au moins 7 exercices, rangées par thème et dans un ordre d'apprentissage.
- Test de niveau grec de 48 questions (vocabulaire, grammaire, expressions, écoute), de A1 à B2.
- Les 8 boss d'Apprendre grecs sont reliés à leurs leçons.
- Relecture indépendante (non native) : une trentaine de corrections de règles, de réponses acceptées et d'explications. Validation par un locuteur natif souhaitable.
- Le grec reste masqué.

## 0.319.1 — 2026-12-31 — Monde grec : voyage, quête, scènes, histoires, dessins (langue masquée)

- Voyage en 8 étapes (Athènes, Météores, Zagori, Pélion, Corfou, Crète, Cyclades, Mani), 6 alliés, 8 boss de folklore et 8 boss d'Apprendre, 47 scènes du Jeu du jour et 14 histoires, en grec avec traduction française.
- 96 dessins origami validés par Léo.
- Textes relus par un relecteur indépendant (non natif) : 9 corrections. Faits de folklore non vérifiés sur source savante, validation humaine grecque souhaitable.
- Le grec reste masqué.

## 0.318.1 — 2026-12-31 — Démarrage allégé, mots allégés, copie par lots

- Code chargé au lancement : 3,5 Mo → 2,8 Mo. Le voyage, la quête et les boss ne sont plus chargés que pour la langue apprise (≈ 600 Ko évités) ; le dessin d'un accessoire de Barza n'est chargé que s'il est porté (≈ 640 Ko évités, un fichier par accessoire).
- Budgets de poids resserrés (démarrage 3 000 Ko, une pièce 400 Ko).
- Mots installés allégés pour toutes les langues : on ne garde que le français, l'anglais, la langue d'interface et la langue du pack (les fichiers de contenu ne changent pas). Accueil en ukrainien : blocage simulé 127 ms → 38-54 ms.
- Les mots sont recopiés par lots de 40 fichiers (mémoire basse) derrière une page « Je prépare tes mots… » affichée à chaque mise à jour et à chaque changement de langue d'interface, au lieu d'un écran blanc ; cartes et progression intactes. Première mise à jour vers cette version : ≈ 17 s simulées (processeur ralenti 4 fois), car tous les mots sont réécrits allégés une fois.

## 0.319.0 — 2026-12-31 — Grammaire et test de niveau de swahili A1-B2, cours masqué

- 53 leçons de grammaire swahilie (A1 à B2) en 5 thèmes (bases, classes et accords, temps et négation, demander et supposer, relier et dériver) et 430 exercices (phrases à trous avec ou sans choix, questions à choix, mots à remettre en ordre). Elles couvrent les classes nominales, l'accord des adjectifs, les possessifs et démonstratifs, les préfixes de sujet et d'objet, les temps, la négation, l'impératif, le subjonctif, les verbes dérivés, les relatifs, les locatifs, les conditionnels (-ki-, -nge-, -ngali-), la comparaison, les nombres, l'heure, les salutations, les questions et les connecteurs. Français seul.
- Test de niveau de 48 questions (vocabulaire, grammaire, expressions, écoute), de A1 à B2 comme pour l'ukrainien.
- Les 8 boss d'Apprendre de la quête swahilie sont reliés à leurs leçons (classes nominales, préfixes sujet et objet, locatifs, temps, négation, adjectifs et possessifs, applicatif et passif, relatifs), chacun avec plus de 10 exercices.
- Le swahili reste hors de la liste des langues à apprendre : rien ne devient visible.
- Textes relus par trois relecteurs indépendants (non natifs, vérifications sur le Wiktionnaire anglais) : une trentaine de corrections (règles, exemples, distracteurs, réponses ambiguës). Aucune relecture native, elle reste souhaitable avant l'ouverture. Le contrôle de grammaire automatique (LanguageTool) n'existe pas pour le swahili.

## 0.318.1 — 2026-12-31 — Démarrage allégé, mots allégés, copie par lots

- Code chargé au lancement : 3,5 Mo → 2,8 Mo. Le voyage, la quête et les boss ne sont plus chargés que pour la langue apprise (≈ 600 Ko évités) ; le dessin d'un accessoire de Barza n'est chargé que s'il est porté (≈ 640 Ko évités, un fichier par accessoire).
- Budgets de poids resserrés (démarrage 3 000 Ko, une pièce 400 Ko).
- Mots installés allégés pour toutes les langues : on ne garde que le français, l'anglais, la langue d'interface et la langue du pack (les fichiers de contenu ne changent pas). Accueil en ukrainien : blocage simulé 127 ms → 38-54 ms.
- Les mots sont recopiés par lots de 40 fichiers (mémoire basse) derrière une page « Je prépare tes mots… » affichée à chaque mise à jour et à chaque changement de langue d'interface, au lieu d'un écran blanc ; cartes et progression intactes. Première mise à jour vers cette version : ≈ 17 s simulées (processeur ralenti 4 fois), car tous les mots sont réécrits allégés une fois.

## 0.318.0 — 2026-12-30 — Monde swahili, cours masqué

- Le monde swahili est intégré, sans rien rendre visible : le voyage en 8 étapes (Dar es Salaam, Bagamoyo, Tanga, Zanzibar, Dodoma, Mwanza, Moshi, Serengeti), 6 alliés (Mama Neema, Juma, Baba Saidi, Bi Zawadi, Mzee Ally, Amina), la quête avec 8 boss de ville et 8 boss d'Apprendre, 47 scènes de la session du jour et 14 histoires, de A1 à B2. Textes en swahili avec traduction française seulement.
- 88 dessins origami (boss et alliés) repris tels quels des planches validées par Léo, plus 8 icônes de culture tirées des boss de ville.
- Textes relus par leur auteur puis par deux relecteurs indépendants (non natifs, quelques vérifications sur le Wiktionnaire anglais) : 6 corrections, quelques doutes notés. Aucune relecture par un locuteur natif : elle reste souhaitable avant l'ouverture du cours.
- Le swahili n'est toujours pas dans la liste des langues à apprendre.
- Pas encore de leçons de grammaire swahilies : les boss d'Apprendre ne sont pas encore reliés à des leçons.

## 0.317.2 — 2026-12-30 — Audit de performance et garde-fous

- Lancement : la conversion des 1 125 contenus installés ne se refait plus à chaque ouverture (elle recopiait 28 Mo) ; dans mon test, le travail de démarrage passe de 5,5 s à 3,9 s simulées, et l'accueil affiche ses tuiles en 0,5 s au lieu de 2 s.
- Code chargé au lancement : 6,4 Mo → 3,5 Mo. Les tests de niveau, les scènes du jour, les fêtes et les marches ne chargent plus que la langue apprise ou la marche demandée.
- Accueil et Objectifs : le calcul de maîtrise des thèmes ne relit plus tous les mots et toutes les cartes pour chaque thème.
- Lire & parler : plus de chargement des contenus de toutes les langues (107 requêtes → 24).
- Les écrans lisent la table des contenus via un cache (comptage au lieu de 1 125 clés) : jusqu'à 150 lectures sur un écran → 6.
- Garde-fous : test de code (aucun nouveau contenu de langue importé en dur, aucune lecture directe de la table des contenus), budget de poids du code de démarrage (`npm run check:bundle`), mesure de 25 écrans par langue (`npm run audit:perf`) et workflow « Performance » sur chaque PR.

## 0.317.1 — 2026-12-30 — Lire & parler sans attente

- La page Lire chargeait à chaque ouverture les 1 125 contenus de toutes les langues et 1 Mo d'histoires de toutes les langues : elle ne charge plus que ceux de la langue apprise (dans mon test, 0,8 s de blocage devient 0,08 s).
- Au lancement, le calcul de l'XP était refait une dizaine de fois en parallèle (accueil, route, succès, boutique…) : il est maintenant fait une seule fois et partagé, ce qui allège l'accueil et le profil.

## 0.317.0 — 2026-12-30 — Ukrainien : C1 et C2 ouverts

- L'ukrainien est maintenant disponible de A1 à C2 (les niveaux C1 et C2 étaient retenus).
- Contrôle automatique de grammaire (LanguageTool) sur 6 312 phrases d'ukrainien : aucune faute confirmée.
- Rétro-traduction à l'aveugle de 2 160 traductions (en, es, de, it, ru, pl) : un seul écart de sens, corrigé.
- Exemples russes à la première ou deuxième personne rendus neutres (« нашёл(а) », « рад(а) »).

## 0.316.4 — 2026-12-30 — Lancement allégé

- À chaque ouverture, l'app rechargeait les 1 125 fichiers de contenu (plus de 1 150 requêtes) pour vérifier leur installation. Elle ne le fait plus que la première fois après une mise à jour, un changement de langue apprise ou une importation de sauvegarde.
- L'accueil ne lit plus que les contenus de la langue apprise (≈ 2,5 Mo) au lieu des 11 langues (28 Mo) : l'XP, la tuile Ta route et les écrans arrivent plus vite, et la mémoire utilisée est divisée par deux dans mon test (269 → 123 Mo).
- Le diagnostic de fluidité (Réglages) affiche aussi les 6 derniers lancements : premier affichage, app montée, packs prêts.

## 0.316.3 — 2026-12-30 — Diagnostic : écran par écran

- Le rapport du diagnostic de fluidité indique l'écran de chaque blocage, la part script / rendu, les écrans les plus lourds et les touches les plus lentes avec l'élément touché.

## 0.316.2 — 2026-12-30 — Diagnostic : rapport conservé

- Le rapport du diagnostic de fluidité reste affiché dans Réglages, même si on a quitté l'écran pendant la mesure.

## 0.316.1 — 2026-12-30 — Diagnostic de fluidité

- Réglages : « Diagnostic de fluidité ». Pendant 45 secondes, l'app note ce qui bloque l'écran (images/s, blocages et fonctions en cause) et la taille des données, puis propose un rapport à copier. Rien n'est envoyé.

## 0.316.0 — 2026-12-30 — Cours d'ukrainien ouvert de A1 à B2

- L'ukrainien rejoint les langues à apprendre : vocabulaire, 55 leçons, test de niveau, voyage, quête, scènes, histoires, fêtes, objets, traduits en 6 langues. Les niveaux C1 et C2 restent masqués.
- Jeu du jour en ukrainien : le Marché compte en ukrainien (hryvnias accordées), la Vendange et Vulpița parlent ukrainien.
- Noms des boss et des étapes ukrainiens traduits dans les 8 langues d'interface.
- Genre corrigé pour 11 noms (par exemple « розлучення », « прізвище »).

## 0.315.0 — 2026-12-30 — Ukrainien : cours traduit en 6 langues (langue masquée)

- Le cours d'ukrainien (vocabulaire A1 à C2, leçons, test de niveau, voyage, quête, scènes, histoires, fêtes) est traduit en anglais, espagnol, allemand, italien, russe et polonais : 13 013 textes par langue.
- Chaque traduction a été relue par un relecteur indépendant (non natif) : environ 1 700 corrections de sens, de grammaire et de forme.
- Dictionnaires de contrôle complétés (noms propres, mots ukrainiens translittérés). La langue reste masquée.

## 0.314.1 — 2026-12-30 — Démarrage allégé

- À chaque lancement, l'app réécrivait les 1 125 packs de contenu (≈ 28 Mo) dans la base du téléphone, ce qui bloquait la base et relançait tous les écrans : elle ne touche plus qu'aux packs qui ont vraiment besoin d'une conversion.
- La table des cartes était relue 9 à 13 fois à l'ouverture ; elle l'est une seule fois, partagée entre les écrans.
- Les packs installés sont lus une seule fois au démarrage.
- Mesure (téléphone simulé, processeur 4× plus lent, 30 000 lignes d'historique) : ouverture 6,7 s → 2,9 s, premier passage sur Révisions 1,1 s de blocage → 0, aucune écriture aux lancements suivants.

## 0.314.0 — 2026-12-30 — Monde ukrainien : grammaire, test de niveau, objets et fêtes (langue masquée)

- Grammaire d'ukrainien A1 à B2 : 55 leçons avec exercices, rattachées aux 8 boss d'Apprendre, et un test de niveau (banque de 48 questions, 10 posées au premier lancement).
- Objets : coffres du jour, de boss et de fête, bocal d'ail, piments et aneth, 6 accessoires de Barza (vinok, bryl, kapelyukh, jumelles, gerdan, knyha) et 16 effigies de trophées. Le Zmiy perd ses trois pointes dorées.
- 12 fêtes ukrainiennes (Saint Nicolas, Sviatyi vechir, Rizdvo, Shchedryi vechir, Masnytsia, Velykden, vychyvanka, Kupala, Medovyi Spas, Pokrova, journée de l'écriture, Andriïvski vechornytsi), leurs 14 packs de mots, textes, skins et icônes. Dates : Pâques orthodoxe, Noël le 25 décembre ; autres fêtes à l'ancienne date, à vérifier avec un natif.
- Relecture indépendante (non native) de tout le contenu, revue de code sans point bloquant. L'ukrainien reste masqué.

## 0.313.1 — 2026-12-30 — L'app ne rame plus

- Cause : chaque écran relisait en entier les packs de contenu (≈ 28 Mo dans la base du téléphone) puis les copiait, et recommençait à chaque réponse. Les packs sont maintenant gardés en mémoire et relus seulement quand un pack change.
- Mesure (téléphone simulé, processeur 4× plus lent) : premier passage sur Révisions, 1,8 s de blocage → 0 ; Profil 1,9 s → 0.

## 0.313.0 — 2026-12-30 — Swahili : socle et vocabulaire A1 à C2 (langue masquée)

- Le swahili (code `sw`) est ajouté comme langue à apprendre seulement, comme le grec et l'ukrainien : 4 055 entrées (A1 703, A2 657, B1 608, B2 670, C1 714, C2 703), glosées en français. Il reste masqué : il n'apparaît pas dans le choix de langue.
- Noms avec classe et pluriel, verbes avec radical et formes (présent, passé, futur, négatif), adjectifs avec leur pluriel humain ; expressions, proverbes (methali) et idiomes (nahau).
- Contrôles : orthographe swahili sans accent ni lettre étrangère, radical cherché dans le verbe conjugué, drapeau de la Tanzanie, voix `sw-TZ`, phrases de Barza, monnaie (shilingi), nom de la langue dans les 8 interfaces.
- Relecture indépendante (12 relecteurs, non natifs), rétro-traduction à l'aveugle des 4 055 mots et phrases, vérifications ponctuelles sur le Wiktionnaire anglais.


## 0.311.0 — 2026-12-30 — Les objets de la boutique dans ta langue

- Boutique, vestiaire, profil et succès : hors du cours de roumain, les noms moldaves sont traduits dans la langue de l'interface (« Iarnă » devient « Hiver », « Călător » devient « Voyageur »). Le cours de roumain garde les siens, et un titre déjà acheté ou porté reste acquis.
- Vestiaire : « Damier », « Bois », « Broderie » et « Ivoire » ne restent plus en français dans les autres langues.
- Boutique : un nom long ne déborde plus de sa tuile.

## 0.310.0 — 2026-12-30 — Gerilă, le boss du plus-que-parfait

- Gerilă (Ungheni) n'est plus « bientôt » : 20 formes du plus-que-parfait à taper, sur les 22 verbes fréquents qui ont ce temps, 3 erreurs au plus, coffre à la 1re victoire. Le temps lui-même était déjà dans Conjugaisons.

## 0.309.0 — 2026-12-29 — Le Jeu du jour parle la langue apprise

- Marché : les prix, la monnaie, les clients et les phrases de Vulpița sont dans la langue apprise (« twenty-one crowns », « двадцать один рубль ») ; ils restaient en roumain dans tous les cours. Le tableau des nombres suit aussi.
- Vendange : la consigne et ses exemples sont dans la langue apprise. En anglais, où les noms n'ont pas de genre, c'est toujours le Marché ; en allemand, les noms tombent sans leur article ; en espagnol et en italien, plus de jour « neutre » vide.
- Les pluriels et les noms à deux genres (« gafas », « turista ») ne tombent plus dans la vigne.

## 0.308.0 — 2026-12-29 — Plus de textes dans la mauvaise langue

- Filtres du quiz et de Mes cartes, fiches : les thèmes ont un vrai nom, traduit (« Santé et mode de vie » au lieu de « Bienetre »).
- Boss, étapes et alliés des mondes russe et polonais : noms et répliques dans la langue de l'interface.
- Restes de roumain retirés des autres cours : journal, phrases de Barza, boutique, trophées, pages de série.
- Grammaire des fêtes (allemand, italien, russe) et étiquettes de conjugaison traduites dans chaque langue, avec relecture indépendante ; trois questions de fête qui acceptaient deux réponses sont corrigées.
- Noms longs : la liste de choix ne déborde plus, et le bouton de défi d'un super boss reste visible.

## 0.307.0 — 2026-12-29 — Monde ukrainien, cours masqué

- Le monde ukrainien est intégré, sans rien rendre visible : le voyage en 8 étapes (Kyiv, Polissia, Podolie, Houtsoulie, Verkhovyna, Dnipro, Odessa, Vyrii), 6 alliés, la quête avec 8 boss de ville et 8 boss d'Apprendre, 47 scènes de la session du jour et 14 histoires, de A1 à B2. Textes en ukrainien avec traduction française seulement (les autres langues viendront après).
- 96 dessins origami (boss, alliés, icônes de culture), validés par Léo sur planche.
- Textes relus par des relecteurs indépendants (non natifs) et corrigés ; une relecture humaine ukrainienne reste souhaitable.
- L'ukrainien n'est toujours pas dans la liste des langues à apprendre.
- Pas encore de leçons de grammaire ukrainiennes : les boss d'Apprendre ne sont pas encore reliés à des leçons.

## 0.306.0 — 2026-12-29 — Cours de russe : traductions complétées

- 887 mots et expressions russes (A2 et B2) et leurs exemples n'étaient traduits qu'en français et en polonais : ils le sont aussi en anglais, espagnol, allemand et italien, avec relecture indépendante de chaque langue.
- Une vingtaine de corrections dans les phrases russes et leurs traductions françaises.

## 0.305.0 — 2026-12-29 — Le polonais s'ouvre (A1 à B2)

- Le polonais se choisit dans la liste des langues à apprendre : 3 298 mots et expressions, 55 leçons, test de niveau, scènes, histoires, voyage et fêtes, de A1 à B2.
- Les mots de C1 et C2 sont écrits mais tenus à part : aucune carte, aucun affichage, tant que Léo n'a pas donné son accord.
- Les leçons de polonais suivent un ordre d'apprentissage : l'alphabet d'abord, puis « être », les genres, les cas…
- Réglages : le message « en anglais, seuls Réviser, Quiz et Grammaire sont disponibles », devenu faux, est retiré.
- Cours de polonais traduit en espagnol, allemand, italien et russe (12 018 textes par langue, mots de C1 et C2 compris), avec relecture indépendante de chaque langue et contrôle par retour à l'aveugle.
- Toutes les langues : la fiche d'un mot et le mot touché dans une histoire s'affichent dans la langue de l'interface (ils restaient en français). Un thème sans traduction n'est plus écrit à côté du mot, et le sens d'une carte débloquée cite la bonne langue (« RO » s'affichait partout).
- Leçons : la mention « Voix roumaine standard », affichée dans tous les cours, devient « Voix standard ».
- Une soixantaine de corrections dans les phrases polonaises et leurs traductions françaises et anglaises.
- Contrôle automatique des langues étendu au cours de polonais.

## 0.304.0 — 2026-12-29 — Ukrainien : socle et vocabulaire A1-C2 (langue encore cachée)

- L'ukrainien (`uk`) devient un code de langue à apprendre seulement : monnaie (hryvnia), guillemets « », lettres propres (ї є і ґ), voix uk-UA, drapeau, phrases de Barza, nom dans les 8 catalogues. Pas de langue d'interface ukrainienne.
- Contrôle du contenu : schéma des packs, dictionnaire ukrainien (Hunspell), règles « pas de lettre russe (ы э ъ ё) ni latine » et homoglyphes, lexique `uk.txt`. Le contrôle « l'exemple contient le mot » reconnaît désormais le radical des verbes réfléchis en -ся.
- Vocabulaire ukrainien A1 à C2 : 92 packs, 4 971 entrées uniques (A1 1 176, A2 719, B1 758, B2 783, C1 769, C2 766), relecture indépendante par niveau (non native, calques du russe chassés), rétro-traduction à l'aveugle comparée, formes (pluriel, génitif, aspect) vérifiées sur le Wiktionnaire anglais pour les mots simples qui y figurent.
- Pas encore proposé dans l'app : ni choix de langue apprise (textes et monde à venir). C1/C2 à ne pas mettre en ligne sans l'accord de Léo.

## 0.303.0 — 2026-12-29 — Fêtes du monde polonais (cours masqué)

- Monde polonais : 12 fêtes avec leur icône (Sylwester, Trzech Króli, tłusty czwartek, Marzanna, Wielkanoc, śmigus-dyngus, majówka, noc świętojańska, Wszystkich Świętych, Święty Marcin, andrzejki, Wigilia), plus ton anniversaire et celui de Barza.
- Chaque fête a son texte de culture, 8 mots ou expressions et un point de grammaire, en français et en anglais. Relecture indépendante (non native).
- Le cours de polonais reste « Bientôt » dans le choix des langues.

## 0.302.0 — 2026-12-29 — Objets du monde polonais (cours masqué)

- Monde polonais : trois coffres (peint, de la mine, à rayures), le bocal de ćwikła à la place du piment, six accessoires pour Barza et les 16 médailles de boss.
- Correction : les dessins du Płanetnik ne s'affichaient pas. Un contrôle automatique vérifie maintenant tous les dessins.
- Descriptions pour lecteur d'écran : accessoires corrigés en allemand, en russe, en roumain et en anglais.
- Le cours de polonais reste « Bientôt » dans le choix des langues.
- Boutique : le nom d'un objet long passe sur deux lignes au lieu de glisser sous le solde.

## 0.301.0 — 2026-12-29 — Grec : socle et vocabulaire A1-C2 (langue encore cachée)

- Le grec (`el`) devient un code de langue à apprendre seulement : monnaie (euro), guillemets « », lettres accentuées, voix el-GR, drapeau, phrases de Barza, nom dans les catalogues. Pas de langue d'interface grecque.
- Contrôle du contenu : schéma des packs, dictionnaire grec (Hunspell), règles « pas de lettre latine » et homoglyphes, lexique `el.txt`.
- Vocabulaire grec A1 à C2 : 41 packs, 4 543 entrées uniques (A1 918, A2 616, B1 646, B2 689, C1 707, C2 967), relecture indépendante par lot (non native), rétro-traduction à l'aveugle et vérification web partielle.
- Pas encore proposé dans l'app. C1/C2 à ne pas mettre en ligne sans l'accord de Léo.

## 0.300.0 — 2026-12-29 — Session du jour : plus efficace pour apprendre

- Le jeu des grappes (vendange) est retiré de la session du jour (trop lié à la Moldavie) ; « Rejouer la scène » reste. Le « Jeu du jour » de l'accueil est inchangé. Une session gardée sur la vendange repart sur « Rejouer la scène ».
- Au jeu du début, les mots les plus fragiles passent d'abord (points faibles, puis plus faible chance de rappel).
- Nouveau temps « Devine » avant la scène : 2 mots du jour à deviner, rien n'est noté (ni XP, ni cœur, ni carte).
- Exercices mélangés : jusqu'à 4 exercices (au plus le tiers du budget) sur d'anciens mots fragiles, intercalés parmi ceux des mots du jour ; leur carte est notée à la fin (Bien ou À revoir, jamais Facile).
- Mots nouveaux adaptés aux 3 dernières sessions (plus si très réussi, moins si difficile, entre 3 et 5 mots, plafond d'une scène) ; nouveau champ facultatif du profil `jourRecent`, aucune migration.
- Les cartes de fin (rappel actif depuis la 0.293.0) retestent déjà les mots du jour à froid.

## 0.299.0 — 2026-12-28 — Monde polonais (cours masqué)

- Monde polonais : le voyage de Cracovie à la Lune en 8 étapes, 6 alliés, 8 boss de ville et 8 boss de grammaire, avec leurs dessins et leurs répliques.
- 15 nouveaux exercices de grammaire (trzeba et można, verbes avec się, instrumental) pour les combats de boss.
- 47 scènes pour la session du jour et 14 histoires de A1 à B2, en français et en anglais. Relecture indépendante (non native).
- Le cours de polonais reste « Bientôt » dans le choix des langues.

## 0.298.0 — 2026-12-28 — Grammaire polonaise A1-B2 (cours masqué)

- Cours de polonais : 55 leçons de grammaire (16 en A1, 14 en A2, 13 en B1, 12 en B2) et 330 exercices, en français et en anglais, rangés en 5 thèmes. Relecture indépendante (non native). Le cours reste « Bientôt » dans le choix des langues.
- Test de niveau de polonais : 48 questions de A1 à B2, prêtes pour l'ouverture du cours.
- Toutes les langues : l'indice entre parenthèses à la fin d'un exercice n'est plus lu à voix haute.

## 0.297.0 — 2026-12-28 — Cours de français en polonais, corrections des cours d'origine

- Tout le cours de français est traduit en polonais (environ 3 900 textes) : tous les cours existent maintenant en polonais. Seuls quelques énoncés du test de niveau restent en anglais, comme dans les autres langues.
- Environ 800 corrections dans les cours d'espagnol, d'italien, d'allemand, de russe et de français, relevées pendant la traduction en polonais puis revues par un relecteur indépendant (non natif) : règles de grammaire trop générales ou fausses, traductions, exemples, étages russes, titres des packs allemands désormais en français.
- Aucun identifiant ne change : la progression est conservée.

## 0.296.0 — 2026-12-28 — Cours d'italien, d'allemand et de russe en polonais

- Tout le cours d'italien (environ 10 600 textes), tout le cours d'allemand (environ 10 600) et tout le cours de russe (environ 12 500) sont traduits en polonais : vocabulaire, leçons, exercices, scènes, histoires, fêtes, quête. Relecture indépendante (non native) et rétro-traduction à l'aveugle.
- Allemand et russe : dans 21 packs de phrases et de vocabulaire A1-C2, les traductions en anglais, espagnol, italien, russe ou allemand étaient décalées d'une ou deux lignes (le français était juste). Elles sont remises en face du bon mot, et l'outil d'injection vérifie maintenant la place de chaque texte.

## 0.295.0 — 2026-12-28 — Cours d'espagnol en polonais, corrections du cours de roumain

- Tout le cours d'espagnol est traduit en polonais (environ 11 200 textes) : vocabulaire, leçons, exercices, scènes, histoires, fêtes, quête. Relecture indépendante (non native) et rétro-traduction à l'aveugle.
- Cours de roumain, erreurs corrigées dans les 8 langues : drum, bilet, bagaj, vin, palton, tort sont neutres ; « ți le » (féminin ou neutre) et « ți-i » (masculin) ; accord de 12, 21, 22 ; copiii → copiilor ; imparfait des verbes en -ea ; sens de « a călca pe bec » et « a fi la mintea cocoșului » ; orthographe de a semăna, a omorî, proces-verbal ; plusieurs exemples et traductions françaises.

## 0.294.0 — 2026-12-28 — Cours d'anglais et de roumain en polonais

- Tout le cours d'anglais est traduit en polonais : vocabulaire, leçons, exercices, scènes, histoires, visites, fêtes, quête et examen (environ 11 350 textes). Relecture indépendante (non native) et rétro-traduction à l'aveugle du vocabulaire.
- Tout le cours de roumain aussi : vocabulaire, leçons, glossaire, exercices, scènes, histoires, marchés, fêtes, quête (environ 11 400 textes), et le test de niveau roumain avec ses choix en polonais.
- Correctif pour toutes les langues d'interface : hors du monde roumain, les scènes, histoires, fêtes, skins, défis de boss et exemples d'examen restaient en français alors que leur traduction existait.
- Les alliés des mondes autres que roumain ont leur majuscule (« Olly », « Lola »).
- Grammaire : les points d'un long chapitre passent sur deux rangées et n'écrasent plus son titre.
- Les autres cours s'affichent encore en anglais quand l'interface est en polonais.

## 0.293.0 — 2026-12-28 — Rappel actif en révision, rétention après 3 semaines

- Réviser : pour les mots, on écrit la réponse avant de la voir. La note est suggérée (juste = Bien, accents manquants = Difficile, faux ou « Je ne sais pas » = À revoir), jamais Facile d'office ; « Changer la note » reste possible. Les phrases gardent le retournement d'un toucher.
- Réglages : « Écrire la réponse avant de la voir » (activé par défaut) ; désactivé = ancien fonctionnement.
- Progression : nouvelle ligne « retenus après 3 semaines ou plus sans révision » (le vrai test de la mémoire).
- Aucune migration : réglage facultatif, journal des révisions inchangé. Le temps de réponse enregistré inclut désormais la saisie.

## 0.292.0 — 2026-12-28 — Interface en polonais

- L'interface existe en polonais : 4 333 textes, choisis dans Réglages, au premier lancement, ou d'office sur un téléphone en polonais. Relus par une passe indépendante (non native).
- Monnaies nommées en polonais ; grille des langues à 8 tuiles sans trou.
- Le contenu des cours (traductions des mots, leçons, histoires) s'affiche encore en anglais quand l'interface est en polonais, et en français pour qui apprend l'anglais.
- Test de niveau : une interface sans choix rédigés (polonais, roumain) montre l'anglais au lieu du français.
- Le polonais comme langue à apprendre reste « Bientôt ».


## 0.291.0 — 2026-12-28 — Polonais : socle et vocabulaire A1-C2 (langue encore cachée)

- Le polonais (`pl`) devient un code de langue : monnaie (zloty), guillemets „ ”, lettres spéciales, voix pl-PL, drapeau, phrases de Barza, nom dans les 7 catalogues.
- Contrôle du contenu : schéma des packs, dictionnaire polonais (Hunspell), règle « pas de cyrillique », lexique `pl.txt`.
- Vocabulaire polonais A1 à C2 : 88 packs, 4 773 entrées uniques (A1 933, A2 934, B1 707, B2 724, C1 649, C2 826), relecture indépendante par niveau (non native).
- Pas encore proposé dans l'app : ni choix de langue apprise, ni langue d'interface (textes et monde à venir).

## 0.290.0 — 2026-12-28 — Aperçu du tableau de bord parent, « maîtrisés »

- Visible seulement avec Plus activé en aperçu (Profil → Suivi parent) : exemples, bravo, objectif à deux, bilans, ajout d'un enfant (Famille). Rien n'est lu dans la base, rien n'est envoyé.
- Onglets Réviser et Apprendre : « maîtrisés » remplace « solides » (7 langues).

## 0.289.1 — 2026-12-28 — Intro : lien de connexion caché

- « J'ai déjà un compte », à la fin de la scène d'intro, est caché tant que les vrais comptes n'existent pas (`COMPTE_OUVERT`). La connexion en aperçu reste dans le Profil.

## 0.289.0 — 2026-12-28 — « Ma progression » remplace « Statistiques »

- Mots maîtrisés gagnés sur 7 jours, 30 jours ou depuis le début ; points à renforcer ; jours actifs ; temps de pratique (révisions, exercices, lecture) ; mémoire. Aucune écriture dans la base.
- Le graphique des cartes révisées et le taux de réussite ne sont plus affichés.
- Abonnement : nouveaux libellés des avantages Plus, « Exercices à voix haute » retiré, « Tableau de bord parent (facultatif) » ajouté (aussi dans la comparaison).
- Profil : Boutique et Vestiaire passent au-dessus de « Mon carnet ».

## 0.288.27 — 2026-12-28 — Mises à jour : recherche au retour sur l'app et toutes les heures ; IA simulée réservée à Plus

- L'app installée cherche une nouvelle version quand on y revient et toutes les heures (sur Android elle reste souvent ouverte en arrière-plan, sans rechargement, et le téléphone restait sur l'ancienne version).
- L'interrupteur de test « Simuler l'IA » des Réglages est retiré : sans Plus, l'IA simulée (conversation, correction du Journal) reste fermée.

## 0.288.26 — 2026-12-28 — Icône : Barza de face, clin d'œil

- Icône : Barza regarde l'utilisateur et fait un clin d'œil, bec court centré, sur la même tache corail et le même fond jaune (choix de Léo). PWA, Android et iOS.
- La pastille des notifications ne change pas.

## 0.288.25 — 2026-12-28 — Passe de niveaux CECR sur tous les mots

- 700 mots des 7 langues déplacés vers un niveau CECR plus juste (mots courants classés trop haut, mots rares classés trop bas), après relecture par des agents indépendants (non natifs). Les mots publiés et les niveaux qui passeraient sous 600 mots uniques sont laissés tels quels. Aucun identifiant ne change.

## 0.288.24 — 2026-12-28 — Relecture alternée des packs (échantillon de 200 mots par langue)

- Nouvelle méthode de relecture (niveau, formes, sens, exemple), sur 200 mots tirés au hasard dans chacune des 7 langues : 3 à 7 % d'écarts, surtout des niveaux CECR trop hauts.
- Corrigés : 35 traductions ou exemples, 6 doublons à niveaux incohérents retirés (identifiants non publiés). Les écarts de niveau sont signalés mais pas modifiés.

## 0.288.23 — 2026-12-28 — Dédoublonnage des packs et compléments à 600 mots uniques

- 221 doublons exacts retirés (même mot, même niveau, dans deux packs ; surtout russe B2, allemand, anglais). Aucun identifiant publié ni référencé n'est supprimé.
- Compléments pour retrouver 600 mots uniques par niveau : anglais A1 (+14) et A2 (+5), allemand A1 (+23) et B1 (+5). Relecture indépendante (agent relecteur, non natif), corrections appliquées.

## 0.288.22 — 2026-12-27 — Allemand C2 : adjectifs et adverbes savants

- Allemand C2 : 43 adjectifs et adverbes savants (droit, jugement, rhétorique). Relecture indépendante (agent relecteur, non natif), corrections appliquées.

## 0.288.21 — 2026-12-27 — Allemand C2 : locutions 6

- Allemand C2 : 45 locutions et expressions savantes (images, mythologie, vie publique). Relecture indépendante (agent relecteur, non natif) de l'ensemble du lot, corrections appliquées.

## 0.288.20 — 2026-12-27 — Allemand C2 : noms savants 3

- Allemand C2 : 39 noms savants (droit, rhétorique, sciences, société). Relecture indépendante (agent relecteur, non natif) et corrections appliquées.

## 0.288.19 — 2026-12-27 — Allemand C2 : verbes savants 2

- Allemand C2 : 61 verbes savants (droit, rhétorique, administration). Relecture indépendante (agent relecteur, non natif) et corrections appliquées.

## 0.288.18 — 2026-12-27 — Allemand B1, C1, C2 : formules et adverbes

- Allemand : 62 entrées (B1 16 formules de conversation, C1 19 locutions soutenues, C2 27 adverbes de registre soutenu). Relecture indépendante (agent relecteur, non natif).

## 0.288.17 — 2026-12-27 — Allemand A2, B1, C1 : lot de phrases et locutions

- Allemand : 94 entrées (A2 15 phrases du quotidien, B1 33 formules de discussion, C1 46 locutions et collocations soutenues). Relecture indépendante (agent relecteur, non natif).

## 0.288.16 — 2026-12-27 — Allemand C2 : collocations soutenues

- Allemand : 55 collocations C2 (droit, jugement, rhétorique, images). Relecture indépendante (agent relecteur, non natif).

## 0.288.15 — 2026-12-27 — Allemand C2 : vocabulaire savant

- Allemand : 52 noms C2 (droit, économie, sciences, politique). Relecture indépendante (agent relecteur, non natif).

## 0.288.14 — 2026-12-27 — Allemand C2 : proverbes et sentences

- Allemand : 53 proverbes C2 (formules connues, équivalents français signalés). Relecture indépendante (agent relecteur, non natif).

## 0.288.13 — 2026-12-27 — Allemand C1 : verbes avec préposition

- Allemand : 63 entrées C1 (verbes avec préposition, régimes soutenus). Relecture indépendante (agent relecteur, non natif).

## 0.288.12 — 2026-12-27 — Allemand B1 : modèles de phrases

- Allemand : 68 phrases B1 (Konjunktiv, passif, propositions relatives, tournures impersonnelles). Relecture indépendante (agent relecteur, non natif).

## 0.288.11 — 2026-12-27 — Allemand C2 : adjectifs soutenus

- Allemand : 57 adjectifs C2 (jugement, caractère, argumentation). Relecture indépendante (agent relecteur, non natif).

## 0.288.10 — 2026-12-27 — Allemand C2 : noms abstraits

- Allemand : 59 noms C2 (rhétorique, société, littérature, usages). Relecture indépendante (agent relecteur, non natif).

## 0.288.9 — 2026-12-27 — Allemand C2 : verbes soutenus

- Allemand : 58 verbes C2 (argumentation, critique, rhétorique, société). Relecture indépendante (agent relecteur, non natif).

## 0.288.8 — 2026-12-27 — Allemand A2 et B1 : phrases utiles

- Allemand : phrases A2 (restaurant, téléphone, rendez-vous, santé) et B1 (opinion, comparaison, connecteurs). Relecture indépendante (agent relecteur, non natif).

## 0.288.7 — 2026-12-27 — Espagnol : 600 mots et plus par niveau, de A1 à C2

- 37 nouveaux packs de vocabulaire espagnol (espagnol d'Espagne) : A1 630, A2 641, B1 651, B2 995, C1 709 et C2 641 mots et expressions (niveaux C1 et C2 inaugurés). Thèmes : animaux, objets, verbes, adjectifs, technologie, sport, nature, politique, droit, science, médias, philosophie, psychologie, connecteurs, proverbes, idiotismes, registres, histoire, rhétorique, linguistique, argot, lexique scientifique.
- Relecture indépendante par six relecteurs (non natifs) : erreurs de genre, de forme, de glose et d'exemple corrigées, entrées trop faciles ou douteuses retirées. Le bouton de signalement reste la voie de correction. Traductions dans les autres langues à venir (glossage en cours).

## 0.288.6 — 2026-12-27 — Nouvelle icône de l'app

- Icône : Barza en buste sur une tache de papier corail et un fond jaune, comme sur les planches des stores (choix de Léo). PWA, Android et iOS, générées par `npm run icons`.
- La pastille des notifications ne change pas.

## 0.288.5 — 2026-12-27 — Allemand C2 : premières locutions soutenues

- Allemand : 54 entrées C2 (locutions, tournures soutenues, connecteurs rares). Relecture indépendante (agent relecteur, non natif).

## 0.288.4 — 2026-12-27 — Allemand B1 : redewendungen du quotidien

- Allemand : 47 locutions B1 (expressions du quotidien, connecteurs de discours, souhaits). Relecture indépendante (agent relecteur, non natif).

## 0.288.3 — 2026-12-27 — Allemand A2 : verbes, adjectifs, lieu et politesse

- Allemand : 108 entrées A2 (verbes du quotidien, adjectifs, lieu et direction, modaux et politesse). Relecture indépendante (agent relecteur, non natif).

## 0.288.2 — 2026-12-27 — Italien C2 : 9 packs (C2 à 620 mots)

- Italien C2 : lexique littéraire, latinismes, philosophie, adjectifs et verbes rares, noms soutenus, sciences, locutions, histoire et opéra (620 mots, relecture indépendante)
- Pages de compte : entrée (Barza assis salue), connexion par code reçu par e-mail ou Google (Apple sur iPhone), création, « Te revoilà », Mon compte, déconnexion et suppression. En aperçu : simulées sur le téléphone, rien n'est envoyé (`COMPTE_OUVERT`).
- Premier lancement inchangé : la scène d'intro d'abord, avec un lien discret « J'ai déjà un compte » à la fin.
- Se déconnecter ou supprimer le compte ne touche jamais à la progression.
- Le prénom « Léo » n'est plus écrit pour tout le monde : c'est celui du compte, ou rien.

## 0.288.1 — 2026-12-27 — Allemand B1 : lot 6

- Allemand B1 lot 6 : 3 packs (verbes avec préposition, adverbes, qualités et émotions), 88 entrées, relus par un agent indépendant.

## 0.288.0 — 2026-12-27 — Exercices en grand format

- Tous les écrans d'exercice (scènes, combats de boss, quiz, session du jour, marches, grammaire, conjugaison, duel, jeux, test de niveau, cartes) agrandis pour remplir l'écran, sur le modèle de la page de conversation : 43 écrans, avant/après validés par Léo.
- En-tête sur une ligne : croix à gauche, grosse barre, un cœur et son nombre (la rangée entière en combat de boss). Le nom de l'étape et le compteur « 0/7 » disparaissent.
- Reconstituer une phrase : les mots se posent sur un grand plateau. Réponse choisie en beige (le rouge est réservé à l'erreur).
- Tailles calées sur la hauteur de l'écran, avec des réglages pour les petits téléphones et le clavier ouvert (src/ui/exercice/).

## 0.287.24 — 2026-12-27 — Roumain C2 : vocabulaire

- Vocabulaire roumain C2 : 7 packs, environ 629 entrées, relus par un agent indépendant.

## 0.287.23 — 2026-12-27 — Allemand A1 : mots et phrases en plus

- Allemand A1 : 3 packs (objets du quotidien, verbes, heure et dates), 70 entrées, relus par un agent indépendant ; A1 dépasse 600 entrées.

## 0.287.22 — 2026-12-27 — Italien C1 : 16 packs (C1 à 616 mots)

- Italien C1 : droit, économie, abstrait, lexique soutenu, science, lettres, politique internationale, psychologie, management, art, idiomes, traditions, presse, adjectifs, société (616 mots, relecture indépendante)

## 0.287.21 — 2026-12-27 — Roumain C1 : vocabulaire

- Vocabulaire roumain C1 : 8 packs, environ 630 entrées, relus par un agent indépendant.

## 0.287.20 — 2026-12-27 — Allemand A1, A2 et B1 : plus de phrases

- Allemand A1, A2 et B1 : 7 packs de phrases et de constructions fixes (famille, lieux, questions, passé et futur, comparaisons, verbes à complément, courriers), 244 entrées, relus par un agent indépendant.

## 0.287.19 — 2026-12-27 — Roumain A2, B1 et B2 : vocabulaire complété

- Vocabulaire roumain : A2 (610), B1 (620) et B2 (619) entrées, relus par des agents indépendants.

## 0.287.18 — 2026-12-27 — Italien B1 : 12 packs de plus (B1 à 620 mots)

- Italien B1 : travail, société, sentiments, voiture, jardin, mode, histoire, verbes, expressions, adjectifs, ville, temps (+335 mots, relecture indépendante)

## 0.287.17 — 2026-12-27 — Allemand A1 et A2 : phrases de tous les jours

- Allemand A1 et A2 : 4 packs de phrases toutes faites (présentations, courses, projets, téléphone et administration), 145 entrées, relus par un agent indépendant.

## 0.287.16 — 2026-12-27 — Roumain A1 : 17 packs de vocabulaire

- Vocabulaire roumain A1 : 17 packs (salutations, nombres, couleurs, temps, famille, nourriture, maison, corps, vêtements, animaux, météo, ville, transports, verbes, mots utiles), 656 entrées, relues par un agent indépendant ; niveaux A1, A2 et C2 ajoutés au filtre de Mes cartes.

## 0.287.15 — 2026-12-27 — Anglais : 600 mots et expressions au moins par niveau

- Vocabulaire anglais complété : A1 +28, A2 +213, B1 +212, C1 630 (8 packs) et C2 627 (8 packs) ; tous les niveaux A1 à C2 dépassent 600 entrées. Packs relus par des agents indépendants.

## 0.287.14 — 2026-12-27 — Italien A2 : 14 packs de plus (A2 à 618 mots)

- Italien A2 : nature, cuisine, magasins, école, musique, corps, aéroport, maison, caractère, adverbes, banque, restaurant, numérique, sport, mesures (+310 mots, relecture indépendante)

## 0.287.13 — 2026-12-27 — Allemand B1 : lot 3

- Allemand B1 lot 3 : 8 packs (déménagement, santé, vacances, loisirs, bureau, cuisine, expressions de conversation), 91 entrées, relus par un agent indépendant.

## 0.287.12 — 2026-12-27 — Italien A1 : 10 packs de plus (A1 à 611 mots)

- Italien A1 : animaux, fruits et légumes, mois, métiers, adjectifs, objets, verbes, en ville, expressions, à table (+170 mots, relecture indépendante)

## 0.287.11 — 2026-12-27 — Allemand C1 : lot 7

- Allemand C1 lot 7 : 3 packs (droit du travail, enseignement supérieur, société), 44 entrées, relus par un agent indépendant.

## 0.287.10 — 2026-12-27 — Carte « Parler » : « Découvrir avec Plus »

- La carte « Parler avec Lilia » est voilée sans Plus (« Découvrir avec » + étiquette violette « Plus », 7 langues) ; en activant Plus, le voile tombe et la conversation s'ouvre (IA simulée).

## 0.287.9 — 2026-12-27 — Allemand C1 : lot 6

- Allemand C1 lot 6 : 3 packs (médecine, finance, nature et géographie), 56 entrées, relus par un agent indépendant.

## 0.287.8 — 2026-12-27 — Italien exposé : langue à apprendre dans Réglages

- L'italien devient une langue à apprendre (demande de Léo : aller jusqu'au bout) : Réglages, défis, réactions de Barza, échelle du test de niveau, audit des langues.

## 0.287.7 — 2026-12-27 — Allemand C1 : lot 5

- Allemand C1 lot 5 : 4 packs (connecteurs, direction d’équipe, éthique, expressions), 81 entrées, relus par un agent indépendant.

## 0.287.6 — 2026-12-27 — Italien : icônes de fêtes redessinées

- Icônes des fêtes italiennes : tricolore, œillet, parasol, casque, sapin, chaussette de la Befana (les anciennes reprenaient des drapeaux d'autres pays).

## 0.287.5 — 2026-12-27 — Allemand C1 : lot 4

- Allemand C1 lot 4 : 4 packs (culture et médias, administration, technique, histoire), 68 entrées, relus par un agent indépendant.

## 0.287.4 — 2026-12-27 — Allemand C1 : lot 3

- Allemand C1 lot 3 : 4 packs (droit, environnement, psychologie, langue et style), 79 entrées, relus par un agent indépendant.

## 0.287.3 — 2026-12-27 — Italien : fêtes (12 fêtes, calendrier, textes, skins)

- Monde italien : calendrier de 11 fêtes plus anniversaire et Ziua Barzei, 13 packs de fête relus, textes, skins partagés, icônes provisoires à valider par Léo.

## 0.287.2 — 2026-12-27 — Allemand C1 : lot 2

- Allemand C1 lot 2 : 4 packs (société et politique, science, économie, argumentation), 67 entrées, relus par un agent indépendant.

## 0.287.1 — 2026-12-27 — Italien : 10 histoires A2-B2

- 10 histoires italiennes (A2 ×4, B1 ×3, B2 ×3), relecture indépendante faite : 14 histoires au total.

## 0.287.0 — 2026-12-27 — Carte « Parler » voilée, conversations guidées débranchées

- Accueil : la carte « Parler avec Lilia » est voilée (« Bientôt disponible ») pour tout le monde, Plus compris, tant que la vraie IA n'est pas branchée (`CONVERSATION_IA_OUVERTE`).
- Conversations guidées (réponses prévues, sans IA) débranchées de Lire & parler et des routes (`CONVERSATION_GUIDEE_OUVERTE`) ; code et contenu gardés.

## 0.286.5 — 2026-12-27 — Italien : 12 scènes B2

- 12 scènes B2 italiennes (relecture indépendante faite) : 60 scènes italiennes au total.

## 0.286.4 — 2026-12-27 — Italien : 12 scènes B1

- 12 scènes B1 italiennes (relecture indépendante faite).

## 0.286.3 — 2026-12-27 — Italien : 12 scènes A2 + lieux des scènes A1 corrigés en français

- 12 scènes A2 italiennes (relecture indépendante faite) ; correction du champ lieu (français/anglais) des scènes A1.

## 0.286.2 — 2026-12-27 — Italien : 4 histoires A1

- 4 histoires graduées A1 en italien (Bergamo, Dolomites, Urbania, Rome), relecture indépendante faite.

## 0.286.1 — 2026-12-27 — Allemand C1 : premiers mots

- Allemand C1 lot 1 : 2 packs (vocabulaire abstrait, expressions), 35 entrées, relus par un agent indépendant.

## 0.286.0 — 2026-12-27 — Conversation orale avec Lilia (Android) et champ de saisie amélioré

- Conversation libre (IA toujours simulée) : en oral, Lilia parle, un gros micro dicte la réponse, la correction peut être écoutée ; « Je ne peux pas parler » revient au clavier, le mode silencieux garde le clavier.
- Champ de saisie sur plusieurs lignes (Entrée envoie), mot corrigé souligné, demande d'aide en français qui ne compte pas dans le plafond du jour.

## 0.285.43 — 2026-12-27 — Italien : 18 scènes A1 de la session du jour

- Scènes italiennes A1 (18) branchées sur la session du jour ; relecture indépendante faite.

## 0.285.42 — 2026-12-27 — Monde italien : coffres, huile pimentée, accessoires et trophées

- Monde italien (masqué) : 3 coffres (majolique, lave, Arlequin), huile pimentée à la place du piment, 6 accessoires de Barza, 16 effigies de trophées avec cadrage, mini boss du duel, textes en 7 langues. Dessins des maquettes figées par Léo le 2026-12-24 ; textes relus par un relecteur indépendant (non natif).

## 0.285.41 — 2026-12-27 — Allemand B2 : temps, quantités, propriétés

- Allemand B2 lot 15 : 3 packs (temps et fréquence, quantités, propriétés), 68 entrées.

## 0.285.40 — 2026-12-27 — Italien : boss de grammaire, pack Grammaire A2 et monnaie lire

- Les 8 boss d'Apprendre du monde italien deviennent jouables (liés aux leçons), 3 leçons nouvelles (verbes modaux, prépositions articulées, impératif de tu) avec 18 exercices, et la monnaie du monde italien est la lire. Italien toujours masqué.

## 0.285.39 — 2026-12-27 — Allemand B2 : meubles, plein air, train, courses

- Allemand B2 lot 14 : 4 packs (meubles et outils, plein air, train, courses), 72 entrées.

## 0.285.38 — 2026-12-27 — Monde italien : voyage, quête et 96 dessins

- Monde italien (masqué) : voyage en 8 étapes (Bergame, Dolomites, Urbania, Rome, Naples, Sardaigne, Catane, Messine), 6 alliés, quête de 16 boss et 96 dessins exportés des maquettes figées par Léo. Répliques en italien niveau A2, relues par un relecteur indépendant (non natif) ; corrections appliquées.

## 0.285.37 — 2026-12-27 — Allemand B2 : cuisine, école, téléphone, jardin

- Allemand B2 lot 13 : 4 packs (cuisine, école, téléphone, jardin), 67 entrées.

## 0.285.36 — 2026-12-27 — Italien : packs B2 sécurité, campagne, voiture, loisirs, religion

- Cinq packs B2 italiens (sécurité, campagne, voiture, loisirs, religion), 79 entrées, toujours masqués.

## 0.285.35 — 2026-12-27 — Allemand B2 : hôtel, administration, médias, corps

- Allemand B2 lot 12 : 4 packs (hôtel, démarches, médias, corps et hôpital), 66 entrées.

## 0.285.34 — 2026-12-27 — Italien : packs B2 météo, bureau, bricolage, relations, temps

- Cinq packs B2 italiens (météo, bureau, bricolage, relations, temps), 63 entrées, toujours masqués.

## 0.285.33 — 2026-12-27 — Italien : packs B2 entreprise, quantités, architecture, mer, école

- Cinq packs B2 italiens (entreprise, quantités, architecture, mer, école), 99 entrées, toujours masqués.

## 0.285.32 — 2026-12-27 — Italien : packs B2 Mode, Valeurs, Amitié, Émotions, Langue

- Cinq packs B2 en italien (109 entrées : mode, valeurs, amitié, émotions, langue) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.31 — 2026-12-27 — Allemand B2 : verbes, connecteurs, vie de bureau

- Allemand B2 lot 11 : 3 packs (verbes fréquents, connecteurs, vie de bureau), 69 entrées.

## 0.285.30 — 2026-12-27 — Italien : packs B2 Banque, Administration, Littérature, Nature, Mobilité

- Cinq packs B2 en italien (97 entrées : banque, administration, littérature, nature, mobilité) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.29 — 2026-12-27 — Italien : packs B2 Médecine, Tourisme, Famille, Sport, Maison

- Cinq packs B2 en italien (86 entrées : médecine, tourisme, famille, sport, maison) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.28 — 2026-12-27 — Allemand B2 : énergie, sécurité, arts, restaurant

- Allemand B2 lot 10 : 4 packs (énergie et climat, sécurité, arts et musique, restaurant), 82 entrées.

## 0.285.27 — 2026-12-27 — Italien : packs B2 Connecteurs, Adjectifs, Verbes, Abstraits, Expressions

- Cinq packs B2 en italien (98 entrées) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.26 — 2026-12-27 — Allemand B2 : métiers, bâtiments, traditions, pays

- Allemand B2 lot 9 : 4 packs (métiers, bâtiments, traditions, pays), 83 entrées.

## 0.285.25 — 2026-12-27 — Allemand B2 : politique, science, émotions, consommation

- Allemand B2 lot 8 : 4 packs (politique, science, émotions, consommation), 88 entrées.

## 0.285.24 — 2026-12-27 — Allemand B2 : voiture, langues, histoire, animaux

- Allemand B2 lot 7 : 4 packs (voiture, langues, histoire, animaux), 81 entrées.

## 0.285.23 — 2026-12-27 — Allemand B2 : internet, maison, mode, loisirs, bien-être

- Allemand B2 lot 6 : 5 packs (internet, maison, mode, loisirs, bien-être), 101 entrées.

## 0.285.22 — 2026-12-27 — Allemand B2 : éducation, famille, ville, débat

- Allemand B2 lot 5 : 4 packs (éducation, famille, vie urbaine, communication), 90 entrées.

## 0.285.21 — 2026-12-27 — Allemand : scènes et histoires B2

- Allemand B2 : 8 scènes et 3 histoires, relues par un agent indépendant.

## 0.285.20 — 2026-12-27 — Italien : packs B2 Gastronomie et Cinéma

- Deux packs B2 en italien (46 entrées) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.19 — 2026-12-27 — Italien : packs B2 Numérique et Université

- Deux packs B2 en italien (42 entrées) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.18 — 2026-12-27 — Italien : packs B2 Histoire et Traditions

- Deux packs B2 en italien (43 entrées) avec une leçon (gérondif et participe) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.17 — 2026-12-27 — Italien : packs B2 Urbanisme, Psychologie et Actualité

- Trois packs B2 en italien (61 entrées) avec une leçon (hypothèse irréelle passée) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.16 — 2026-12-27 — Allemand : ouverture dans l'app

- L'allemand devient une langue apprenable (Réglages, premier lancement) : défis des alliés, réactions de Barza, échelle du test de niveau, Profil, audit des langues avec fr/de et en/de. Contenu A1 à B2 relu par un agent indépendant.

## 0.285.15 — 2026-12-27 — Italien : packs B2 Arts, Climat et Discours rapporté

- Trois packs B2 en italien (62 entrées) avec une leçon (discours rapporté) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.14 — 2026-12-27 — Italien : packs B2 Politique, Justice et Profession

- Trois packs B2 en italien (69 entrées) avec une leçon (subjonctif imparfait) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.13 — 2026-12-27 — Allemand B2 : voyages, nature, sport, finances

- Allemand B2 lot 4 : 4 packs (voyages, nature, sport, finances), 80 entrées (masqué).

## 0.285.12 — 2026-12-27 — Italien : packs B2 Société, Économie et Science

- Trois premiers packs B2 en italien (71 entrées) avec une leçon (passé simple) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.11 — 2026-12-27 — Italien : packs B1 Cuisine et Sport

- Deux packs B1 en italien (44 entrées) avec deux leçons (pronoms combinés, stare + gérondif) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.10 — 2026-12-27 — Allemand : scènes et histoires B1

- Allemand B1 : 8 scènes et 3 histoires, relues par un agent indépendant (masqué).

## 0.285.9 — 2026-12-27 — Italien : packs B1 Culture, Technologie et Imprévus en voyage

- Trois packs B1 en italien (64 entrées) avec deux leçons (plus-que-parfait, « ci » et « ne ») ; relus par un agent indépendant. L'italien reste caché.

## 0.285.8 — 2026-12-27 — Allemand B2 : travail et culture

- Allemand B2 lot 3 : 2 packs (monde du travail, culture et médias), 45 entrées (masqué).

## 0.285.7 — 2026-12-27 — Allemand B2 : médecine, habitat, alimentation, caractère

- Allemand B2 lot 2 : 4 packs (médecine, habitat, alimentation, caractère), 88 entrées (masqué).

## 0.285.6 — 2026-12-27 — Italien : packs B1 Médias et Environnement

- Deux packs B1 en italien (45 entrées) avec deux leçons (le passif, les pronoms relatifs) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.5 — 2026-12-27 — Allemand : icônes de fêtes redessinées

- Allemand : 9 icônes de fêtes redessinées en origami (validées par Léo), à la place des provisoires.

## 0.285.4 — 2026-12-27 — Italien : test de niveau A1 à B2

- Test de positionnement italien (48 questions : vocabulaire, grammaire, expressions, écoute, 3 par niveau et par bloc), avec choix anglais ; relu par un agent indépendant. L'italien reste caché.

## 0.285.3 — 2026-12-27 — Italien : packs B1 Candidature, Relations et Argent

- Trois packs B1 en italien (61 entrées) avec deux leçons (hypothèse, pronoms indirects) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.2 — 2026-12-27 — Italien : packs B1 Santé, Souvenirs et Opinions

- Trois premiers packs B1 en italien (74 entrées) avec trois leçons (conditionnel présent, imparfait, subjonctif présent) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.1 — 2026-12-27 — Italien : packs A2 Routine, Indéfinis et Directions

- Trois packs A2 en italien (≈ 80 entrées) avec trois leçons (verbes réfléchis, négation double, impératif de politesse) ; relus par un agent indépendant. L'italien reste caché.

## 0.285.0 — 2026-12-27 — Russe : packs A2 Travail, Études, Logement, Achats

- Russe (toujours masqué) : 4 packs A2 (travail, études et langues, logement, achats et paiement), 71 mots et expressions.
- 4 leçons : le passé, le futur avec « быть », « нет » + génitif, l'accusatif ; 24 exercices.
- Relecture indépendante et aller-retour de traduction à l'aveugle faits sur chaque lot.

## 0.284.1 — 2026-12-27 — Italien : packs A2 (Travail, Études, Achats, Loisirs, Voyage, Logement, Émotions, Administration)

- Huit packs A2 en italien (≈ 230 entrées) avec 6 leçons (passé composé avere/essere, comparatifs, pronoms directs, futur simple, possessifs) ; relus par un agent indépendant. L'italien reste caché.

## 0.284.0 — 2026-12-27 — Russe : packs A1 Verbes, Lieux, Corps, Météo, Vêtements et Transports (langue encore cachée)

- Deux packs A1 relus par une passe indépendante (non native) et vérifiés par aller-retour de traduction : « Verbes courants » (21 entrées, leçons verbes en -ать et en -ить) et « Lieux et directions » (24 entrées, leçon « aller quelque part »). Exercices : 19.
- Quatre autres packs A1 : « Corps et santé » (leçon « j'ai mal à »), « Météo et saisons » (leçon холодно / мне холодно), « Vêtements et couleurs » (leçon sur l'accord des adjectifs), « Transports » (leçon на + moyen de transport). Exercices : 24.

## 0.283.2 — 2026-12-27 — Italien : packs Météo, Vêtements et Transports A1

- Trois packs A1 en italien : Météo et saisons (29 entrées, leçon « parler du temps »), Vêtements et couleurs (34, accord des couleurs) et Transports (31, « in treno / a piedi ») ; relus par un agent indépendant. Avec eux, l'A1 italien est complet (11 packs). L'italien reste caché.

## 0.283.1 — 2026-12-27 — Italien : packs Maison, Lieux, Verbes et Corps A1

- Quatre packs A1 en italien : Maison (37 entrées, leçon « c'è / ci sono »), Lieux de la ville (38, « andare »), Verbes courants (31, verbes en -are) et Corps et santé (34, « j'ai mal ») ; relus par un agent indépendant. L'italien reste caché.

## 0.283.0 — 2026-12-27 — Russe : packs A1 Nourriture, Nombres et Maison (langue encore cachée)

- Trois packs A1 relus par une passe indépendante (non native) avec vérification web des doutes et aller-retour de traduction : « Nourriture » (37 entrées, leçon « хотеть »), « Nombres, jours et heure » (31 entrées, leçon один/одна, два/две), « Maison » (33 entrées, leçon в et на + le nom en -е). Exercices : 18.

## 0.282.9 — 2026-12-27 — Italien : packs Nourriture et Nombres A1

- Deux packs A1 en italien : Nourriture (49 entrées, leçon « piacere ») et Nombres, jours et heure (56 entrées, leçon sur l'heure) ; relus par un agent indépendant. L'italien reste caché.

## 0.282.8 — 2026-12-27 — Allemand : 12 fêtes (calendrier, packs, grammaire)

- Allemand : calendrier de 12 fêtes (Karneval, Ostern, Oktoberfest, Sankt Martin, Nikolaus, Weihnachten…), 12 packs, mini-leçons de grammaire, skins ; icônes provisoires reprises d’autres mondes (à redessiner).

## 0.282.7 — 2026-12-27 — Allemand : 12 scènes et 4 histoires A2

- Allemand : 12 scènes A2 et 4 histoires A2 (logement, voyage, fêtes, loisirs…), relecture indépendante.

## 0.282.6 — 2026-12-27 — Allemand : coffres, pot de raifort, accessoires et trophées

- Monde allemand : 3 coffres, pot de raifort, 6 accessoires de Barza, cadrage et effigies allégées des trophées, mini boss du duel (maquettes figées le 2026-12-24).

## 0.282.5 — 2026-12-27 — L'app s'appelle Barza

- Storklang devient Barza : nom de l'app Android et iPhone, texte du micro, objet du mail de signalement, schémas de contenu, documents. Les identifiants de paquet `app.storklang.*` et les clés de stockage `storklang.*` ne changent pas (définitifs à la première publication ; la progression est préservée).

## 0.282.4 — 2026-12-27 — Allemand A2 : animaux, école, sport, cuisine, ville, fêtes

- Allemand : 6 packs A2 (animaux, école, sport, cuisine, ville, fêtes), relecture indépendante.

## 0.282.3 — 2026-12-27 — Allemand : boss de grammaire et pack Grammaire A2

- Allemand (caché) : 8 boss de grammaire jouables et 4 leçons (impératif, questions en W-, négation, verbes réfléchis), relecture indépendante

## 0.282.2 — 2026-12-27 — Allemand : 14 scènes et 4 histoires A1

- Allemand (caché) : 14 scènes de la session du jour et 4 histoires A1 avec les alliés allemands, relecture indépendante

## 0.282.1 — 2026-12-27 — Monde allemand : voyage, quête et 96 dessins

- Monde allemand (caché) : voyage de 8 étapes, 6 alliés, quête de 16 boss, 96 dessins tirés des maquettes figées, relecture indépendante

## 0.282.0 — 2026-12-27 — Marches et conversations traduites en espagnol, allemand, italien et russe

- Les marches (explications, exercices) et les conversations ont leurs traductions en es, de, it, ru (1 408 textes par langue) ; l'interface dans une de ces langues les lit, sinon l'anglais, sinon le français.
- Traductions faites par Claude, relues par une passe indépendante par langue : pas de relecture par un locuteur natif. Variante d'espagnol (neutre/péninsulaire) et choix « euch/Ihnen » en allemand à confirmer.

## 0.281.3 — 2026-12-27 — Allemand : test de niveau A1 à B2

- Allemand (caché) : test de positionnement A1-B2 (48 questions, vocabulaire, grammaire, expressions, écoute), relecture indépendante

## 0.281.2 — 2026-12-27 — Allemand : packs Société, Environnement, Technique et Droit B2

- Allemand (caché) : 4 packs B2 (société, environnement, technique, droit) avec leçons passif, irréel en wenn, obwohl/trotzdem, génitif ; relecture indépendante

## 0.281.1 — 2026-12-27 — Allemand : packs Candidature, Voyage, Relations et Argent B1

- Allemand (caché) : 4 packs B1 (candidature, retards de voyage, relations, argent) avec leçons infinitif en zu, futur, wenn/als, adjectifs après ein ; relecture indépendante

## 0.281.0 — 2026-12-27 — Scènes et histoires traduites en espagnol, allemand, italien et russe

- Les scènes et les histoires (roumain, anglais, espagnol) ont leurs traductions en espagnol, allemand, italien et russe : une interface dans l'une de ces langues lit la sienne, sinon l'anglais, sinon le français (mécanisme généralisé à toutes les langues d'interface).
- Traductions faites par Claude puis relues par une passe indépendante par langue : pas de relecture par un locuteur natif. Interface roumaine : pas encore de glose roumaine (elle lit l'anglais).
- Outil `scripts/gloss_tool.py` (extraire, injecter, monter la version des packs) pour les lots suivants.

## 0.280.5 — 2026-12-27 — Allemand : packs Santé, Souvenirs, Opinions et Médias B1

- Allemand (caché) : 4 packs B1 (santé, souvenirs, opinions, médias) avec leçons Konjunktiv II, prétérit, dass, relatives ; relecture indépendante

## 0.280.4 — 2026-12-27 — Allemand : packs Logement et Administration A2

- Packs A2 allemand Logement (27 entrées, prépositions à deux cas) et Administration (23, possessifs) avec 12 exercices ; relecture indépendante et aller-retour de traduction faits.

## 0.280.3 — 2026-12-27 — Allemand : packs Achats, Voyage et Émotions A2

- Packs A2 allemand Achats (24 entrées, leçon du comparatif), Voyage (20, passé composé avec sein) et Émotions (22, weil + verbe final) avec 18 exercices ; relecture indépendante et aller-retour de traduction faits.

## 0.280.2 — 2026-12-27 — Italien : pack Famille A1

- Pack A1 Famille en italien (44 mots et expressions, leçon « avere », 6 exercices) ; relu par un agent indépendant. L'italien reste caché.


## 0.280.1 — 2026-12-27 — Allemand : packs Travail, Routine et Loisirs A2

- Packs A2 allemand Travail (25 entrées, leçon des modaux), Routine (24, verbes séparables et réfléchis) et Loisirs (27, passé composé avec haben) avec 18 exercices ; relecture indépendante et aller-retour de traduction faits.

## 0.280.0 — 2026-12-27 — Russe : socle et premiers packs (langue encore cachée)

- Le russe n'apparaît pas encore dans l'app (pas dans les langues à apprendre). Socle : dictionnaire orthographique russe pour le contrôle du contenu, typographie, phrases de Barza en russe, thèmes de grammaire.
- Monnaie du monde russe : rouble (choix de Léo).
- Trois packs A1 relus par une passe indépendante (non native) : « Lire le cyrillique » (30 mots internationaux, 1 leçon, 6 exercices) et « Salutations » (46 entrées, 2 leçons, 11 exercices). Et « Famille » (34 entrées, 2 leçons, 12 exercices). Barza, Vulpita et Cocor restent des noms propres.

## 0.277.4 — 2026-12-27 — Italien, socle et pack Salutations (masqué)

- L'italien n'est pas encore proposé dans Réglages. Socle : phrases de Barza en italien (au « tu »), thèmes de grammaire, lexique et cognats, premier pack A1 « Salutations » (54 mots et expressions, une leçon sur *essere*, 8 exercices), relu par un agent indépendant.

## 0.277.3 — 2026-12-27 — Allemand : monnaie du monde allemand, le Mark

- Le monde allemand a sa monnaie : le Mark (« marks » en français et en anglais), choix de Léo ; l’allemand reste masqué.

## 0.277.2 — 2026-12-27 — Allemand : packs Corps, Météo, Vêtements et Transports A1

- Fin de l’A1 allemand : Corps et santé (25 entrées, leçon « wehtun »), Météo et saisons (23, leçon « es »), Vêtements et couleurs (25, adjectif après sein), Transports (25, « mit » + datif), avec 24 exercices ; relecture indépendante et aller-retour de traduction faits.

## 0.277.1 — 2026-12-27 — Signalements dans la sauvegarde

- La sauvegarde exportée contient maintenant les erreurs signalées (schéma 4). À l'import, elles s'ajoutent à celles du téléphone, sans doublon ; une ancienne sauvegarde ne supprime rien (dans la limite de 200 signalements).
- Les sauvegardes des schémas 1 à 3 restent lisibles (migration testée sur des fichiers figés).

## 0.277.0 — 2026-12-27 — Interface en espagnol, allemand, italien, russe et roumain

- Les 4 032 textes de l'interface existent maintenant en espagnol, allemand, italien, russe et roumain ; la langue se choisit dans Réglages et au premier lancement. Seule la langue choisie est téléchargée.
- Traduits par Claude puis relus par une passe indépendante par langue : ce ne sont PAS des textes relus par un locuteur natif. Le bouton de signalement d'erreur reste la voie de correction.
- Le contenu d'apprentissage (cartes, leçons, histoires) n'est pas concerné : il reste dans sa langue propre.

## 0.276.3 — 2026-12-27 — Allemand : packs Maison, Verbes et Lieux A1

- Packs A1 allemand Maison (31 entrées, leçon des trois genres), Verbes courants (30, leçon du présent régulier) et Lieux et ville (34, leçon « es gibt ») avec 18 exercices ; relecture indépendante et aller-retour de traduction faits.

## 0.276.2 — 2026-12-27 — Allemand : packs Nourriture et Nombres A1

- Packs A1 allemand Nourriture et boissons (36 entrées, leçon « möchten ») et Nombres et heure (30 entrées, leçon « l’heure ») avec 12 exercices ; relecture indépendante et aller-retour de traduction faits.

## 0.276.1 — 2026-12-27 — Allemand : pack Famille A1

- Pack A1 Famille en allemand (35 mots et expressions, leçon « haben », 6 exercices) ; relecture indépendante et aller-retour de traduction faits.

## 0.276.0 — 2026-12-27 — Allemand, socle et pack Salutations (masqué)

- Allemand (langue encore cachée : pas dans Réglages) : phrases de Barza en allemand, thèmes de grammaire, lexiques, pack Salutations A1 (50 mots et expressions, leçon « sein », 6 exercices) ; relecture indépendante faite.

## 0.275.0 — 2026-12-27 — Chargement plus rapide

- Le fichier principal de l'app passe de 5,8 Mo à 2,6 Mo : les packs de contenu (≈ 3 Mo) et les écrans se chargent à la demande, depuis le cache hors-ligne. Aucun changement de design ni de données.
- Lighthouse (mobile, test sans cache) : premier affichage 5,1 s → 2,9 s, plus grand affichage 20,7 s → 12,5 s.

## 0.274.0 — 2026-12-27 — Signaler une erreur

- Sous « Continuer » dans les exercices (quiz, session du jour, marches, grammaire), un lien « Signaler une erreur » ouvre une feuille : motif, mot facultatif, puis envoi par e-mail ou copie du texte.
- Le signalement est gardé sur le téléphone ; Réglages > Signalements permet de le renvoyer ou de le supprimer (inclus dans la sauvegarde depuis la 0.277.1).

## 0.273.0 — 2026-12-27 — Icônes des fêtes espagnoles

- Fêtes espagnoles : dix fêtes ont leur propre icône (raisins de Nochevieja, roscón des Rois, ninot des Fallas, tambour de Pâques, feu de San Juan, foulard de San Fermín, drapeau espagnol, chrysanthème de la Toussaint, livre de la Constitution, crèche de Navidad). Avant, elles reprenaient des icônes d’autres pays, dont le drapeau américain et les couleurs roumaines.

## 0.272.0 — 2026-12-27 — Icônes de culture du voyage espagnol

- Voyage espagnol : chaque étape a sa propre icône de culture (horloge de la Puerta del Sol, pont d’Alcántara, arcs de l’Alhambra, porche de Ripoll, Pilar et pont de Pierre, hêtraie d’Anboto, cabane pasiega, phare de Finisterre), validées par Léo. Elles remplacent les icônes du monde anglais.

## 0.271.0 — 2026-12-26 — Examen, profil et ligue : corrections

- Préparation d'examen : avec plusieurs sujets, on choisit son niveau (exercice qui ressemble au cours, ou test) pour chaque sujet, une page par sujet. Le plan du jour suit le niveau de chaque sujet.
- Accueil en mode examen : la carte de fête ne s'affiche plus en tête.
- « Petit pronom » devient « pronom » partout dans l'app.
- Profil : la phrase « Prochain palier… » est supprimée (la jauge reste).
- Ligue : la bande verte « Zone de promotion » est entre le 5e et le 6e du classement.

## 0.270.0 — 2026-12-26 — Quatre leçons de grammaire en espagnol

- 4 leçons de grammaire espagnole (passé simple irrégulier, être en train de, deux pronoms à la suite, subjonctif imparfait) avec 20 exercices ; relecture indépendante faite.

## 0.269.0 — 2026-12-26 — Scènes et histoires B2 en espagnol

- 12 scènes B2 et 4 histoires B2 en espagnol (société, science, affaires, débat, histoire, presse, art, sport, université) ; relecture indépendante faite.

## 0.268.0 — 2026-12-26 — Scènes et histoires B1 en espagnol

- 12 scènes B1 et 4 histoires B1 en espagnol (pharmacie, opinions, souvenirs, emploi, banque, traditions, environnement…) ; relecture indépendante faite.

## 0.267.0 — 2026-12-26 — Plus ouvre vraiment ses avantages

- À la fin du parcours d’abonnement (aperçu sans paiement), les avantages de Plus s’ouvrent sur l’appareil : 10 cœurs rechargés toutes les 2 h (15 au plus avec les gains), exercices à voix haute, conversation libre et textes corrigés (IA simulée, rien n’est envoyé), jusqu’à 3 sujets d’examen, bouton « Parler » de Lilia.
- Page Abonnement : la formule choisie est teintée de violet, avec « Se désabonner » en un appui (et « Annuler » juste après) ; on peut passer de l’annuel au mensuel ou à Famille. Revenir à Gratuit referme les avantages, garde les cœurs et la progression.
- Réglages : la conversation avec l’IA, une fois désactivée, peut être réactivée.
- Préparation d’examen : ajouter ou retirer un sujet garde l’avancement.

## 0.266.0 — 2026-12-26 — « Plus activé » sur l’accueil

- Avec l’abonnement Plus, la barre du haut de l’accueil devient une barre violette pleine : drapeau et niveau sans pastille, « Plus activé », trois petites ceintures çà et là où tournent des étoiles.
- Au premier retour sur l’accueil après la souscription, la barre se découvre (3 s, une seule fois ; rien si les animations sont réduites).
- La vente reste fermée : l’aperçu du parcours allume cette barre, sans paiement ; « Arrêter l’aperçu » (page Abonnement) l’éteint.
- Contrôle du contenu : correction d’un échec au hasard (dictionnaires transmis sans octet de fin).

## 0.265.0 — 2026-12-26 — Vocabulaire B2 espagnol : 2 000 mots

- 11 packs B2 espagnols (politique, corps, animaux, mer, gastronomie, ville, études, sport, voyage, expressions de temps, connecteurs) : l’espagnol atteint 2 000 mots et expressions uniques ; relecture indépendante faite.

## 0.264.0 — 2026-12-26 — Vocabulaire B2 espagnol, lots 7 et 8

- 7 packs B2 espagnols (technologie, émotions, nature, circulation, communication, loisirs, commerce) : environ 180 mots et expressions ; relecture indépendante faite.

## 0.263.0 — 2026-12-26 — Vocabulaire B2 espagnol, lots 4 à 6

- 8 packs B2 espagnols (santé, cuisine, mode, famille, logement, travail, justice, économie) : environ 210 mots et expressions ; relecture indépendante faite.

## 0.262.0 — 2026-12-26 — Scènes et histoires A2 en espagnol

- 12 scènes A2 de la session du jour et 4 histoires A2 (entretien, train jusqu’à Grenade, recherche d’appartement, match de football). Relecture indépendante (non native) faite.

## 0.261.0 — 2026-12-26 — L’espagnol devient disponible

- L’espagnol apparaît dans « Je veux apprendre » (Réglages et premier lancement) : packs A1-B2, monde espagnol, boss, coffres, scènes, histoires, test de niveau, fêtes, voix es-ES.
- Défis des alliés, réactions de Barza au feu de camp et carnet du Profil en espagnol (plus de roumain).
- Audit des langues : combinaisons fr/es et en/es.

## 0.260.0 — 2026-12-25 — Fêtes d’Espagne

- Calendrier des fêtes espagnol (11 fêtes d’Espagne + anniversaire et Ziua Barza), 13 packs de fête (culture, vocabulaire, expressions), skins pour les deux fêtes partagées, textes de fête (courts, grammaire, cartes postales). Relecture indépendante (non native) faite. L’espagnol reste masqué dans l’app.

## 0.259.0 — 2026-12-25

Espagnol (toujours caché dans les Réglages) : test de niveau A1 à B2 (48 questions : vocabulaire, grammaire, expressions, écoute), avec choix en anglais pour l'interface anglaise.

- Relecture indépendante (non native) : 4 corrections (distracteur ambigu, deux traductions)

## 0.258.0 — 2026-12-25

Espagnol (toujours caché dans les Réglages) : 18 scènes de la session du jour et 4 histoires A1 (Léo en Espagne), avec les six alliés.

- Relecture indépendante (non native) : 9 corrections sur les scènes (tu/vous, cohérence des lieux), 2 sur les histoires
- Tests : tests/jour-es et tests/histoires-es

## 0.257.0 — 2026-12-25

Monde espagnol (toujours caché dans les Réglages) : les six accessoires de Barza en boutique (haut-de-forme bleu, béret basque, suroît, éventail, cornet de churros, petite guitare), à 350 doblones chacun, tirés des maquettes figées.

## 0.256.0 — 2026-12-25

Page Social (maquettes validées) : nouvel onglet « Social » (trophée) dans la barre, qui passe à 6 onglets ; « Lire & parler » s’y appelle « Parler ».

- Amis : « Le nid » (cigognes au foulard de chacun, mots d’encouragement, défi à deux, invitation par code)
- Ligue : 6 rangs, groupes de 20, XP de la semaine, zones de promotion et de descente, animations (places gagnées ou perdues, montée, descente)
- Aperçu seulement : joueurs d’exemple, aucun compte ni envoi ; rien n’est ajouté à la sauvegarde (les comptes viendront avec la 1.1)

## 0.255.0 — 2026-12-25

Monde espagnol (toujours caché dans les Réglages) : coffres (azulejos, damasquiné, verbena), boîte de pimentón qui remplace le piment, médailles des 8 boss d'Apprendre (cadrage figé) et duel du jour contre ces 8 boss.

- Dessins tirés des maquettes figées par Léo (coffres, objet, trophées)
- Reste à brancher : accessoires de Barza (boutique), skins de fête, scènes, histoires, test de niveau, fêtes

## 0.254.0 — 2026-12-25

Espagnol : boss de grammaire jouables (8, un par ville) et 3 nouveaux packs A2 (routine avec les verbes pronominaux, possession, négation et indéfinis, 3 leçons et 18 exercices).

- Relecture indépendante (non native) : 12 corrections (formes du présent, traductions, consignes)
- Espagnol toujours caché dans les Réglages

## 0.253.0 — 2026-12-25

Monde espagnol (code, pas encore proposé dans les Réglages) : voyage de 8 étapes et 6 alliés (Carmen, Paco, Lola, Jordi, Nerea, Xoán), quête de 16 boss (8 boss de ville, 8 boss d’Apprendre) avec leurs répliques, 88 dessins (alliés et boss, 4 humeurs chacun) tirés des maquettes figées, choix du monde par la langue apprise.

- Relecture indépendante (non native) des répliques : 9 corrections ; les icônes de culture des étapes réutilisent provisoirement celles du monde anglais (à redessiner)
- Contrôles : voyage et quête espagnols dans check:content et tests/voyage-es

## 0.252.0 — 2026-12-25

Traductions anglaises du contenu relues par des agents relecteurs indépendants (non natifs) : 74 erreurs certaines et 495 améliorations corrigées (américain, faux sens, calques, mots roumains cités). Détail et doutes dans docs/relecture/en-traductions-ui.md. Le français est inchangé.

## 0.251.0 — 2026-12-25

Espagnol : quatre packs B2, Presse (futur de probabilité), Art (relatif et subjonctif), Sport (conditionnel passé) et Études supérieures (conjonctions et subjonctif), environ 125 éléments et 24 exercices. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 9 corrections (leçons, ids, consignes)

## 0.250.0 — 2026-12-25

Lire & parler en anglais : dix conversations guidées (A1 à B1), une par histoire anglaise. Les visites anglaises passent de deux à trois temps (lire, parler, écrire). La traduction française est masquée quand l'interface est en anglais.

- Relecture indépendante (non native) : 10 corrections de fautes « presque » ambiguës et d'une réplique incohérente

## 0.249.0 — 2026-12-25

Espagnol : quatre packs B2, Histoire (plus-que-parfait), Habitudes (périphrases verbales), Caractère (discours rapporté) et Géographie (pronoms relatifs), environ 120 éléments et 24 exercices. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 10 corrections (ids, traductions, exemples)

## 0.248.0 — 2026-12-25

Espagnol : quatre packs B2, Société (doute et négation), Science (voix passive), Affaires (phrases avec si) et Débat (aunque), environ 115 éléments et 24 exercices. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 9 corrections (leçons, exemples, réponses acceptées)

## 0.247.0 — 2026-12-25

Espagnol : quatre packs B1, Culture et traditions (« se » impersonnel), Environnement (subjonctif de volonté), Ville et directions (impératif et pronoms) et Goûts et sentiments (verbes comme gustar), environ 100 éléments et 24 exercices. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 8 corrections (ids, traductions)

## 0.246.0 — 2026-12-25

Espagnol : quatre packs B1, Carrière (futur simple), Voyager plus loin (conditionnel), Relations (pronoms compléments) et Argent et banque (por et para), environ 100 éléments et 24 exercices. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 6 corrections (formes, ids, exemples)

## 0.245.0 — 2026-12-25

Page « Abonnement » (Plus, Famille, Gratuit) et étiquette « Plus » violette, la même que l'étiquette « IA » de l'accueil. La vente reste fermée : la page dit « Bientôt disponible », sans prix ni bouton.

- Accueil : le bouton « Plus » prend la place du profil en haut à droite ; Profil devient le 5e onglet de la barre du bas
- Parcours prêt mais caché (drapeau `PLUS_OUVERT`) : rappel de fin d'essai (2 ou 3 jours avant), comparaison Gratuit / Plus, choix de l'abonnement avec prix, animation « Bienvenue dans Plus »
- L'achat dans le store est un point d'accroche (`acheter()` dans `engine/abonnement.ts`), à brancher plus tard


## 0.244.0 — 2026-12-25

Espagnol : quatre packs B1, Santé (impératif tú), Opinions (indicatif ou subjonctif), Médias et technologie (imparfait) et Souvenirs et récits (passé et imparfait), environ 130 éléments et 24 exercices. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 12 corrections (formes du présent, exemples)

## 0.243.0 — 2026-12-25

Corrections : flèche et animation Braise sur « Commencer » de la tuile Préparer mon examen ; pictos de Réviser, Apprendre et Lire & parler en couleurs différentes ; la feuille du gel de série propose « Geler ma série » à partir des gels en réserve (plus d'achat direct, un lien vers la boutique s'il n'y en a plus) ; interrupteurs et curseur des Réglages redessinés (bouton rond centré, curseur lisible).


## 0.242.0 — 2026-12-25

Espagnol : quatre packs A2, Loisirs (passé régulier), Voyage (futur proche), Émotions (ser et estar) et Administration (impératif poli), environ 130 éléments et 24 exercices. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 8 corrections (formes, exemples, leçons)

## 0.241.0 — 2026-12-25

Espagnol : deux packs A2, Logement et quartier (leçon comparatif) et Achats et magasins (leçon quantité), 75 éléments et 12 exercices. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 5 corrections (id d'exercices, traductions, catégories)

## 0.240.0 — 2026-12-25

Espagnol : deux packs A2, Travail et métiers (leçon présent des verbes réguliers) et Études et école (leçon passé composé), 80 éléments et 12 exercices. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : consignes d'exercices précisées, leçon du passé composé clarifiée

## 0.239.0 — 2026-12-25

Espagnol : quatre packs A1, Corps et santé (leçon « doler »), Météo et saisons (leçon « hace, llueve »), Vêtements et couleurs (leçon sur l'accord de l'adjectif) et Transports et voyage (leçon « ir »), environ 190 mots et expressions d'Espagne et 24 exercices. L'espagnol a maintenant ses 11 packs A1. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 30 corrections appliquées ; aller-retour de traduction : 0 écart

## 0.238.0 — 2026-12-25

Espagnol : trois packs A1, Maison (leçon « hay »), Verbes de base (leçon « poder ») et Lieux et directions (leçon « estar »), environ 150 mots et expressions d'Espagne et 18 exercices. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 19 corrections appliquées ; aller-retour de traduction : 0 écart

## 0.237.0 — 2026-12-25

Espagnol : pack A1 Nombres, jours et heure (66 mots et expressions d'Espagne, leçon « l'heure : es la una, son las dos », 6 exercices). Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 10 corrections appliquées ; aller-retour de traduction : 0 écart

## 0.236.0 — 2026-12-25

Espagnol : pack A1 Nourriture (49 mots et expressions d'Espagne, leçon « gustar : me gusta, me gustan », 6 exercices). Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 11 corrections appliquées ; aller-retour de traduction : 0 écart

## 0.235.0 — 2026-12-25

Les visites de Lire & parler ont toutes leurs trois temps : sept nouvelles conversations roumaines guidées (10 échanges chacune, trois réponses : juste, presque, faux), une par histoire. Lilia au marché, Nea Nicu dans la rutieră et sur la route de Soroca, le nașul au pețit et à la nuntă, Tania à la cafea, Andrei aux vendanges.

- Relues par une passe indépendante de roumain (pas de natif) : corrigées sur le naturel des réponses, les pièges des réponses « presque » et les notes
- Les visites en anglais restent à deux temps (lire, écrire) : pas de conversation dans cette langue

Espagnol : pack A1 Famille (50 mots et expressions d'Espagne, leçon « tener au présent », 6 exercices). Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 9 corrections appliquées ; aller-retour de traduction : 0 écart

## 0.233.0 — 2026-12-25

Lire & parler, « la visite en trois temps » (choisi par Léo). La page propose une visite à la fois : lire l'histoire, parler avec le même personnage, puis écrire un texte sur le même sujet. Le bouton rouge est toujours la suite. Les visites suivantes et celles déjà faites sont à portée de pouce ; « Toutes les histoires » et « Mon journal » restent à un tap.

- Seule l'histoire de Bunica a une conversation pour l'instant : les autres visites ont deux temps (lire, écrire), et l'anglais aussi. Les six autres conversations roumaines viendront dans une prochaine version
- Chaque histoire roumaine a son sujet de journal (le journal ouvre `nouveau~sujet`) ; les autres histoires utilisent « Raconte l'histoire »
- Une visite est finie quand l'histoire est lue, la conversation faite (s'il y en a une) et un texte écrit ; on peut choisir une autre visite à tout moment, rien n'est bloqué
- Les tuiles « bientôt » (Jeux de rôle, Culture) quittent la page

Contenu anglais, lot 10 : les 15 fêtes roumaines (texte de la fête, mots, phrases et exemples), le calendrier des fêtes et les 45 skins de fête ont une version anglaise. Avec une interface en anglais, ils s'affichent en anglais ; le français reste inchangé. Les 15 packs de fête passent à la version suivante pour que les installations existantes reçoivent la traduction.

## 0.232.0 — 2026-12-25

Apprendre, « deux portes » (choisi par Léo). La page ne montre plus que deux cartes, Grammaire et Conjugaison, chacune avec sa progression et son bouton (reprendre la leçon, s'entraîner au verbe du jour), puis trois raccourcis (mémo des tableaux, jeux de conjugaison, tous les verbes). Derrière la porte Grammaire : la leçon du jour en carte rouge et le programme par thèmes, le thème en cours ouvert avec ses leçons et son défi. Derrière la porte Conjugaison : le verbe du jour, les 7 temps de base avec leur avancement, les temps avancés, le boss, les jeux et tous les verbes.

- Les couples verbe + temps à revoir ne sont plus ici : ils sont dans Réviser (onglet Verbes, v0.228.0)
- Sans verbes dans la langue apprise (anglais), la porte Conjugaison disparaît
- « Verbe solide » = verbe dont le présent est maîtrisé ; l'avancement d'un temps = verbes dont ce temps est maîtrisé
- L'escalier à 3 marches, son anneau et l'écran « bientôt » sont retirés (plus utilisés)

## 0.231.0 — 2026-12-25

Contenu anglais, lot 9 : la quête de Barza (étapes, défis, réactions des gardiens), les 78 objectifs CECR « je peux… » et les fiches des temps de conjugaison (formation, emplois, exemples, scènes, étapes et tests) ont une version anglaise. Avec une interface en anglais, ils s'affichent en anglais ; le français reste inchangé.

## 0.230.0 — 2026-12-25

Contenu anglais, lot 8 : les marches roumaines (grammaire et conjugaison pas à pas de la session du jour) ont une version anglaise : titres, idées, exemples, astuces, explications, exercices et justifications. Avec une interface en anglais, elles s'affichent en anglais ; le français reste inchangé.

## 0.229.0 — 2026-12-25

Contenu anglais, lot 7 : les scènes de la session du jour (4 fichiers) et les 8 histoires roumaines ont une version anglaise : répliques, lieux, mots à retenir, questions, notes et titres. Avec une interface en anglais, elles s'affichent en anglais ; le français reste inchangé. Les contenus chargés au démarrage (scènes, histoires, et ceux à venir) suivent maintenant une copie locale de la langue d'interface : la première ouverture après la mise à jour recharge l'appli une fois, comme pour la langue apprise.

## 0.228.0 — 2026-12-25

Réviser, « le paquet de cartes » (choisi par Léo). La page montre un seul paquet à la fois, avec des onglets Mots, Leçon et Verbes (seulement ceux où il y a quelque chose à revoir), la carte du dessus et un bouton. Les verbes à revoir arrivent enfin dans Réviser. Le maître cigogne de l'école présente la page, avec sa bulle (en roumain, anglais ou espagnol selon la langue apprise, traduite dans la langue de l'interface) ; quand tout est revu, il est fier et la page montre la mémoire (solides, en cours, à découvrir) et la prévision de demain.

- Mêmes chiffres partout : la tuile « À revoir » de l'accueil compte les mots dus et la durée suit la même règle que Réviser (`reviewTotals`) ; elle ouvre une session des seules cartes à revoir (`#/reviser/revoir`), les nouvelles ont leur session (`#/reviser/nouveaux`)
- Icônes de la page au trait, comme la tuile « À revoir » de l'accueil
- L'escalier à 3 marches et l'anneau quittent Réviser (ils restent dans Apprendre pour l'instant)
- Limite : la carte se retourne dans la session, pas sur la page

## 0.227.1 — 2026-12-25

Nouvelle musique d'ouverture, « Le bec de Barza » : trois plis au țambal, Barza claque du bec, puis un accord grave. L'ancienne finissait sur la même clochette aiguë que le salut « Bună ziua » de l'accueil, qui ne change pas.

## 0.227.0 — 2026-12-25

Contenu anglais, lot 6 : les mots, phrases et exemples des packs roumains (famille et quotidien, mots des histoires, 60 verbes et leurs exercices, exercices de grammaire) ont une version anglaise. Avec une interface en anglais, les cartes de révision, les quiz et les exercices montrent des traductions anglaises ; le français reste inchangé pour les autres langues. Le moteur remplace le champ `fr` par `en` quand il existe, au chargement des packs (`withEnglishGlosses`). Correctif important : les packs dont le contenu anglais avait été ajouté sans changer de version (lots 1 à 5) ne se mettaient pas à jour chez les personnes qui avaient déjà l'appli ; les 58 packs concernés ont maintenant une nouvelle version.

## 0.226.0 — 2026-12-25

Priorités de l'apprenant. Après le bilan du test, une page demande ce qu'il veut travailler (compréhension écrite et orale, expression écrite et orale, grammaire, conjugaison, vocabulaire, « Tout travailler »), modifiable ensuite dans les Réglages. La session du jour donne environ les deux tiers de ses exercices à ces choix ; les révisions et le reste continuent. Rien de coché : la session ne change pas.

- Grammaire et conjugaison entrent dans la session (leçon où il y a des erreurs, temps le plus raté de la semaine)
- Expression orale : choix gardé pour la formule Plus, sans effet aujourd'hui
- La conjugaison n'a pas encore de contenu en anglais : cocher cette case n'y change rien
- « Tes raisons d'apprendre » orientent aussi le vocabulaire de la session du jour : scènes et mots nouveaux des thèmes correspondants servis en premier, sans sauter de niveau.
- La page de série s'affiche après le premier test de niveau terminé, y compris pour un apprenant qui avait déjà commencé ou après un changement de langue.
- Accueil : un drapeau pour chaque langue apprise (plus de « EN » écrit).
- Chiffres de « En une semaine » redessinés, et mentions retirées sous « Expression orale » et « Conjugaison ».

## 0.225.0 — 2026-12-25

Contenu anglais, lot 5 : le test de niveau a une version pour l'interface en anglais. Les choix du test d'anglais (vocabulaire, expressions, écoute) sont rédigés en anglais, sous forme de définitions et de paraphrases, au lieu d'être des traductions françaises ; les choix et phrases d'aide du test de roumain ont aussi une version anglaise. Les autres langues d'interface gardent les choix français. Correction : la version du `package.json` n'avait pas suivi la 0.224.0.

## 0.224.0 — 2026-12-25

Contenu anglais, lot 4 : le corps (« À retenir ») des 64 leçons a une version `en`. Les 10 leçons roumaines ont aussi leurs pas à pas (35 étapes et petits tests), leur mini-scène (10 scènes), leurs exemples et les 30 termes du glossaire en anglais. Les traductions des exemples et des répliques passent par `gloss()` : un champ `en` en frère de `fr`, ajouté au schéma. Restent : réponses du test de niveau, gloses des mots et phrases.

## 0.223.0 — 2026-12-25

« Préparer mon examen » : on choisit le sujet de son cours et la date de l'examen, et la session du jour devient violette et se concentre dessus (la notion, des exercices, un défi ; contrôle blanc la veille). La progression normale est mise en pause puis reprend au même endroit ; l'XP compte toujours. Accès par une pastille violette et une tuile en bas de l'accueil. Après l'examen, l'app demande comment il s'est passé. Sujets disponibles : le prétérit anglais (8 leçons, 141 exercices) et, en roumain, les thèmes de grammaire déjà dans Apprendre. Plusieurs sujets à la fois : bientôt, avec la formule Plus.

## 0.222.0 — 2026-12-25

Contenu anglais, lot 3 : « L'idée » et « Le piège » des 64 leçons (anglais et roumain) ont une version `en`, sans renvoi au français dans les leçons d'anglais. Restent : corps des leçons, pas à pas, scènes, réponses du test de niveau, gloses.

## 0.221.0 — 2026-12-25

Les films de « Ta route » : un court film par ville, avec les sons de l'appli, où Barza suit la trace de Cocor, et un neuvième pour les retrouvailles. Le premier passe à la toute première visite de « Ta route », les autres quand on y revient après l'ouverture d'une ville (XP et super boss), un seul par visite et toujours dans l'ordre. Sur l'accueil, la tuile du voyage l'annonce avec l'étiquette « Nouvelle ville » (ou « Nouvelle histoire »), qui rebondit doucement trois fois. Le film remplace la page « Nouvelle étape », qui ne s'ouvre plus toute seule : le coffre, le sac et l'allié arrivent à la fin du film. Hors connexion, si les images ne sont pas encore là, l'ancienne page prend le relais et le film attend la prochaine visite.

- Mêmes images pour toutes les langues : seuls les bulles et les noms changent (roumain et anglais prêts)
- « L'histoire » sur l'île de chaque ville et sur la page de chaque étape, pour revoir son film ; « Passer » pendant le film ; animations réduites : dernière image seulement
- Images hors du précache (2 à 6 Mo par film), préparées d'avance quand un film attend, puis gardées pour les revoir sans réseau

## 0.220.0 — 2026-12-25

Contenu anglais, lot 2 : les 423 explications de corrections (426 exercices, anglais et roumain) ont une version `en`, affichée quand l'interface est en anglais. Restent : textes des leçons, réponses du test de niveau, gloses.

## 0.218.0 — 2026-12-25

Premier lot de contenu anglais pour l'interface en anglais : les 64 titres de leçons (54 anglais, 10 roumains) et les 252 consignes d'exercices ont une version `en`. Quand l'interface est dans la langue apprise (anglais appris en anglais), la traduction française sous la phrase à compléter disparaît. Restent à traduire : textes des leçons, explications des corrections, réponses du test de niveau, gloses.

Réglages > Voix : pour l’anglais, l’espagnol, le français, l’allemand, l’italien et le roumain, on choisit d’abord l’accent (États-Unis, Royaume-Uni, Moldavie…, selon les voix du téléphone), puis la voix, avec des noms lisibles (« Voix 2 · féminine »). « Automatique » prend la première voix de l'accent choisi.

## 0.217.0 — 2026-12-25

« Ta route » refaite en « îles » : la ville en cours est une grande île de couleur où Barza t'attend avec ses étapes (coffre, boss, super boss) posées sur des socles et ses empreintes qui guident. Les villes finies sont de petites îles à rouvrir au toucher, la suivante est une île blanche « Ensuite », les autres restent en papier blanc avec leurs conditions. Une ville qui s'ouvre prend sa couleur depuis Barza (sobre si les animations sont réduites). Huit taches en haut pour changer de ville, barre du bas avec l'étape en cours, fiche d'étape au toucher. Le bouton « L'histoire » (films) et les fiches culture « bientôt » ne sont pas encore affichés.

## 0.216.0 — 2026-12-25

Fêtes du monde anglais : quand on apprend l'anglais, l'appli fête le Nouvel An, Burns Night, la Saint-Valentin, Pancake Day, la Saint-Patrick, Pâques, le 4 juillet, Halloween, Bonfire Night, Remembrance Day (sobre, sans musique ni confettis), Thanksgiving, Noël (carte de la troupe anglaise) et Boxing Day, avec leurs anniversaires. Chaque fête a son icône, ses couleurs, son vœu, son menu de fête (mots, grammaire, quiz) et 3 tenues de fête pour les objets (39 nouveaux dessins origami). Les fêtes roumaines ne s'affichent plus dans le monde anglais. Nouvelles règles de date : Pâques occidental, Pancake Day (Pâques moins 47 jours) et Thanksgiving (4e jeudi de novembre). 15 packs de mots et de culture, à relire par un natif.

## 0.215.0 — 2026-12-25

Écrans anglais corrigés après la passe du designer : guillemets de citation selon la langue (“ ” en anglais, plus de „), « Stage London » devient « London », « hits » au lieu de « lives » pour le boss, « Coming soon », « 5 min » aéré. La fiche d'un boss garde le bouton visible au-dessus de la barre d'onglets, le nom du boss fait le titre et son sujet le sous-titre, deux lignes de règles en moins. Un thème de grammaire liste tous les boss dont une leçon lui appartient (Grendel apparaît aussi dans « If and conditions »), le faux boss « bientôt » disparaît, et chaque boss est une vraie carte. Reste : le contenu (leçons, consignes, réponses du test) n'a pas de version anglaise.

Espagnol : premier pack, Salutations (49 mots et expressions d'Espagne, leçon « ser au présent », 6 exercices) et nouveaux thèmes de grammaire espagnols. Pas encore proposé dans les Réglages.

- Relecture indépendante (non native) : 9 corrections appliquées ; aller-retour de traduction : 0 écart

## 0.214.0 — 2026-12-24

Espagnol, socle (pas encore proposé dans les Réglages : aucun pack ni monde espagnol n'est branché). La monnaie du monde espagnol sera les doblones (choix de Léo). Barza a ses phrases en espagnol d'Espagne (salut, bulles, saisons), et les contrôles de contenu ont leurs lexiques espagnols.

## 0.213.1 — 2026-12-24

La promesse va deux fois plus vite : Barza demande de l'aide pour son frère après 5,6 s au lieu de 12 (rythme choisi par Léo parmi trois). Les bulles restent affichées, on peut finir de lire à la fin.

## 0.213.0 — 2026-12-23

Grammaire : l'écran d'un thème liste maintenant tous ses boss (avant, seulement le premier), et la page d'une leçon propose le boss dont la leçon fait partie du duel (le boss du même thème à défaut).

## 0.212.0 — 2026-12-23

Deux leçons d'anglais pour coller aux boss : « Possessifs : my, mine, Anna's » (A1, boss Brownie) et « Past perfect » (B1, boss Grendel), avec deux petits packs (A1 possessifs, B1 souvenirs : 22 mots et expressions, 16 exercices). Les boss les utilisent dans leur duel.

- Relecture indépendante (non native) : 7 corrections appliquées ; aller-retour de traduction : 0 sans retraduction

## 0.211.0 — 2026-12-23

Test de niveau en pause : la carte de l'accueil et la reprise ne comptent que les réponses du test de la langue apprise (un test d'anglais en pause ne se mélange plus au test de roumain).

## 0.210.0 — 2026-12-23

Niveau par langue : la migration reconnaît maintenant la langue d'un ancien résultat à ses traces (blocs mesurés, libellés des compétences fortes et faibles), donc un ancien B1 ou B2 passé en anglais est rangé sous l'anglais. Sans trace, un A1/A2 va à l'anglais, un autre niveau reste au roumain.

- Revue de code : fonction pure testée sur des résultats anglais et roumains

## 0.209.0 — 2026-12-24

Premier lancement : Vulpita accueille avant le test de niveau, et la page « Dans un mois, tu pourras… » devient une scène animée.

- Entrée du test : la page ne change pas, Vulpita salue, se présente, puis propose de voir où on en est (2 bulles). « C'est parti » est actif dès le début
- La promesse : Barza compte sur ses plumes, une bulle par avantage avec un dessin adapté (22 nouveaux pictos en papier plié), puis joint les ailes, plumes croisées, avec de grands yeux brillants : « Et m'aider à retrouver mon frère ! ». Toucher la scène l'accélère ; le bouton devient « S'engager »
- « Vulpita » s'écrit désormais sans ț partout dans l'appli, dans toutes les langues
- Test de niveau : le quitter juste après l'ouverture ne perd plus un test en pause
- Animations réduites : une image fixe et tous les textes ; sans réseau : l'ancienne image
- Revue designer, revue de code senior, relecture indépendante (non native) des 7 langues

## 0.208.0 — 2026-12-23

Niveau estimé par langue apprise : le test d'anglais n'écrase plus le niveau de roumain (`placementLangs`, le roumain garde `placement`). Les pages Niveau, Profil, Apprendre et Réglages lisent le niveau de la langue apprise. Migration à l'ouverture de la base et à l'import d'une sauvegarde : un ancien niveau A1/A2 (test anglais) passe sous l'anglais ; un ancien B1/B2 reste au roumain (indiscernable).

- Revue de code senior : pas de perte de données, 3 corrections appliquées (import de sauvegarde, tests d'ouverture et d'import)

## 0.207.0 — 2026-12-23

Test de niveau anglais : bloc d'écoute (12 phrases A1-B2 lues par la voix anglaise ; le bouton « Je ne peux pas écouter » et l'absence de voix l'écartent). Le test pose 10 questions réparties sur 4 blocs.

- Relecture indépendante (non native) : 3 corrections appliquées

## 0.206.0 — 2026-12-24

- Exercices où l'on parle à voix haute retirés (« Répète avec… » de la session du jour, « Répéter à voix haute » des histoires) : ils reviendront avec la formule payante.
- Dégel : la glace se brise sur la page « La flamme » elle-même (une seule page de série, plus deux à la suite).
- « Excellent » retrouve son son et ses confettis dans les marches de la session du jour et à la fin d'une vendange sans faute.
- Choix de réponse : quand un libellé est trop long pour tenir côte à côte, les boutons passent les uns sous les autres.
- Accueil : la flamme au milieu de la jauge d'XP n'est plus coupée.
- « Comprendre pourquoi » : protection contre le décalage de l'écran vers la gauche.
- Palier de série à l'ouverture : la flamme est en origami (fini le feu en pixels), les textes sont lisibles sur le thème clair. Revanche : deux restes de flammes en pixels retirés.

## 0.205.0 — 2026-12-23

12 scènes anglaises B1 (santé, opinions, médias, environnement, voyage, travail, relations, argent, récits) et 4 histoires anglaises B1 (rhume, débat, ville verte, nuit dans les bois). L anglais compte 38 scènes et 10 histoires.

- Relecture indépendante (non native) : 10 corrections sur les scènes, 7 sur les histoires

## 0.204.0 — 2026-12-24

Deux nouvelles scènes où Barza encourage, trois en tout (demande de Léo).

- « Le saut à l'élastique » : il tombe du haut de l'écran, pendu par les pattes, rebondit en vrille et nous encourage la tête en bas (« Tu tiens le bon bout ! »), puis l'élastique le remporte
- « Le drapeau d'arrivée » : il entre à reculons, une corde dans le bec, et tire le drapeau d'arrivée jusqu'à nous (« L'arrivée est juste là ! »)
- Les trois scènes passent dans un ordre tiré au hasard, puis un nouveau tour commence ; jamais deux fois la même de suite. L'ordre est gardé d'une étape et d'un jour à l'autre
- Vocabulaire, grammaire et conjugaison de la session du jour ont chacun leur encouragement ; le vocabulaire aussi avec l'objectif de 5 minutes, où il n'apparaissait pas
- Au clavier, la page d'encouragement ne laisse plus passer les touches vers la carte cachée dessous ; quitter pendant « Parler » ne fait plus perdre l'encouragement
- Bruitages propres à chaque scène, générés en code ; textes dans les 7 langues (relecture non native)

## 0.203.0 — 2026-12-24

Accueil en version « avec IA » (maquette validée, demande de Léo) : carte « Pour toi maintenant » (conversation avec Lilia) et « Ton niveau » par compétence. Ces deux blocs sont des vitrines : le bouton ne fait rien encore et les niveaux ne sont pas mesurés.

Nouvelle Vulpița en papier plié et nouvelle clairière animée (demande de Léo, maquette validée).

- Clairière refaite en 3D, en boucle de 12 s : Vulpița lance un grain de raisin et l'attrape. Quatre moments : aube, jour, soir, nuit. Jeu du jour fait : elle dort au terrier, l'étal est bâché
- Page du Jeu du jour : la scène remonte sous la croix. Même clairière sur les pages « regagner un cœur » (à la place des deux anciennes illustrations) et en fond de la vendange de la session
- Carte de l'accueil, Vendange, Marché, écrans de fin, test de niveau et médailles des jeux : nouvelle Vulpița, 4 humeurs
- Animations en pause hors écran et pendant le défilement ; image fixe si les animations sont réduites
- Anciens dessins retirés (4 Mo de fichiers), dont 4 illustrations qui ne servaient plus

## 0.202.0 — 2026-12-23

Deux restes du monde anglais :

- Barza répond en anglais quand on la touche (« You're tickling me! », « Look, a butterfly! »…) au lieu de phrases roumaines ; la traduction suit la langue de l'interface
- En fin de session, le bonus de l'objet piment s'appelle « Bonus moutarde » (« Mustard bonus ») en anglais, comme l'objet

## 0.201.0 — 2026-12-23

Boss de grammaire anglais jouables : les 8 boss d'Apprendre de la route anglaise (Kelpie, Afanc, Brownie, Knocker, Selkie, Green Man, Boggart, Grendel) ne sont plus « bientôt ».

- Chaque boss tire ses questions des leçons d'anglais les plus proches de sa notion (3 leçons au plus), avec ses répliques d'intro et de victoire en anglais ; mêmes écrans, écus et vies que les boss roumains
- Les boss comptent dans le chemin de la route, les coffres et les trophées comme ceux du roumain
- Test `tests/boss-en.test.ts` ; `lang` des écrans de boss suit la langue apprise

## 0.200.0 — 2026-12-23

Parcours d'entrée et test de niveau.

- Test de niveau : une seule salve de 10 questions, chacune choisie selon les réponses précédentes (plus de suite « affiner »), pour toutes les langues
- Une seule jauge continue, sans numéro de question ; la carte « test en pause » de l'accueil n'en affiche plus non plus
- Sans voix pour l'écoute, les 10 questions sont prises dans les autres blocs
- La barre d'étapes du premier lancement ne passe plus de 7 à 2 crans quand on touche « English » : l'anglais suit le même parcours que le roumain
- « Pourquoi apprends-tu cette langue ? » (évite « le anglais »)
- Le thème de base est l’Ivoire (clair). Qui a déjà un thème enregistré le garde (Profil → Vestiaire pour changer)

## 0.199.0 — 2026-12-23

- « Je ne peux pas écouter » et « Je ne peux pas parler » : phrase soulignée, sans cadre, placée sous le bouton d’action.

## 0.198.0 — 2026-12-23

- Session du jour : quitter en cours de route ne fait plus recommencer. On reprend à la même question, le même jour (l'accueil affiche « Reprendre là où tu t'es arrêté »).
- « Associe les paires » : explosion de chaque paire allégée (plus d'éclair plein écran ni de tremblement, gerbe plus petite et plus courte) pour enchaîner sur les autres mots.

## 0.197.0 — 2026-12-23

« Bravo ! » entre le test de niveau et son résultat (demande de Léo, animation validée en vidéo).

- Barza arrive en volant, fait un tour sur lui-même, puis nous félicite d'être allé au bout ; la bulle s'ouvre après 1,2 s, le bouton « Voir mon niveau » suit. Toucher l'écran passe le vol
- Au premier lancement comme en refaisant le test depuis le profil. Animations réduites : Barza est déjà là, bulle ouverte
- Sons générés en code : coups d'ailes, vent du tour, petite mélodie, claquement de bec (réglage « Sons »)
- 60 images (1,2 Mo) chargées après un test seulement, hors du cache hors-ligne : si elles n'arrivent pas en 3 s, le résultat s'affiche directement
- Textes : français et anglais branchés ; roumain, espagnol, allemand, italien et russe prêts (relecture non native)

## 0.196.0 — 2026-12-23

Grammaire anglaise rangée en 5 thèmes : les 50 leçons étaient toutes sous un thème intitulé « en ».

- Thèmes : bases, temps, si et conditions, comparer-compter-relier, passif-discours rapporté-formes (interface française et anglaise ; les autres langues retombent sur l'anglais)
- L'attribut `lang` des textes de la session du jour et des leçons suit la langue apprise (il était fixé sur le roumain)

## 0.195.0 — 2026-12-23

12 scènes anglaises A2 pour la session du jour (travail, logement, achats, loisirs, voyage, émotions), avec les alliés anglais. L'anglais compte maintenant 26 scènes.

- Relecture indépendante (non native) : 12 corrections appliquées (cohérence des scènes, temps verbes, traductions)

## 0.194.0 — 2026-12-23

Le niveau du test d'entrée en anglais (A1 à B2) ne choisit plus l'onglet de départ des objectifs CECR ni le niveau du profil : ces objectifs sont ceux du roumain, l'onglet reste B1 quand on apprend une autre langue.

## 0.193.0 — 2026-12-23

Anglais B2, lot 6 : 4 packs (cuisine, nature, histoire, véhicules ; ≈ 95 mots et expressions hors doublons). L'anglais passe 2 000 mots et expressions uniques (≈ 2 050).

- Leçons : faire faire (make, let, have, get), quantificateurs, futur dans le passé, renforcer une comparaison ; 24 exercices
- Relecture indépendante (non native), aller-retour de traduction à l'aveugle : 14 corrections appliquées (°F, « pass » américain, distracteurs ambigus, « C'était écrit »…)

## 0.192.0 — 2026-12-23

Page « Le retour » animée (validée par Léo, liste A : mots seuls).

- Après cinq jours d'absence ou plus, sur fond blanc : Barza est assis de dos, nous entend, se retourne ravi (« Content de te revoir ! »), puis sourit (« On reprend en douceur, avec des mots que tu connais déjà. »), montre cinq mots de la session douce et le bouton
- Un seul texte pour les trois durées d'absence ; jamais le nombre de jours manqués. Les mots sont ceux de la session douce, sans traduction, un seul sens par mot (`cartesFaciles` dédoublonné)
- Images de Barza (229, 2,7 Mo) hors du précache, gardées par le service worker après la première vue (une seule version) ; images illisibles : la page est sautée et reviendra à l'ouverture suivante
- Textes : français et anglais dans le catalogue ; roumain, espagnol, allemand, italien et russe prêts dans `src/i18n/<langue>/retour.ts` (relecture non native)
- Remplace l'ancienne scène du feu et les cinq plumes ; `scripts/film/paquet.py` sert aux deux scènes
- Musique « Retrouvailles » (țambal, clochettes, flûte ; choisie par Léo parmi trois) calée sur la scène : sursaut quand il nous entend, accord de joie au demi-tour, phrase sur « Content de te revoir ! », arpèges sur la deuxième bulle, une note par mot, clochettes sur le bouton. Suit le réglage « Sons » et le toucher qui saute une étape
- Tests `tests/retour.test.ts`, `cartesFaciles`

## 0.191.0 — 2026-12-23

Histoires anglaises (Lire & parler).

- 6 histoires A1-A2 (`histoires-en-1.json`) : nouvel ami, déjeuner chez Nan Peggy, boulangerie, train pour Sherwood, perdu en ville, projets de week-end ; mots touchables reliés aux packs anglais, 4 questions chacune
- L'onglet Lire & parler propose les histoires en anglais (la conversation « Chez Bunica » reste en roumain) ; `lang` des textes suit la langue apprise ; alliés anglais acceptés
- Relecture indépendante (non native) : 8 corrections appliquées
- Test `tests/histoires-en.test.ts`

## 0.190.0 — 2026-12-23

Barza encourage : plus de bruitages (demande de Léo).

- L'air qu'il déplace en roulant et un petit « ouille » à l'atterrissage, un « pop » quand sa bulle s'ouvre, un « boing » quand il bondit, un « fiou » quand il file
- Le volume de la culbute et de la course est relevé, au niveau de « Claque et élan »
- Toujours des sons générés en code ; l'interrupteur « Sons » les coupe tous, et fermer la page aussi (sauf « Claque et élan », très court, comme avant)

## 0.189.0 — 2026-12-23

Sons de la scène d'intro (demande de Léo).

- **Un bruitage discret par plan** : sifflement de la chute, coups sourds du choc et des deux rebonds, deux claquements de bec pour la douleur, deux notes qui montent pour la surprise, léger froissement à chaque bulle
- **Une mélodie d'accueil** en ré majeur, comme l'ouverture : elle commence à « Salut, moi c'est Barza ! », passe en mineur pour le frère égaré, marche tranquillement pendant l'explication et revient en fête pour « On s'entraîne ensemble ? ». Chaque phrase suit la durée de sa bulle, dans toutes les langues
- Toucher l'écran passe aussi les sons ; ils s'arrêtent en quittant la scène et suivent l'interrupteur « Sons ». Animations réduites : la mélodie seule. Dans un navigateur, le son n'est permis qu'après un premier toucher
- Plus aucun son de l'appli ne peut repartir pendant qu'elle est en arrière-plan

## 0.187.0 — 2026-12-23

Page « Objectif du jour atteint » animée (demande de Léo).

- **Barza fonce vers le ciel** : il se ramasse, décolle en flammes dans le vent, attrape une étoile, fait un tour sur lui-même puis la brandit dans un jeu de lumière (éclair, onde, rayons, confettis de papier) ; la bulle « Objectif atteint ! » s'ouvre à 2,6 s. Toucher l'écran passe directement à l'annonce
- En dessous, comme avant : l'XP du jour (qui monte), « Objectif du jour : 200 XP · série validée » et le gain en lei. La jauge à 20 cases est retirée
- Bulle et textes dans les 7 langues (français et anglais actifs, les cinq autres écrits et relus par une passe indépendante, non native)
- Nouveau son « Étoile ! » : bruit de réacteur qui monte pendant l'envol, gerbe de clochettes magique quand il brandit l'étoile, fanfare victorieuse en ré majeur ; vibration à l'instant de la prise ; animations réduites : la pose finale, sans mouvement
- Images (2,3 Mo, `.pack`) dans le cache hors-ligne : la page revient chaque jour. Fond blanc dans tous les thèmes

## 0.186.0 — 2026-12-23

Barza encourage : une nouvelle scène aux trois quarts d'une session (demande de Léo), au niveau de la scène d'intro.

- **Le roulé-boulé** : sur fond blanc, Barza arrive de la gauche en roulant, atterrit sur les fesses, se tourne aussitôt vers nous et dit « Allez, encore un peu ! », puis bondit et repart en courant par la droite. Une plume retombe derrière lui. Environ 5 secondes
- La bulle est seulement dans la langue de l'interface. Textes en français et en anglais ; roumain, espagnol, allemand, italien et russe écrits et relus (passe indépendante, non native), prêts pour l'ouverture de ces langues
- « Plus que 3 questions », la jauge et le bouton sont gardés ; la jauge brille (dégradé, lueur, reflet qui passe) et le drapeau d'arrivée devient une pastille au bout de la jauge. On peut toujours continuer sans attendre la fin
- Deux sons générés en code : la culbute, puis les petits pas quand il détale. « Claque et élan » reste, calé sur la bulle
- Images gardées hors connexion. Animations réduites : Barza est déjà là, l'aile levée, avec sa bulle
- Le lecteur d'images et la bulle de l'intro sont partagés entre les deux scènes (`src/ui/film/`)

## 0.185.0 — 2026-12-23

Scènes de la session du jour en anglais (A1).

- 14 scènes (`scenes-en-1.json`) : salutations, famille, nourriture ; 5 éléments par scène, alliés anglais (Nan Peggy, Olly, Rosie, Dev, Morwenna, Hamish)
- Les scènes se chargent selon la langue du monde (`scenesOfLang`) ; roumain inchangé (38 scènes) ; les contrôles des scènes acceptent les alliés anglais
- Relecture indépendante (non native) faite : 9 corrections appliquées (contexte de la scène des langues, traductions, tutoiement)
- Test `tests/jour-en.test.ts`

## 0.184.0 — 2026-12-23

Test de niveau en anglais (A1 à B2) dans le parcours d'entrée.

- Nouveau test `test-positionnement.en.json` : 36 questions (vocabulaire, grammaire, expressions), 3 par niveau et par bloc ; même règle adaptative (12 questions, la suite seulement sur un profil au-dessus du plancher)
- Le moteur (`placement.ts`) accepte A1 à C1 : le test roumain (B1 à C1) donne les mêmes niveaux, paliers et jauges qu'avant (tests inchangés)
- Parcours d'entrée en anglais : langue, rythme, puis test, puis résultat ; niveau ressenti anglais A1 à B2
- Limites : un seul `profile.placement` pour toutes les langues ; pas de bloc d'écoute en anglais ; relecture indépendante du test faite (non native)

## 0.183.0 — 2026-12-23

Scène d'intro du premier lancement, juste avant le choix de la langue (demande de Léo).

- **Barza tombe dans l'appli** : il atterrit sur les fesses, rebondit, se frotte de l'aile (bulle avec deux éclairs rouges, comprise dans toutes les langues), nous découvre, puis se présente en quatre bulles et propose de s'entraîner ensemble
- Jouée une seule fois ; toucher l'écran passe à la bulle suivante. La durée de chaque bulle suit la longueur du texte traduit
- Dialogue en français et en anglais, les deux langues d'interface d'aujourd'hui ; roumain, espagnol, allemand, italien et russe écrits et relus (passe indépendante, non native), prêts pour l'ouverture de ces langues
- Images (2 Mo) chargées au premier lancement seulement, hors du cache hors-ligne ; si elles n'arrivent pas, on passe au choix de la langue. Animations réduites : Barza est déjà assis, seules les bulles se suivent

## 0.182.0 — 2026-12-23

Anglais B2, lot 5 : 4 packs (humour, politique et histoire, énergie et environnement, sport ; ≈ 110 mots et expressions hors doublons).

- Leçons : so / such, subjonctif (suggest that he take), unless / as long as / provided that, propositions participiales ; 24 exercices
- Contrôles : check:content, aller-retour de traduction à l'aveugle, relecture indépendante (non native) par pack, corrections appliquées
- Les mots déjà présents dans un pack précédent ne sont pas répétés

## 0.181.0 — 2026-12-23

La chasse des cigognes redessinée avec le nouveau Barza (accueil, crépuscules de printemps et d'été).

- **Barza** : celui de la scène du feu, debout dans l'eau. Il observe les adultes, trempe son bec, s'ébroue, sursaute quand le poisson retombe et bat des ailes devant la prise
- **Troupe** : sept adultes en papier plié, vraies réflexions dans l'eau, demi-soleil et horizon dégagé conservés
- Boucle de 12 s en transform et opacity seulement ; zone tactile de Barza recalée ; réglage « réduire les animations » respecté. Images de la scène : ≈ 715 Ko (350 Ko avant), gardées hors connexion

## 0.180.0 — 2026-12-23

Anglais B2, lot 4 : 4 packs (technologie, économie, verbes à particule, tourisme ; ≈ 120 mots et expressions hors doublons).

- Leçons : passif d'opinion (be said to), « the more … the more », verbes à particule, used to / be used to / get used to ; 24 exercices
- Contrôles : check:content, aller-retour de traduction à l'aveugle, relecture indépendante (non native) par pack, corrections appliquées
- Les mots déjà présents dans un pack précédent ne sont pas répétés

## 0.179.0 — 2026-12-23

Un nouveau Barza au coin du feu, dans toutes les saisons.

- Le feu de l'accueil a maintenant une scène pour chaque saison et chaque moment : aube, jour, crépuscule et nuit, soit 16 scènes : 9 nouvelles et 7 refaites (avant, seul l'hiver suivait l'heure). Barza est assis contre le noyer, les pattes vers le feu, vu de trois quarts face. Sa tête reste ronde mais en grands pans de papier, sans l'effet « balle de golf », et la lueur du feu se pose sur lui
- Nouvelle boucle de 12 secondes : il lève une patte vers le feu, reçoit de la neige, une fleur ou une feuille sur la huppe, s'ébroue, tend les ailes quand le feu monte, puis se laisse aller contre le tronc
- La zone tactile de Barza suit sa nouvelle place ; avec les animations réduites, la scène reste sur sa pose calme

## 0.178.0 — 2026-12-23

Accueil : les étangs et la plage refaits avec le nouveau Barza (celui de la scène du feu), debout sur une patte, face à l'eau, ailes repliées.

- **Quatre décors, de jour et de nuit** : étang d'automne (canard, feuille qui se pose sur la tête), étang sous la pluie (cygne), étang gelé (cygne qui se débat dans la glace) et plage (vague, crabe, coquillages), en boucle de 12 secondes
- L'étang sous la pluie a maintenant sa version de nuit : il tourne avec le feu les nuits de printemps
- Les anciens dessins SVG de ces scènes sont retirés ; toutes les scènes de l'accueil sont en calques WebP

## 0.177.0 — 2026-12-23

Anglais B2, lot 3 : 4 packs (presse, santé et mode de vie, droit, arts ; ≈ 117 mots et expressions hors doublons).

- Leçons : inversion après adverbe négatif, futur antérieur et continu, conditionnels mixtes, phrases de mise en valeur ; 24 exercices
- Contrôles : check:content, aller-retour de traduction à l'aveugle, relecture indépendante (non native) par pack, corrections appliquées
- Les mots déjà présents dans un pack précédent ne sont pas répétés

## 0.176.0 — 2026-12-23

Barza de profil redessinée en volume, comme dans les scènes du feu.

- **Barza** : les 7 humeurs viennent maintenant d'un modèle en volume (tête et corps en grands pans bombés, foulard plissé, aile en coque, une patte levée). Foulard rouge dans toutes les postures et toutes les langues : le foulard anglais disparaît
- **Partout où elle est de profil** : sessions, profil, vestiaire, pages plein écran, fêtes, carte postale, page « De retour au nid ». Les 19 accessoires sont recalés ; les coiffes cachent la huppe, les lunettes sont dessinées de profil. Barza cligne des yeux, et son aile bat depuis l'épaule quand elle fête
- **Ouverture de l'app « Le pli »** (choisie le 2026-12-19) : une feuille se plie en quatre, devient Barza dans une salve de confettis, puis le salut du moment et sa traduction ; froissements de papier, țambal et clochettes. Elle remplace « Point de croix »
- **Icônes** : Barza découpée dans du papier crème sur un fond rouge plié (PWA, Android, iOS, pastille de notification). Nouveaux noms de fichiers, pour que le téléphone voie le changement

## 0.175.0 — 2026-12-23

Anglais B2, lot 2 : 4 packs (≈ 170 mots et expressions nouveaux, hors doublons des packs précédents).

- **Études supérieures** (verbe + -ing ou to), **Personnalité et sentiments** (wish, if only), **Vie urbaine et logement** (have/get something done), **Écrire un texte structuré** (although, despite, whereas) : 4 leçons, 24 exercices
- Contrôles : check:content, check:frequence, aller-retour de traduction à l'aveugle, relecture indépendante (non native) par pack, corrections appliquées (anglais américain : Sincerely, To Whom It May Concern, just like her)
- Les mots déjà présents dans un pack précédent ne sont pas répétés

## 0.174.0 — 2026-12-23

Quitter le test de niveau et le reprendre plus tard (parcours d'entrée, écrans 11 et 16).

- La croix du test ouvre « Quitter le test ? » : « Continuer le test » ou « Quitter et reprendre plus tard » ; les réponses sont gardées (`profile.testEnPause`) et le test reprend à la première question sans réponse
- Accueil : carte « Test de niveau en pause · Question n sur 12 · environ 3 min » avec « Reprendre le test », jusqu'à la fin du test
- Un test déjà avancé au-delà du cœur garde son score à la sortie (comportement inchangé)

## 0.172.0 — 2026-12-23

L'école des cigognes redessinée, avec le Barza de la nouvelle scène du feu.

- **Scène de l'école** (printemps, en journée) : Barza, les trois élèves, le maître, la forêt et le papillon sont refaits en papier plié plus fin
- Le papillon se pose maintenant sur une marguerite ; Barza tourne la tête en douceur pour le regarder, puis revient au tableau. Le maître ne bouge que son bâton
- Poids des images équivalent à avant ; pose fixe si les animations sont réduites

## 0.171.0 — 2026-12-23

Série validée juste après le test d'entrée.

- À la fin du premier test d'un nouvel apprenant, on crédite l'équivalent en temps actif de la moitié du temps prévu aujourd'hui (`profile.creditTest`, écrit une fois) : la série du jour est validée et la page de série s'ouvre ensuite, sans rien annoncer comme cadeau
- Le crédit s'ajoute au temps actif du jour (`activeSecondsPerDay`) ; l'historique, les cartes et les séries existantes ne sont pas touchés ; rien pour un apprenant qui a déjà de la progression

## 0.170.0 — 2026-12-23

Écran « Ton niveau de départ » refait (parcours d'entrée, écran 13).

- Le résultat du test affiche le niveau en grand, sa description, la case « Tu estimais … / Mesuré … » (d'après le niveau ressenti) et une jauge « jaune feu » par compétence mesurée (vocabulaire, grammaire, conjugaison, écoute)
- `PlacementResult.blocs` : niveau mesuré par bloc (mêmes seuils que le niveau global, « A2 » sous le plancher B1 du test) ; champ facultatif, aucun résultat déjà enregistré n'est touché
- Écrit et oral ne sont pas affichés : le test ne les mesure pas

## 0.168.0 — 2026-12-23

Accueil : scène des lavandes refaite avec le nouveau Barza.

- **Champ de lavandes** (été, en journée) : Barza a l'aspect de la nouvelle scène du feu (tête à grands pans de papier, écharpe plissée), debout et de profil. Lavandes, terre, puits et village refaits dans le même rendu ; cadrage, ciel, soleil et nuages inchangés
- Boucle de 12 s refaite : elle plonge le bec dans la lavande, éternue les yeux plissés, s'ébroue, puis le papillon se pose sur son bec
- Même poids d’images (185 Ko) et même charge mesurée que la scène précédente

## 0.167.0 — 2026-12-23

Choix de la voix pour chaque langue apprise.

- **Réglages > Voix** : une ligne par langue apprise (roumain, anglais) ; la feuille liste les voix de l'appareil, lit une phrase d'essai dans la langue et garde le choix (`settings.voices`, déjà lu par la synthèse vocale). Sans voix pour la langue, aide d'installation sur Android et bouton « Réessayer »
- `voicesOfLang(lang)` remplace la recherche réservée au roumain (`romanianVoices` reste pour le test de niveau)
- Le curseur du volume des Réglages passe au vert (le rouge reste réservé au bouton principal)

## 0.166.0 — 2026-12-23

Anglais : premiers packs B2.

- **Société et vie publique** (discours rapporté), **Sciences et technologie** (troisième conditionnel), **Entreprise et économie** (propositions relatives) et **Débattre et argumenter** (modaux au passé) : 1 leçon et 6 exercices chacun, mots déjà présents dans un pack précédent retirés
- Relecture indépendante et aller-retour de traduction faits pour chaque pack, corrections appliquées (réponses alternatives acceptées dans les exercices)
- L'anglais compte 33 packs : environ 1 440 mots et expressions différents

## 0.165.0 — 2026-12-23

Anglais : quatre autres packs B1, le niveau B1 atteint son volume cible.

- **Relations et caractère** (comparatif et superlatif), **Argent et banque** (second conditionnel), **Culture et traditions** (passif) et **Raconter une histoire** (prétérit et « past continuous ») : 1 leçon et 6 exercices chacun, mots déjà présents dans un pack précédent retirés
- Relecture indépendante et aller-retour de traduction faits pour chaque pack, corrections appliquées
- L'anglais compte 29 packs : environ 1 250 mots et expressions différents (A1 550, A2 380, B1 400)

## 0.164.0 — 2026-12-23

Anglais : quatre packs B1 de plus.

- **Médias et technologie** (passif simple), **Environnement et nature** (much / many), **Voyager : imprévus et séjours** (« present perfect » avec ever, never, already, yet, just) et **Carrière et entreprise** (prétérit ou « present perfect ») : entre 23 et 47 éléments chacun (les mots déjà présents dans un pack précédent sont retirés pour ne pas créer de cartes en double), 1 leçon et 6 exercices
- Relecture indépendante et aller-retour de traduction faits pour chaque pack, corrections appliquées
- L'anglais compte 25 packs, environ 1 250 mots et expressions différents

## 0.163.0 — 2026-12-23

Parcours d'entrée refait (planche parcours4) : langue, niveau ressenti, raisons, encouragement, rythme, chiffres, promesse, puis le test.

- **Écrans** : niveau ressenti (5 choix) et raisons d'apprendre (plusieurs, avec pictos origami sur fonds de couleurs différentes) ; Barza accuse réception (3 phrases par raison, phrases dédiées pour 5 paires, modèle pour les autres) ; rythme 5/10/15/30 min ; « En une semaine » avec les chiffres du moteur (mots nouveaux, scènes, phrases dites à voix haute) ; promesse « Dans un mois, tu pourras… » selon les raisons et le niveau ressenti, avec le frère de Barza
- **Test** : il commence par le niveau ressenti et préfère, à niveau égal, une question d'une raison choisie ; écran d'entrée avec Vulpița ; une barre verte par question ; réponse choisie encadrée d'encre ; écran « Tu t'en sors bien ! » avant la suite
- Les anciennes étapes voix, objectif en XP et sauvegarde disparaissent du premier lancement (voix et sauvegarde restent dans Réglages) ; le stockage durable est demandé sans bruit
- Sélection verte sur les tuiles de langue ; `profile.ressenti` et `profile.raisons` enregistrés (sans migration)

## 0.162.0 — 2026-12-23

Anglais : deuxième pack B1.

- **Donner son avis** (B1) : 41 mots et 10 expressions (opinion, accord, désaccord, connecteurs), une leçon sur le premier conditionnel (if + présent, will), 6 exercices. Relecture indépendante et aller-retour de traduction faits, corrections appliquées
- L'anglais compte 21 packs, environ 1 080 éléments

## 0.161.0 — 2026-12-23

Un seul test de niveau, adaptatif.

- **Test de niveau** : plus de choix entre test rapide et test complet (retiré après un benchmark des concurrents — aucun ne fait poser ce choix). Un seul test : il pose toujours le cœur (12 questions, une par niveau et par bloc), puis continue sur les 16 questions restantes seulement si le profil est avancé ou ambigu et pas un sans-faute ; sinon il s'arrête là. Lien « Je débute » toujours disponible
- Pendant la suite, l'écran ne réaffiche plus « Bloc 1 sur 8 » : titre de bloc nu + compteur relatif à la phase (n/12 puis n/16 max), et un écran « On continue un peu » (cigogne) prévient une seule fois avant d'enchaîner, sans surprise
- Quitter en pleine suite garde le score déjà acquis (le cœur complet suffit à un résultat fiable) au lieu de tout jeter
- Points moteur prêts pour l'écran « niveau ressenti + raisons d'apprendre » (maquette dans un autre fil) : le ressenti choisit l'ordre de départ du cœur par bloc, les raisons orientent la question retenue à thème égal (28 questions taguées) ; aucun des deux ne change le nombre de questions ni la règle d'arrêt
- Le bonus d'XP de bienvenue après le test (`testBonusXp`/`grantTestBonus`) est retiré : la série se valide désormais au temps actif (depuis le 23 décembre), un bonus d'XP ne validerait donc plus rien. La page de série validée après le test reste à faire, sans rien stocker de plus (fil « Maquetter les tests de niveau »)

## 0.160.0

Barza lance le défi quand les deuxièmes essais commencent.

- À partir de 2 exercices à reprendre, une page pleine annonce la reprise : Barza, le nombre en ocre, la rangée de crans de la jauge qui suit, et « On y va ». Elle se ferme en touchant l'écran (option D1 validée par Léo)
- Elle prend la place de l'encouragement des trois quarts dans la même marche : deux pages pleines à une minute d'intervalle se gêneraient
- Revue UX/UI : les crans de la page suivent la même grammaire que la jauge (le premier en cours, les autres à venir) ; couleurs figées comme sur la page d'encouragement, car un fond sombre en dur avec des couleurs de thème devient illisible en thème clair ; ton et son revus, la page arrive juste après une série d'erreurs

## 0.159.0

Le deuxième essai se voit enfin : la jauge se découpe en un cran par question à reprendre.

- Pendant la phase de reprise, la barre de progression devient une rangée de crans, un par question à refaire (demande de Léo). Même hauteur, même rayon, même ocre que la barre normale
- Quatre états lisibles sans couleur seule : repris (plein), en cours (creux cerclé), manqué (sourd), à venir (vide). Variables de thème dédiées, car un mélange unique s'inversait en thème clair
- Le compteur chiffré disparaît pendant la reprise, remplacé par « Deuxième essai » : un « 0/3 » après « 8/10 » se lisait comme une régression (revue UX/UI)
- L'échelle Voir / Aidé / Seul s'estompe pendant la reprise, au lieu de redescendre à l'étape d'origine de la question

## 0.158.0

- « Comprendre pourquoi » arrive aussi dans les exercices de grammaire d'Apprendre. Le lien « Revoir la règle », qui faisait quitter la session, est remplacé par la feuille : la leçon s'ouvre par-dessus et l'exercice reste derrière.

## 0.157.0

- « Comprendre pourquoi » couvre maintenant la conjugaison : les 33 marches de temps ont leur explication approfondie.
- Relecture indépendante : 10 erreurs de fond corrigées (place des pronoms au passé composé, déclencheur de l'alternance consonantique, personnes du subjonctif, plus-que-parfait des participes en -s, impératif, imparfait des verbes en -î, exceptions de a fi).
- Le coup de pouce du plus-que-parfait donnait des formes non standard (făcusei) : corrigé en făcuseși, făcuserăm, făcuserăți.
- Feuille d'explication : filet de séparation visible, contour du bouton au contraste requis, un seul style de titres, poignée qui ferme vraiment au glissé, focus déplacé à l'ouverture.

## 0.156.0 — 2026-12-23

Coches carrées animées dans toute l'app et rythme en minutes (planche parcours4).

- **Case carrée en relief** (`.sq`, `app.css`) : grise au repos, elle s'enfonce au toucher puis passe au vert avec un trait qui se dessine ; la carte (`.sq-row`) se teinte. Posée sur les objectifs CECR, le quiz à préparer, les temps de conjugaison et les interrupteurs des Réglages (le rouge reste réservé au bouton principal). Animations coupées en mode « animations réduites »
- **Minutes par jour** : feuille des Réglages refaite (5, 10, 15 ou 30 min, sans noms de rythme) à la place de l'objectif en XP ; s'applique dès demain. Le cran 20 min n'est plus proposé mais reste valide pour un réglage déjà enregistré (jamais de série recalculée)
- Composant partagé `MinutesChoices` (réutilisé par le parcours d'entrée)

## 0.155.0 — 2026-12-23

Anglais : premier pack B1.

- **Santé et médecin** (B1) : 40 mots et 10 expressions, une leçon sur le « present perfect » avec for / since (« depuis »), 6 exercices. Relecture indépendante et aller-retour de traduction faits, corrections appliquées (ill/sick, recover/cure, formules figées)
- L'anglais compte 20 packs, environ 1 030 éléments

## 0.154.0 — 2026-12-23

Le foulard anglais de Barza sur les pages plein écran.

- En anglais, Barza garde son foulard blanc à croix rouge à l'ouverture, au dégel, aux fêtes, à l'achat, sur les pages Cap et Revanche et sur les médailles (adresse unique `cigogneUrl`)
- Reste en foulard français : la Barza des scènes d'accueil

## 0.153.0 — 2026-12-22

Storklang v9 : le foulard anglais de Barza et six accessoires britanniques.

- **Foulard** : en anglais, Barza porte un foulard blanc à bande rouge (croix rouge bordée de blanc) au lieu du bleu-blanc-rouge qui se lisait comme le drapeau français ; 7 humeurs (`en-*.svg`), le roumain ne change pas
- **Six accessoires** dans la boutique du monde britannique (350 couronnes) : casquette plate, bonnet écossais, branche de houx, couronne de chêne, tasse de thé, marron sur ficelle. Les objets propres à un monde n'apparaissent que dans ce monde
- Sources de dessin dans `scripts/origami/src/britannique.js` (régénérables avec `node scripts/origami/gen.mjs barza`)

## 0.152.0 — 2026-12-22

Storklang v9 : trophées, objets, coffres et icônes du monde britannique.

- **Trophées** : 16 médailles de boss anglais (8 super boss + 8 boss d'Apprendre) avec un cadrage d'effigie par boss, pour que cornes, lanterne, queue ou boucle ne soient plus tranchés par l'anneau ; la vitrine suit la langue apprise. Les boss roumains gardent leur cadrage
- **Objets** : le pot de moutarde anglaise remplace le piment (même effet, même famille « Pimenter »)
- **Coffres** : coffre de chêne (jour, série, étape), coffre de boss (chêne noirci, ferrures de laiton) et coffre de fête (houx et ruban), en deux calques comme les coffres roumains
- **Voyage** : une icône et une carte de culture par ville (horloge, bois de cerf, arc, péniche, viaduc, phare, mur de pierres sèches, chardon)
- Le monde s'appelle « monde britannique » dans l'interface (il contient l'Écosse et le pays de Galles) ; la langue apprise reste « anglais »

## 0.151.0 — 2026-12-22

Minutes par jour : les crans (5, 10, 15, 20) et leur équivalent XP vivent dans un seul tableau (`LADDER`, engine/minutes.ts). Passer à 30 min au lieu de 20 = changer ce tableau (plafonds de la session dans `CAPS`). Rien de visible.

## 0.150.0 — 2026-12-22

Storklang v9 : trois packs d'anglais A2 de plus.

- **Voyage et tourisme** (leçon « could », demandes polies), **Émotions et sentiments** (leçon « because / so »), **Démarches et administration** (leçon « have to ») : 150 éléments, 18 exercices. Anglais A2 = 8 packs, ≈ 405 éléments
- Mêmes contrôles : orthographe, grammaire, fréquence, aller-retour de traduction, relecture indépendante (non native, une dizaine de corrections appliquées : « fill out », « check », présent continu pour les projets, vouvoiement au guichet), anglais américain

## 0.149.0 — 2026-12-22

Storklang v9 : retouches du monde anglais.

- Pages de défi d'allié après la session : Nan Peggy, Dev, Olly et Rosie parlent anglais (la Bunica et ses amis restent pour le roumain)
- Carnet du profil : l'icône est Nan Peggy en anglais
- Voyage : le sous-titre de l'étape est tronqué proprement au lieu de passer sous le premier nœud
## 0.148.0 — 2026-12-22

Objectif du jour en minutes : la logique (aucun nouvel écran).

- Nouveau réglage « minutes par jour » (5, 10, 15, 20) dans le profil, avec l'historique des changements : un changement s'applique **le lendemain** (sauf le tout premier choix), donc la session et le seuil de série d'un jour ne bougent jamais en cours de journée. Sans réglage, les minutes se déduisent de l'ancien objectif (200/400/600/900 XP = 5/10/15/20 min) : rien à migrer, rien n'est perdu
- Répartition du budget (environ, durées estimées 25 s par carte, 40 s par exercice) : 5 min = 3 cartes, 3 mots, 3 exercices ; 10 min = 8, 4, 6 ; 15 min = 14, 5, 10 ; 20 min = 18, 5, 15 ; compréhension et répliques à dire en plus. La session du jour et le sous-titre de l'accueil suivent ce budget
- Le temps actif d'un jour est déduit de l'historique (révisions et tentatives, pauses de plus de 90 s écartées) : rien de plus stocké
- La série se valide à la **moitié du temps prévu** à partir du 23 décembre 2026. Avant cette date elle reste calculée sur l'XP, donc aucune série existante n'est cassée. L'XP devient un score interne
- Pas encore branchés (en attente des maquettes validées) : écran de réglage, jauge d'avancement de l'accueil, pages de célébration (encore déclenchées par l'XP)

## 0.147.0 — 2026-12-22

Storklang v9 : le monde anglais est branché au voyage.

- **Voyage anglais** (`content/voyage/voyage.en.json`) : 8 villes (London, Windsor, Sherwood, The Fens, Durham, Cornwall, Yorkshire, The Highlands), 6 alliés (Nan Peggy, Olly, Rosie, Dev, Morwenna, Hamish) avec leurs 5 répliques. Quand on apprend l'anglais, le chemin, l'écran d'étape, le Carnet, les boss, les trophées et les récompenses suivent ce monde ; le roumain ne change pas
- Le monde est choisi au démarrage d'après une copie locale de la langue apprise (rechargement unique si elle était en retard) ; progression et identifiants intacts (aucun id commun entre les deux mondes)
- 24 dessins origami des alliés anglais ; bulles « parle » et « pensif » en prune pour toute la troupe, roumaine comprise (lisibles à 24 px)
- Glose des répliques masquée quand l'interface est dans la langue apprise ; l'écran de récompense d'étape fait parler l'allié de la ville, pas Nea Nicu
- Pas encore en anglais : boss de grammaire jouables (« bientôt »), trophées de mini-boss, objets
- Relecture indépendante (non native) des répliques ; doutes : « I've worked on this line » (present perfect, niveau B1), prononciation de « loch », « moor », « Durham », « Morwenna » par la voix américaine

## 0.146.0 — 2026-12-22

Storklang v9 : les cinq premiers packs d'anglais A2.

- **Le travail et les métiers** (leçon « present continuous »), **Les études et l'école** (leçon « past simple »), **Se loger et déménager** (leçon « comparatifs »), **Faire les courses et payer** (leçon « some, any, much, many »), **Loisirs et sorties** (leçon « be going to ») : 253 mots et expressions, 30 exercices. L'anglais compte 16 packs, environ 830 éléments (A1 : environ 575, A2 : environ 255)
- Mêmes contrôles : orthographe, grammaire, fréquence, aller-retour de traduction, relecture indépendante (non native), anglais américain (livres plutôt que kilos, utilities, security deposit)

## 0.145.0 — 2026-12-22

Storklang v9 : trois packs d'anglais A1 de plus.

- **Le temps et les saisons** (leçon « it is, it's raining »), **Vêtements et couleurs** (leçon « adjectif avant le nom »), **Transports et voyage** (leçon « by + transport ») : 154 mots et expressions, 18 exercices. L'anglais A1 compte 11 packs, environ 575 éléments
- Mêmes contrôles que les précédents : orthographe, grammaire, fréquence, aller-retour de traduction, relecture indépendante (non native), anglais américain

## 0.144.0 — 2026-12-22

Storklang v9 : quatre nouveaux packs d'anglais A1 et le frère de Barza s'appelle Cocor.

- **La maison et les objets** (leçon « there is / there are »), **Les verbes de tous les jours** (leçon « can »), **La ville et demander son chemin** (leçon « where is » et prépositions de lieu), **Le corps et la santé** : 207 mots et expressions de plus, 18 exercices. L'anglais A1 compte maintenant 8 packs, environ 420 éléments
- Passés par les contrôles automatiques, l'aller-retour de traduction à l'aveugle et une relecture indépendante (non native) : anglais américain (« second floor » = premier étage, « across from »), glosses précisées, réponses acceptées élargies
- Le frère de Barza s'appelle **Cocor** dans toutes les langues (choix de Léo) : quête, trophées et textes remplacent « Cocostârc »

## 0.143.0 — 2026-12-22

Storklang v9 : les 16 boss du monde anglais entrent dans l'app (données seulement).

- 64 dessins origami (8 super boss de ville et 8 boss d'Apprendre, 4 humeurs chacun), tels que figés dans le fil des maquettes
- Quête anglaise `content/quete/quete.en.json` : 8 villes de Londres aux Highlands, répliques en anglais américain simple, relues par un relecteur indépendant (non natif, 9 corrections), traduites en français
- Le moteur lit le texte appris sous `text` (`normalizeQuete`) ; `queteOf(lang)` choisit la quête. Pas encore branchée aux écrans : les étapes du voyage anglais viennent ensuite
- Exemples de prix en dollars dans le pack Nombres (anglais américain partout)

## 0.142.0 — 2026-12-22

Storklang v9 : trois nouveaux packs d'anglais A1.

- **Famille** (45 mots et expressions, leçon « have », 8 exercices), **Nourriture et boissons** (52, leçon « like / want / I'd like », 6 exercices), **Nombres, jours et heure** (56, leçon « at / on / in » et l'heure, 6 exercices) : 150 mots et expressions de plus
- Passés par les contrôles automatiques (orthographe, typographie, fuite de la réponse, grammaire LanguageTool, fréquence), l'aller-retour de traduction et une relecture indépendante (non native) : 14 corrections appliquées (habitude « on Mondays », « douze heures », anglais américain signalé, réponses acceptées, glosses)
- Le contrôle de grammaire ignore les explications françaises qui citent de l'anglais (faux positifs)

## 0.141.0 — 2026-12-22

Éclat de papier sur le bandeau de verdict « juste » (choix de Léo).

- Le bandeau de retour arrive d'un coup et laisse échapper une gerbe d'éclats de papier par son bord haut, dans le vert de la bonne réponse
- Uniquement sur un « juste » simple : rien sur presque juste, faux, abandon, ni sur « excellent », qui lance déjà ses confettis
- Rien non plus si « réduire les animations » est actif ; partout ailleurs le bandeau garde son arrivée d'origine

## 0.140.0 — 2026-12-22

Storklang v9 : l'apprentissage de l'anglais ne parle plus de roumain.

- Consignes (« Traduis en … », « Dis-le en … », QCM, saisie) avec le nom de la langue apprise (`{cible}`, connu de tout message)
- Sens des cartes « EN → FR » au lieu de « RO → … »
- Barre de lettres spéciales et rappel des diacritiques : roumain seulement, lettres propres à chaque langue (`SPECIAL_LETTERS`)
- Lire & parler : les histoires et « Chez Bunica » sont marquées « pas encore disponibles » en dehors du roumain

## 0.139.0 — 2026-12-22

Storklang v9 : textes appris des écrans de révision en langue apprise.

- Quiz, Réviser, fiche d'une carte, points faibles et séances de grammaire : l'attribut `lang` suit la langue apprise (lecteurs d'écran, correcteur du clavier) au lieu du roumain en dur
- Félicitations de fin de séance (« Bravo, Léo! ») dans la langue apprise
- Tuiles de mots du Quiz : mise en minuscules selon la langue apprise

## 0.138.0 — 2026-12-22

Storklang v9 : voyage en anglais et pastille de langue.

- Étapes du voyage, cartes de culture, sujets de boss et fiches des alliés traduits en anglais (`en` dans content/voyage/voyage.json) ; test qui exige l'anglais sur chaque texte
- Pastille de l'accueil : code « EN » et niveau A1 quand on apprend l'anglais (au lieu du drapeau roumain et de B1)

## 0.137.0 — 2026-12-22

Choix de langue, difficulté de l'objectif, curseur de série.

- **Premier lancement** : nouvelle première étape « Quelle langue veux-tu apprendre ? » (grille de tuiles avec drapeaux ; les langues sans contenu prêt sont marquées « Bientôt »). Pour une langue autre que le roumain, le parcours se réduit à l'objectif et à la sauvegarde.
- **Langue de l'interface** : choisie d'après la langue du téléphone à la première installation (français ou anglais), anglais si la langue du téléphone n'existe pas ; « Je parle … · Modifier » pour la changer. Les installations existantes ne changent pas.
- **Niveau** : plus de choix de niveau. Test rapide (12 questions, une par niveau et par bloc) ou test complet (28 questions) ; lien « Je débute » pour passer. Le test reste celui du roumain (B1 à C1).
- **Réglages** : « Je veux apprendre » ouvre une feuille avec la grille des langues.
- **Objectif du jour** : chaque objectif porte un nom et sa difficulté (Promenade/Facile, Randonnée/Régulier, Ascension/Costaud, Légendaire) ; la phrase sur la validation de la série est retirée.
- **Accueil** : un curseur sur la barre d'XP marque la moitié de l'objectif (série) : gris, rouge-orangé quand la série est validée, doré à l'objectif atteint. La ligne explicative sous la barre disparaît.

## 0.136.0 — 2026-12-22

Storklang v9 : monnaie et phrases de Barza selon la langue apprise.

- Monnaie par langue : « lei » en roumain, « crowns » (« couronnes » en interface française) en anglais ; le Marché et les leçons de roumain gardent les vrais lei
- Salut d'ouverture et de l'accueil, bulle de Barza, messages d'encouragement et phrases de saison dans la langue apprise (`src/engine/phrases-langue.ts`) ; la traduction disparaît quand l'interface est déjà dans la langue apprise

## 0.135.0 — 2026-12-22

Storklang v9 : audit systématique des langues à l'écran.

- `npm run audit:langues` parcourt 14 écrans dans 4 combinaisons (interface fr/en × langue apprise ro/en) et signale les textes dans la mauvaise langue ; branché en informatif dans le workflow « Qualité du contenu »

## 0.135.0 — 2026-12-22

- Journal d'écriture : écran « Journal » dans Lire & parler (sujet du jour, mes textes), écriture, puis « Corriger avec l'IA » avec Bunica.
- La correction est simulée (aucun serveur, aucun coût) : texte corrigé, formes à retenir, ajout aux révisions (pack « Mes corrections »). Plafond de 3 corrections par jour, accord demandé avant le premier envoi, brouillon gardé hors connexion.

## 0.134.0 — 2026-12-22

Storklang v9 : trois contrôles de qualité complémentaires.

- Grammaire avec LanguageTool (`npm run check:grammar`, workflow « Qualité du contenu », avertissements)
- Fréquence des mots et adéquation au niveau (`npm run check:frequence`)
- Aller-retour de traduction (`npm run check:retro`) : première passe sur le pack anglais, un exemple corrigé (« meet »)

## 0.133.0 — 2026-12-22

Storklang v9 : orthographe italienne et allemande.

- Le contrôle orthographique passe de nspell à Nodehun (le vrai Hunspell, module natif, outil de développement seulement) : l'italien est vérifié, les mots composés allemands sont acceptés et l'allemand redevient bloquant

## 0.132.0 — 2026-12-22

Storklang v9 : garde-fous de qualité du contenu (langues latines et français).

- Orthographe automatique (Hunspell via nspell, outils de développement seulement) en anglais, français, espagnol, allemand ; mots propres dans `content/lexique/`
- Typographie par langue (espaces avant ? ! ; : en français, guillemets, …, apostrophes, ¿ ? en espagnol), phrases à majuscule, exemples qui contiennent leur mot, fuite de la réponse
- Un pack d'une autre langue que le roumain doit noter sa « relecture indépendante » dans son journal
- Bloquant en CI (`npm test`) ; la traduction française des packs roumains ne donne que des avertissements
- Checklists de relecture par langue dans `docs/relecture/` ; limite : pas de contrôle orthographique italien (dictionnaire incompatible)

## 0.131.0 — 2026-12-22

Storklang v9 (4/4) : on peut apprendre l'anglais (aperçu).

- Réglages > Langue apprise : Română ou English (l'appli se recharge ; cartes et progression de l'autre langue restent intactes)
- Voix : la synthèse vocale lit la langue apprise (`speakRo` devient `speakTarget`, voix choisie par langue)
- « Mes cartes » ne compte que les cartes de la langue apprise
- Aperçu : l'anglais propose Réviser, Quiz et Grammaire ; histoires, fêtes, voyage et session du jour restent en roumain

## 0.130.0 — 2026-12-22

Storklang v9 (3/4) : pack anglais « Salutations » (A1), pas encore visible dans l'app.

- 52 mots et expressions, 1 leçon (« to be » au présent), 6 exercices ; relu par un relecteur indépendant (jamais présenté comme natif), corrections faites
- Les IDs des autres langues suivent le préfixe de type : `voc.en.salutations.hello`
- Embarqué mais invisible tant que la langue apprise est le roumain (sélecteur : étape 4) ; à valider mot par mot par Léo

## 0.129.0 — 2026-12-22

Storklang v9 (2/4) : tout ce qui se révise vient des packs de la langue apprise.

- `settings.targetLang` (roumain par défaut) est lu au démarrage, avant la synchronisation des packs et dans le service worker (rappels)
- Cartes, quiz, révisions, grammaire, conjugaisons, progression et suggestions ne voient que les packs de la langue apprise ; les cartes ne naissent que pour elle
- Aucun changement visible tant qu'on n'a pas choisi une autre langue (sélecteur : étape 4)

## 0.128.0 — 2026-12-22

Storklang v9 (1/4) : le texte de la langue apprise n'est plus écrit en dur « ro » dans les mots et les exemples.

- Format de contenu 3 : `ro` devient `text` pour les mots, expressions, exemples et variantes des packs (schéma `pack-3`) ; la traduction reste `fr`
- Les packs installés et les sauvegardes importées sont convertis tout seuls ; cartes et progression inchangées (testé)
- Aucun changement visible : le contenu reste roumain. Prochaine étape : filtrer les cartes par langue apprise, puis le pack anglais « Salutations »

## 0.127.0 — 2026-12-22

Storklang v8 : dictée dans la conversation libre (app Android seulement).

- Bouton micro à côté du champ : le texte reconnu (roumain) remplit le champ, on relit et on corrige avant d'envoyer
- Visible seulement dans l'app Android, jamais dans le navigateur (la dictée du navigateur peut envoyer l'audio à un tiers)
- Plugin `@capacitor-community/speech-recognition` 8.0.0 (gratuit, MIT) ; permission micro demandée au premier usage
- Page Confidentialité : paragraphe sur la dictée. À tester sur un téléphone avec l'APK de test (voix roumaine, refus du micro)
- iPhone : pas encore (il faudra la description d'usage de la reconnaissance vocale dans `Info.plist`)

## 0.126.0 — 2026-12-22

Storklang v8 : page Confidentialité.

- Nouvelle page (Profil > Réglages et page de consentement de la conversation libre) : ce qui reste sur le téléphone, ce qui part vers l'IA, version de test
- Le texte ne promet que ce qui est vrai aujourd'hui (IA simulée) : à revoir quand le vrai serveur sera branché (`docs/conversation-ia.md`)

## 0.125.0 — 2026-12-22

Combats de boss : le boss porte maintenant trois écus d'acier au bout de sa barre de vie, et les « erreurs permises » disparaissent.

- Le boss a 10 vies : 3 écus, puis 7 vies. Seule une réponse juste brise un écu (le dernier de la barre d'abord) ; une réponse « presque juste » (accent, diacritique) fait seulement vibrer l'écu
- Écus tombés, le boss est **vulnérable** : toute réponse juste ou presque juste lui retire une vie
- Fini les « 3 erreurs au plus » : on se bat avec les cœurs qu'on a en entrant et les objets ; une erreur coûte un cœur, et le combat est perdu à 0 cœur (la fenêtre « Plus de cœurs » ne coupe plus un combat en cours)
- Même règle pour les boss de grammaire, les super boss et les boss de conjugaison (qui ont maintenant leur carte avec barre de vie) ; jusqu'à 20 questions, le combat s'arrête dès que le boss tombe
- Écu animé (bris en deux moitiés, vibration), son de métal, vibration du téléphone ; sans animation quand « Réduire les animations » est actif
- À la victoire, l'écran ne rappelle plus le nombre de cœurs restants

## 0.124.0 — 2026-12-22

Storklang v8 : conversation avec Bunica, en deux modes (IA simulée pour l'instant, aucun serveur ni service payant).

- « Chez Bunica » : 10 échanges dans un seul fil. Mode guidé (3 réponses à choisir, hors ligne, toujours disponible) et mode libre (réponses écrites jugées par l'IA, consentement, plafond de 10 échanges par jour, repli sur le guidé hors ligne ou au plafond)
- Page de fin avec la roue animée, « Revoir mes erreurs », liste des erreurs corrigées
- Réglages : désactiver l'IA ; interrupteur de test « IA simulée » (à retirer avant la publication)
- Sauvegarde : champs ajoutés sans migration, présents dans l'export JSON
- Limites : saisie au clavier seulement (pas de dictée), correction du Journal non faite, pas de page de confidentialité

## 0.123.0 — 2026-12-21

Storklang v7 : l'app s'emballe pour iPhone avec Capacitor (même code ; PWA et app Android inchangées).

- Projet `ios/` (Swift Package Manager, pas de CocoaPods), paquet `app.storklang.ios`, iPhone seulement, portrait, icône et écran de démarrage aux couleurs de l'app
- Micro déclaré avec un texte d'usage clair (shadowing, enregistrement local) ; fiche de confidentialité Apple (`PrivacyInfo.xcprivacy`) : aucun suivi, aucune donnée collectée ; pas de permission de notification
- `npm run build:ios` ; CI « Construire l'app iPhone » sur un Mac GitHub (simulateur, sans signature, sans compte Apple, sans secret)
- Sauvegarde exportée : passe par la feuille de partage d'iOS (« Enregistrer dans Fichiers »)
- Guide `docs/ios.md` : compte développeur, certificats, TestFlight, fiche de confidentialité, règles de l'App Store (à vérifier sur un iPhone, démarches de Léo)

## 0.122.0 — 2026-12-22

Storklang v6 : l'app s'emballe pour Android avec Capacitor (même code, la PWA continue de marcher).

- Projet `android/` (paquet `app.storklang.android`), icônes et écran de démarrage aux couleurs de l'app, portrait, micro déclaré (shadowing), aucune autre permission
- `npm run build:android` : version sans service worker, base `/`, dossier `dist-native/` ; CI « Construire l'app Android (debug) » qui publie l'APK de test
- Sauvegarde exportée : dans l'app Android, le fichier passe par le partage d'Android (la WebView ne sait pas télécharger)
- Signature de publication lue dans l'environnement, jamais dans le dépôt ; guide dans `docs/android.md` (à vérifier sur téléphone, démarches de Léo)

## 0.121.0 — 2026-12-22

Storklang v5 : l'interface existe en anglais, avec un sélecteur dans Réglages.

- Réglages : « Langue de l'interface » (Français / English) ; l'appli se recharge pour tout changer d'un coup, la progression n'est pas touchée
- Catalogue anglais complet (≈ 40 fichiers), typé pour rester aligné sur le français ; relu par un relecteur indépendant (pas un natif)
- Préparatifs : accord ta/ton par type de pause, libellés de coffres traduisibles (ancien texte gardé pour les coffres existants), phrases découpées réunies, regex française du Pimenter retirée, « Sac de voyage » et règles de la vendange au catalogue, titres de séance et noms de modes au catalogue
- Le contenu d'apprentissage (cartes, histoires, leçons, fêtes) reste en français quand il n'a pas de version anglaise

## 0.120.0 — 2026-12-22

Storklang v3, fin : le Jeu du jour de Vulpița est proposé quand tu tombes à 0 cœur en plein exercice, et le mode « Sans écoute ni oral » remplace la vendange (à l'oreille) par le Marché.

- Écran « Plus de cœurs » : bouton « Jouer avec Vulpița · +2 cœurs » tant que le Jeu du jour n'est pas gagné ; la place dans l'exercice est gardée comme avec « Quitter »
- Mode « Sans écoute ni oral » : la carte du Jeu du jour, la page de Vulpița et l'écran « Plus de cœurs » proposent toujours le Marché

## 0.119.0 — 2026-12-21

Storklang v3, version 4 : temps « Parler » ; la session du jour a maintenant ses 6 temps (échauffement, scène, comprendre, construire, parler, bilan).

- Après les exercices : 2 répliques de la scène à répéter — écouter le modèle, s'enregistrer (micro local), réécouter sa voix, s'évaluer (« À refaire », « Presque », « Bien dit »)
- Aucune note automatique, ni XP ni mémorisation ; la voix n'est pas gardée (mémoire vive, le temps de la phrase)
- **« Je ne peux pas parler »** passe tout le temps sans perte ; le réglage « Sans écoute ni oral » l'écarte d'office
- Micro refusé ou absent : on peut dire la phrase à voix haute et s'évaluer sans s'enregistrer
- Le bilan indique le nombre de répliques dites ; la barre de progression passe à 6 segments

## 0.118.1 — 2026-12-21

Combats de boss plus lisibles : le compteur de questions (0/15) et sa barre disparaissent pendant les combats de boss et de super boss. Seule la barre de vie du boss montre l'avancée. Chez les super boss, le titre « Super boss · nom » au-dessus des cœurs est retiré. Les règles du combat ne changent pas.

## 0.118.0 — 2026-12-21

Storklang v3, version 3 : temps « Construire » (taper et dictée), boutons « Je ne peux pas écouter » et mode silencieux.

- Deux exercices **à taper** (le sens en français, on écrit en roumain ; diacritiques manquants = « presque juste ») et deux **dictées** (écoute puis tape) dans les 9 exercices
- **« Je ne peux pas écouter »** (scène et exercices d'écoute) : l'exercice est validé sans perte de cœur ni de série, sans XP, sans avancer la mémorisation du mot (sa carte revient plus tard) ; l'écoute est écartée pour le reste de la session
- Réglage **Sans écoute ni oral** (Réglages, « mode silencieux ») : écoute écartée d'office, et la vendange du début est remplacée par « Rejouer la scène »
- Le bouton « Je ne peux pas parler » arrive avec l'étape « Parler »

## 0.117.0 — 2026-12-21

Storklang v3, version 2 (session du jour en temps) : la scène s'écoute d'abord sans texte, puis se lit, puis 3 questions de compréhension avant les exercices.

- Nouveau écran « Écouter » (scène sans texte, « Réécouter », « Afficher le texte ») ; « Je ne peux pas écouter » passe directement à la lecture
- Nouveau temps « Comprendre » : jusqu'à 3 répliques de la scène à traduire (QCM existant, aucun nouveau type d'épreuve) ; une erreur compte pour le mot du jour de la réplique, comme dans les exercices
- La barre de progression a 5 segments : Jeu, Scène, Comprendre, Construire, Bilan (« Parler » arrive à la version suivante)
- Sans voix sur l'appareil, l'écoute est sautée automatiquement
- « Voir la scène » dans Comprendre ; les cartes retournées gardent leur libellé « Cartes » dans la barre

## 0.116.0 — 2026-12-21

Storklang v3, version 1 (session du jour en 6 temps) : suppression des 4 jeux bonus (La drum, Plăcintele Bunicii, Coșurile Tanei, Hora perechilor) et nouveaux cœurs, décidés par Léo les 2026-12-20.

- Le Jeu du jour de Vulpița rend **+2 cœurs** (une fois par jour) ; sa page s'ouvre à **moins de 3 cœurs** après un exercice
- **Un seul quiz de récupération par jour**, +2 cœurs (avant : 2 essais à +3) ; un échec envoie directement à l'écran de pause
- Succès et trophées déjà gagnés conservés (`bonus:<jour>`, catégorie « Jeu bonus » de la vitrine), aucune donnée modifiée ; l'ancien champ `bonusDay` des cœurs est ignoré
- Les anciens liens `#/accueil/bonus/…` retombent sur l'accueil

## 0.115.0 — 2026-12-21

Storklang v2, étape 38 (fin des messages du moteur) : le libellé du résultat du test de positionnement (« B1 · palier 2 ») passe par le catalogue, et l'échelle de l'écran de résultat se place d'après le niveau et le palier au lieu de comparer des textes. Documentation mise à jour (`docs/interface-i18n.md` : règles du moteur, ce qui reste hors catalogue, liste à faire avant la 2e langue).

- Aucun changement visible

## 0.114.0 — 2026-12-21

Storklang v2, étape 37 (messages du moteur, 9/n) : les raisons des gains de lei, les consignes du duel (dictée, phrase à trous), les libellés de futur et la phrase d'explication des marches de conjugaison, les titres « Dialogue · … » / « Récit » des histoires (liste de noms selon la langue) et l'annonce d'achat lue par les lecteurs d'écran lisent leurs textes dans le catalogue.

- `src/i18n/fr/divMoteur.ts` ; la liste des interlocuteurs d'un dialogue suit la langue d'interface (`Intl.ListFormat`)
- Volontairement laissés : les messages de contrôle du contenu (développeurs), l'écran de secours de mise à jour (avant le démarrage de l'appli), les libellés de coffres enregistrés en base

## 0.113.0 — 2026-12-21

Storklang v2, étape 36 (messages du moteur, 8/n) : les raisons des suggestions après la session, les 4 défis d'alliés (catégorie, réplique, bouton), le rappel quotidien (titre et corps de la notification), les messages et étiquettes d'encouragement et les phrases du duel contre le fantôme lisent leurs textes dans le catalogue.

- `src/i18n/fr/rappelsMoteur.ts` ; pluriels « 1 carte à revoir / n cartes à revoir » et « Plus qu'une question / Plus que n questions » portés par le catalogue
- Test : balayage étendu, accords du rappel et de l'étiquette

## 0.112.0 — 2026-12-21

Storklang v2, étape 35 (messages du moteur, 7/n) : les 6 thèmes de grammaire, les consignes par défaut des exercices, les raisons de recommandation d'une leçon, les 4 boss de grammaire (titre, résumé, répliques), les 12 temps de conjugaison, les personnes de l'impératif, les sélections de verbes et les 5 boss de temps lisent leurs textes dans le catalogue.

- `src/i18n/fr/grammaireMoteur.ts` ; `lazyObject` et `lazyWith` dans `src/i18n/lazy.ts`
- Les noms propres des boss et des villes restent dans le moteur (identiques dans toutes les langues)
- Contrôle : toutes les valeurs sont identiques à celles d'avant ; le test de balayage couvre ces tables

## 0.111.0 — 2026-12-21

Storklang v2, étape 34 (messages du moteur, 6/n) : les titres et sous-titres des nœuds de « Ta route » (arrivée, coffre, fiche culture, boss d'Apprendre, super boss, retrouvailles) et les noms des paliers (rang CECR et jeux) lisent leurs textes dans le catalogue.

- `src/i18n/fr/voyageMoteur.ts` ; `PALIER_NAMES` retiré (inutilisé hors du moteur)
- Test : les libellés de palier gardent leur texte

## 0.110.0 — 2026-12-21

Storklang v2, étape 33 (messages du moteur, 5/n) : les noms courts des fêtes, les 15 points de grammaire de fête (phrase, explication, question et choix), la carte postale, la ligne de retard, le compte à rebours « Demain / Dans n jours », les phrases de saison de Barza et les descriptions de scène lisent leurs textes dans le catalogue.

- `src/i18n/fr/fetesMoteur.ts` ; `lazyObject` ajouté à `src/i18n/lazy.ts`
- Contrôle : toutes les valeurs sont identiques à celles d'avant ; le test de balayage couvre ces tables

## 0.109.0 — 2026-12-21

Storklang v2, étape 32 (messages du moteur, 4/n) : les 16 succès (noms, mesures, aides), leurs familles et niveaux, les paliers et catégories de trophées, les 6 trophées spéciaux, les noms des jeux et les 5 accessoires d'exploit (avec leurs conditions d'obtention) lisent leurs textes dans le catalogue.

- `src/i18n/fr/succesTrophees.ts` ; `lazyList` ajouté à `src/i18n/lazy.ts` (tableaux dont chaque case est lue à l'accès)
- Les tables gardent leur forme ; contrôle : toutes les valeurs sont identiques à celles d'avant (apostrophes courbes mises à part)
- Le test de balayage couvre ces tables

## 0.108.0 — 2026-12-21

Storklang v2, étape 31 (messages du moteur, 3/n) : les noms et effets des objets, les familles de la page Objets, le catalogue de la boutique, les accessoires, les tenues, cadres, bulles, confettis, cris et le thème Vară lisent leurs textes dans le catalogue.

- `src/i18n/fr/catalogue.ts` ; nouveau `src/i18n/lazy.ts` (`lazyFields`, `msg`) : les tables gardent leur forme (`OBJETS[id].nom`, `CATALOGUE[i].desc`…) mais le texte est lu à chaque accès, dans la langue d'interface
- Nouveau test : chaque nom et description de ces tables a bien un texte dans le catalogue
- Boutique, vestiaire, accueil et 14 fiches d'objets comparés dans le navigateur : textes identiques à l'ancien
- Reste à revoir avant une 2e langue : le Pimenter retire la fin de l'effet par une expression régulière écrite pour le français

## 0.107.0 — 2026-12-21

Storklang v2, étape 30 (messages du moteur, 2/n) : le journal d'erreurs (points de grammaire, formes, temps), les états des cartes, l'historique d'un mot, les intervalles de révision (« 5 j », « 2 mois »…) et les initiales des jours lisent leurs textes dans le catalogue.

- `src/i18n/fr/moteurProgression.ts` ; `STATUS_LABELS`, `SEEN_LABEL`, `GRADE_LABELS` deviennent `statusLabel()`, `seenLabel()`, `gradeLabel()`
- `formatInterval` écrit la décimale selon la langue de l'interface (« 1,1 an »)
- Mes cartes, fiche d'une carte, Points faibles, Mémo, Erreurs, Profil et Statistiques comparés dans le navigateur : textes identiques à l'ancien

## 0.106.0 — 2026-12-21

Storklang v2, étape 29 (messages du moteur, 1/n) : les titres de correction (Juste !, Bravo !…), les types et consignes de quiz, les noms de thèmes, les libellés du fil des jours, le message de bonne série et les messages de protection d'objets lisent leurs textes dans le catalogue.

- `src/i18n/fr/moteurReponses.ts` ; `engine/praise.ts`, `engine/quiz.ts`, `engine/celebration.ts` appellent `t()`
- `PRAISE`/`MISS`… deviennent `praiseTexts()`/`missTexts()`… (lus à l'appel) ; `QUIZ_KINDS` porte une clé `labelKey` ; `TIMEOUT_TEXT` et `PROTECTION_TEXT` disparaissent au profit de clés
- Même texte qu'avant (hors apostrophes courbes, p. ex. « Mots dans l’ordre »). Comparé dans le navigateur : feuille du quiz et déroulé d'un quiz (questions tirées au hasard, seules les consignes diffèrent selon le tirage)

## 0.105.0 — 2026-12-21

Storklang v2, étape 28 : l'écran d'encouragement, les blocs de leçon (idée, scène, pas à pas, mot de grammaire) et la scène d'accueil (libellés, réactions de Barza) lisent leurs textes dans le catalogue.

- `src/i18n/fr/accueilScene.ts`
- Accueil, liste des leçons, leçon et fiche d'un mot comparés dans le navigateur : textes identiques à l'ancien
- Les jeux bonus (`ui/bonus/*`) ne sont pas extraits : leur suppression est décidée, ils partiront dans une version dédiée

## 0.104.0 — 2026-12-21

Storklang v2, étape 27 : la cigogne (libellés d'accessibilité), la feuille de choix, l'invite de mise à jour, l'album et les annonces de skins, l'escalier, l'aperçu de la prochaine fête et l'écran d'ouverture lisent leurs textes dans le catalogue.

- `src/i18n/fr/divers.ts`
- Accueil, album, Réviser, Apprendre et Profil comparés dans le navigateur : textes identiques à l'ancien
- Un seul écart prévu : « 1 mot à découvrir » au singulier dans l'aperçu de la prochaine fête (l'ancien code écrivait « 1 mots »)

## 0.103.0 — 2026-12-21

Storklang v2, étape 26 : la salle des trophées (étagère de l'accueil, vitrine, fiche d'un trophée, montée de palier) et les pages de défi d'allié lisent leurs textes dans le catalogue.

- `src/i18n/fr/trophees.ts`
- Vitrine, fiche d'un trophée et étagère comparées dans le navigateur : textes identiques à l'ancien
- Les noms de trophées, familles, paliers, défis et raisons restent au moteur (PR « messages du moteur ») ; la date de la vitrine suit la langue de l'interface

## 0.102.0 — 2026-12-21

Storklang v2, étape 25 : le dégel de la série, le fil des 7 jours et le calendrier de série lisent leurs textes dans le catalogue.

- `src/i18n/fr/gel.ts`
- Calendrier comparé dans le navigateur : mêmes lignes qu'avant, seul écart l'apostrophe courbe (« aujourd’hui », étiquette d'accessibilité) ; dégel relu ligne à ligne
- Les dates du calendrier suivent la langue de l'interface (`localeOf()`)

## 0.101.0 — 2026-12-21

Storklang v2, étape 24 : les pages de célébration (série, objectif atteint), le coffre animé, la liste du butin et le fil de la semaine lisent leurs textes dans le catalogue.

- `src/i18n/fr/celebration.ts`
- Même texte qu'avant ; pages non comparées dans le navigateur (elles ne s'ouvrent qu'à la validation de la série), relues ligne à ligne
- Les messages de série et les libellés des jours restent au moteur (PR « messages du moteur »)

## 0.100.0 — 2026-12-21

Storklang v2, étape 23 : le coffre, la barre d'objets, la fenêtre « Pimenter » et le sablier lisent leurs textes dans le catalogue.

- `src/i18n/fr/objets.ts`
- Même texte qu'avant ; pas comparé dans le navigateur (il faut un sac garni), relu ligne à ligne. Seul écart : l'étiquette du sablier accorde « seconde » à 0 et 1
- Les noms et effets des objets restent au moteur (PR « messages du moteur »)

## 0.99.0 — 2026-12-21

Storklang v2, étape 22 : le barème d'XP, le combo, le gel et la fenêtre d'objectif lisent leurs textes dans le catalogue.

- `src/i18n/fr/xp.ts`
- Même texte qu'avant (seule différence attendue : apostrophes courbes ’)
- Les libellés de catégories d'XP passent du magasin au catalogue

## 0.98.0 — 2026-12-21

Storklang v2, étape 21 : les pages plein écran de l'ouverture (retour, gel utilisé, série, cap de mots, revanche d'un verbe) lisent leurs textes dans le catalogue.

- `src/i18n/fr/arrivee.ts`
- Texte de chaque page identique à l'ancien (relu ligne à ligne), mais non comparé dans le navigateur : ces pages ne s'affichent que dans des situations précises (retour après absence, cap franchi…)
- Restent dans le moteur : `serieMessage`, libellés des temps (`TENSE_BY_ID`), nom des thèmes

## 0.97.0 — 2026-12-21

Storklang v2, étape 20 : le Jeu du jour (carte d'accueil, consigne, Vendange, Marché, fin de partie, tableau des nombres) lit ses textes dans le catalogue.

- `src/i18n/fr/minijeu.ts`
- Aucun écart visible (comparaison avant/après : accueil, consignes, parties, verdict, tableau des nombres), hors client et félicitation tirés au hasard
- Restent dans le moteur : règles de la vendange, `nombresTable`, `marcheHint`, `genderNote`, `palierLabel`

## 0.96.0 — 2026-12-21

Storklang v2, étape 19 : les succès (liste, fiche, badges de fin d'exercice, mărțișor), les records et le fantôme, et le mini duel lisent leurs textes dans le catalogue.

- `src/i18n/fr/succes.ts` et `src/i18n/fr/duel.ts`
- Aucun écart visible (comparaison avant/après : succès, fiche d'un succès, records, mini duel)
- Restent dans le moteur : noms et aides des succès, niveaux Bronze/Argent/Or (`NIVEAU_FR`), mesures, `DUEL_TEXT`

## 0.95.0 — 2026-12-21

Storklang v2, étape 18 : les fêtes (calendrier, fiche, carte de l'accueil, fin de fête, grammaire de fête, page « jour de fête ») lisent leurs textes dans le catalogue.

- `src/i18n/fr/fetes.ts` ; `dayMonth` et `dayMonthShort` suivent la langue d'interface (« 1er » seulement en français)
- Aucun écart visible (comparaison avant/après : calendrier, trois fiches, grammaire de fête)
- Restent dans le moteur : `retardTexte`, cartes postales (`postale`), titres de grammaire de fête et textes des fêtes (données)

## 0.94.1 — 2026-12-21

Accueil : la scène d'hiver du renard et de Barza sur son nid est retirée de la rotation (demande de Léo) ; en hiver, il reste le feu et l'étang gelé. Fichier `renard.svg` supprimé.

## 0.94.0 — 2026-12-21

Storklang v2, étape 17 : les boss d'Apprendre, les super boss et les cœurs (page « +1 cœur », sac, « Plus de cœurs », quiz de récupération, fin d'exercice) lisent leurs textes dans le catalogue.

- `src/i18n/fr/boss.ts` et `src/i18n/fr/coeurs.ts`
- Aucun écart visible (comparaison avant/après dans le navigateur : sac, intro de boss, super boss, dialogue de défi)
- Restent dans le moteur : noms et effets des objets, titres des familles d'objets, intitulés d'exercices du quiz de récupération
- Reste à faire avant une 2e langue : l'accord « Ta/Ton » du nom d'exercice (`PlusDeCoeurs`) et `paused.label`

## 0.93.0 — 2026-12-21

Nouvelle scène d'accueil : l'école des cigognes. En forêt, Barza observe de dos une leçon : le maître promène son bâton sur le tableau à la craie (une cigogne qui livre un bébé dans une cheminée), trois élèves restent les yeux rivés sur le tableau, et Barza se laisse distraire par un papillon rose.

- Rotation : journée (moment « jour ») du printemps (`src/engine/scene-rotation.ts`)
- Calques WebP + CSS de 12 s comme le feu, les lavandes et la chasse : `src/ui/home/feu3q/ecole.html` et `feu3q/ecole/` (~410 Ko, chargés à l'affichage et gardés dans le cache hors-ligne comme les autres scènes), préfixe `ecl-`
- Réplique de Barza : « Uite, un fluture! » ; zone tactile et saut au toucher ; réglage « réduire les animations » respecté

## 0.92.1 — 2026-12-21

Hors connexion, les scènes d'accueil en calques (feu, lavandes, chasse des cigognes) s'affichent maintenant en entier : leurs images WebP manquaient dans le cache hors-ligne (`vite.config.ts`, environ 1 Mo de plus à la mise à jour).

## 0.92.0 — 2026-12-21

Storklang v2, étape 16 : la boutique, le vestiaire, la fiche d'objet, l'animation d'achat et les lei (note de fin d'exercice, barème, tas de pièces) lisent leurs textes dans le catalogue.

- `src/i18n/fr/boutique.ts` ; `RAYONS` ne garde que les identifiants, les libellés viennent du catalogue
- Aucun écart visible (comparaison avant/après dans le navigateur)
- Restent dans le moteur : noms et descriptions du catalogue d'objets, libellés des gains de la note, `annonceAchat`

## 0.91.0 — 2026-12-21

Storklang v2, étape 15 : le voyage (Ta route, fiche d'étape, récompenses d'étape et de palier, carnet de famille, fiche d'allié, bandeau d'étape) lit ses textes dans le catalogue.

- `src/i18n/fr/voyage.ts` ; `fmt()` suit la langue d'interface
- Aucun écart visible
- Restent dans le moteur : titres et sous-titres des nœuds de la route (`buildPath`), libellé de palier

## 0.90.0 — 2026-12-21

Nouvelle scène d'accueil : la chasse des cigognes. Barza au milieu d'une troupe de cigognes adultes qui pêchent dans un étang rose, au coucher du soleil (grand demi-soleil et son reflet, poisson qui saute, une cigogne remonte avec sa prise).

- Rotation : crépuscule (moment « soir ») du printemps et de l'été (`src/engine/scene-rotation.ts`)
- Calques WebP + CSS de 12 s comme le feu et les lavandes : `src/ui/home/feu3q/chasse.html` et `feu3q/chasse/` (~340 Ko, chargés seulement quand la scène est montrée), préfixe `chs-`
- Réplique de Barza : « Ce frumos apune soarele! » ; zone tactile et saut au toucher ; réglage « réduire les animations » respecté
- Les ronds dans l'eau passent sous Barza (ils se voyaient à travers sa tête)

## 0.89.0 — 2026-12-21

Storklang v2, étape 14 : le premier lancement (accueil de Barza, vérification de la voix, objectif du jour, sauvegarde) et le test de positionnement lisent leurs textes dans le catalogue.

- `src/i18n/fr/onboarding.ts` ; `goal-unit.ts` supprimé (ses deux textes sont dans le catalogue)
- Seul écart visible : apostrophes droites passées en typographiques (’)
- Restent dans le moteur : points forts et points à travailler du résultat, libellés de palier de l'échelle

## 0.88.0 — 2026-12-21

Storklang v2, étape 13 : Lire & parler (accueil de l'onglet, liste des histoires, lecteur, répétition à voix haute) lit ses textes dans le catalogue.

- `src/i18n/fr/lire.ts` ; `allyFull()` pour les noms complets des personnages
- Seul écart visible : néant
- Restent dans le moteur : titres de section des histoires (`sectionTitles`), messages de questions

## 0.87.0 — 2026-12-21

Storklang v2, étape 12 : les « marches » de grammaire et de conjugaison (Aujourd'hui › Apprendre) lisent leurs textes dans le catalogue. Le dossier `ui/jour` est terminé.

- Ajouts à `src/i18n/fr/jour.ts` (groupe `marche`) ; textes communs réutilisés (`commun.*`, `sessionJour.*`)
- Aucun écart visible
- Reste lié aux cœurs : l'étiquette « marche » passée à la page « plus de cœurs » (donnée, pas affichée telle quelle)

## 0.86.0 — 2026-12-21

Storklang v2, étape 11 : le déroulé de la session du jour (scène, exercices, jeu des trous, jeu de la vendange, page de fête de fin) lit ses textes dans le catalogue.

- Ajouts à `src/i18n/fr/jour.ts` ; `allyShort()` remplace trois copies du tableau des prénoms d'alliés
- Seul écart visible : néant (apostrophes de ces écrans déjà typographiques, sauf « Touche les mots dans l’ordre » passée en ’)
- Reste dans `ui/jour` : Marche (grammaire pas à pas)

## 0.85.0 — 2026-12-21

Storklang v2, étape 10 : la session du jour (barre d'étapes, bilan, fil du jour de l'accueil) lit ses textes dans le catalogue.

- `src/i18n/fr/jour.ts` ; « Bravo, Léo ! » reprend le nom via `profil.nom`
- Seul écart visible : néant (les apostrophes de ces écrans étaient déjà typographiques)
- Restent dans `ui/jour` : Scène, Exercices, Marche, jeux Trous et Vendange, FeteFin

## 0.84.1 — 2026-12-21

Scène des lavandes : nuages redessinés avec moins de facettes (grands pans pliés en demi-dômes, sommet éclairé côté soleil, ventre plat), petit nuage écarté des rayons du soleil.

## 0.84.0 — 2026-12-21

Storklang v2, étape 9 : le Profil et ses sous-écrans (Profil, Statistiques, Objectifs CECR, Réglages, fenêtres d'explication) lisent leurs textes dans le catalogue.

- `src/i18n/fr/profil.ts` ; `periodOptions()` remplace `PERIODS` (libellés), `SKILL_LABELS` et `criterionLabel` quittent le moteur
- Dates et nombres suivent la langue d'interface (`localeOf()`)
- Seul écart visible : apostrophes droites passées en typographiques (’)
- Reste : le nom « Léo » du Profil (clé `profil.nom`, à brancher sur le profil), les libellés de palier du moteur

## 0.83.0 — 2026-12-21

Storklang v2, étape 8 : la séance de conjugaison (tableau, choix du temps, sprint, roulette, boss) lit ses textes dans le catalogue.

- `src/i18n/fr/conjSession.ts` ; textes communs réutilisés (`quiz.*`, `commun.*`)
- Seul écart visible : apostrophes droites passées en typographiques (’)
- Restent : libellés de temps et de groupes du moteur, étiquette de pause « séance »/« boss » passée aux cœurs

## 0.82.0 — 2026-12-21

Storklang v2, étape 7 : les écrans de conjugaisons (accueil, temps, fiche verbe, liste, préparation, boss) lisent leurs textes dans le catalogue.

- `src/i18n/fr/conj.ts` ; variable `t` du temps renommée `tid` dans `ConjTemps`
- Seul écart visible : apostrophes droites passées en typographiques (’)
- Restent : la session de conjugaison (`ConjSession`) et les libellés de modes, de temps et de groupes du moteur

## 0.81.0 — 2026-12-21

Nouvelle scène d'accueil : Barza dans un champ de lavandes, l'été, en plein jour (dans la rotation avec le feu et la plage).

- Calques WebP rendus depuis la maquette 3D (comme le feu) + soleil de la scène du feu + boucle CSS de 12 s : papillon rose, Barza sent la lavande, éternue dans un nuage de pollen, le papillon se pose sur son bec ; vent irisé sur les épis, nuages en papier plié
- `src/ui/home/feu3q/lavandes.html` (classes `lvd-`) et `feu3q/lavandes/*.webp` (~180 Ko, chargés seulement quand la scène s'affiche)
- Toucher Barza : « Ce bine miroase levănțica! »

## 0.80.0 — 2026-12-21

Storklang v2, étape 6 : la session d'exercices de grammaire (leçon, rappel, boss) lit ses textes dans le catalogue (rien ne change à l'écran).

- `src/i18n/fr/gramSession.ts` ; les textes déjà présents côté Quiz sont réutilisés
- Les dates (« le lundi 4 janvier ») suivent la langue d'interface
- Restent : étiquettes de pause enregistrées (« leçon », « rappel ») qui servent de données, et les consignes du moteur

## 0.79.0 — 2026-12-21

Storklang v2, étape 5 : l'onglet Apprendre (accueil, leçon, thème de grammaire) lit ses textes dans le catalogue (rien ne change à l'écran).

- `src/i18n/fr/apprendre.ts` : Apprendre, Lecon, GramTheme, Bientot
- Restent dans le moteur : raison de la leçon recommandée, titres de thèmes et de boss ; la session de grammaire suit dans la PR d'après

## 0.78.0 — 2026-12-21

Storklang v2, étape 4 : les écrans des cartes de vocabulaire lisent leurs textes dans le catalogue.

- `src/i18n/fr/cartes.ts` : session de révision, Mes cartes, Points faibles, Fiche carte, Journal d'erreurs, Mémo ; genres et étiquettes de formes partagés
- `src/i18n/helpers.ts` : sens d'une carte (« RO → FR »), locale des dates, étiquette de forme, message coupé autour d'un mot (titre de réinitialisation)
- Seul écart visible : apostrophes droites passées en typographiques (’)
- Restent dans le moteur : états des cartes (« Maîtrisée »…), « Déjà vus », périodes du journal, libellés de l'historique

## 0.77.0 — 2026-12-21

Storklang v2, étape 3 : le Quiz (écran de jeu et feuille de préparation) lit ses textes dans le catalogue.

- `src/i18n/fr/quiz.ts` : écran de jeu, correction, rattrapage, combat de boss, sortie du quiz, feuille de préparation ; pluriels dans les messages
- Changements minimes à l'écran : apostrophes droites passées en typographiques (’), et « Tes 1 réponse est gardée » devient « Ta réponse est gardée »
- Restent dans le moteur (étape « messages du moteur ») : consignes des exercices, félicitations, noms des types d'exercices

## 0.76.0 — 2026-12-21

Storklang v2, étape 2 : l'onglet Réviser lit ses textes dans le catalogue (rien ne change à l'écran).

- `src/i18n/fr/reviser.ts` : étapes du jour, leçons à revoir, quiz mélangé, outils ; pluriels (« carte t’attend / cartes t’attendent ») dans les messages
- Le cliquet « plus de texte en dur » couvre aussi `Reviser.svelte`

## 0.75.1 — 2026-12-21

Accueil, scène du feu : la tête de Barza est bien enfoncée dans son écharpe (demande de Léo).

- Tête descendue d'environ 1 % et découpée par l'écharpe dans les 7 variantes du feu (couleurs inchangées)
- Pivot du cou ajusté d'autant pour les mouvements de tête

## 0.75.0 — 2026-12-21

Storklang v2, étape 1 : le socle des textes d'interface (rien ne change à l'écran).

- `t('clé', { variables })` (`src/i18n/`) : catalogue français par domaine (`src/i18n/fr/`), clés vérifiées par TypeScript, pluriels selon la langue, secours anglais puis français pour les autres langues
- La barre d'onglets et l'Accueil lisent leurs textes dans le catalogue ; les libellés d'onglets ne sont plus dans le routeur
- Contrôles : `tests/i18n.test.ts` (catalogue, pluriels, secours) et `tests/i18n-no-hardcoded.test.ts` (cliquet : un écran extrait ne doit plus contenir de texte en dur)

## 0.74.0 — 2026-12-21

Storklang v1, étape 7 (dernière) : la documentation rejoint le dépôt (rien ne change dans l'application).

- `docs/format-contenu-2.md` : les 12 règles du format de contenu 2, lecture des textes par `tx()`, convertisseurs, sauvegarde schéma 3 et points restant à décider
- `PRODUCT.md` aligné sur Storklang (cible grand public, 7 langues, niveaux A1-C2, offre, stores) ; `README.md` pointe vers le nouveau document et le schéma `pack-2`

## 0.73.0 — 2026-12-21

Storklang v1, étape 6 : les marches (exercices pas à pas de grammaire et de conjugaison) passent au format 2 (rien ne change à l'écran).

- 33 marches de grammaire et 33 de conjugaison : titre, bulle de Barza, coup de pouce et explications d'erreur rangés par langue ; phrases roumain/français et réponses inchangées
- Tous les fichiers de contenu sont désormais au format 2, à l'exception des réponses du test de niveau et des questions d'histoires (la langue de la réponse reste à décider avec la 2e langue apprise)

## 0.72.0 — 2026-12-21

Nouvelle scène d'accueil en automne : Barza au bord de l'étang, sous les feuilles qui tombent.

- Jour (aube, journée, soir) : feuilles d'érable, de tilleul et de chêne qui tombent et flottent, canard colvert en papier plié ; une feuille se pose sur la tête de Barza puis s'envole quand elle s'ébroue
- Nuit : croissant de lune plié et son reflet, canard immobile
- Rotation d'automne : le feu et l'étang d'automne alternent à chaque ouverture ; la scène n'apparaît jamais hors de l'automne
- Toucher Barza : « Câte frunze! » (Que de feuilles !)

## 0.71.0 — 2026-12-21

Storklang v1, étape 5 : les histoires de lecture, le test de niveau et le calendrier des fêtes passent au format 2 (rien ne change à l'écran).

- Histoires (8) : lieu et titres de paragraphes rangés par langue ; la note « MD » devient une variante régionale (`region`) ; titre roumain et sa traduction restent une paire
- Test de niveau : consignes, titres de blocs et noms de compétences rangés par langue
- Calendrier des fêtes : indication « quand » rangée par langue ; noms et saluts restent des paires ro/fr
- Restent au format 1 : les marches (exercices pas à pas), dont les textes seront convertis dans la prochaine étape

## 0.70.0 — 2026-12-21

Storklang v1, étape 4 : le voyage, la quête et les scènes du jour passent au format 2 (rien ne change à l'écran).

- Voyage (8 étapes, 6 alliés), quête (8 villes) et 4 fichiers de scènes rangent leurs textes explicatifs par langue : `{ "fr": "…" }` ; noms propres, titres de scènes roumains et répliques ro/fr restent tels quels
- La note « MD » d'une réplique d'allié devient une variante régionale (`region`)
- Le code lit ces textes par langue avec secours ; un test du convertisseur couvre les trois formats

## 0.69.0 — 2026-12-21

Storklang v1, étape 3 : les fichiers de référence passent au format 2 (rien ne change à l'écran).

- Objectifs CECR (78 « je peux… »), glossaire (30 termes) et fiches de temps (12) rangent leurs textes par langue : `{ "fr": "…" }`, sans en modifier un seul
- Les exemples roumain/français restent des paires ; le code lit les textes par langue avec secours
- Convertisseur `scripts/convert-ref-v2.ts` (idempotent) et test qui vérifie que les fichiers du dépôt sont déjà convertis

## 0.68.0 — 2026-12-21

Storklang v1, étape 2 : le contenu des packs passe au format 2, prêt pour 7 langues (rien ne change à l'écran).

- Les 19 packs (grammaire, conjugaisons, famille, histoires, 15 fêtes, jeu d'exemple) portent leur langue apprise (`lang`) et les langues de leurs explications (`sources`)
- Les textes en français seul (titres, leçons, pas à pas, consignes, explications, notes d'usage) sont rangés par langue : `{ "fr": "…" }` ; aucun texte n'est modifié ni déplacé ailleurs, un test le prouve sur 3 vrais packs
- « MD » devient une variante régionale (`region`) ; niveaux A1, A2 et C2 acceptés
- Le code lit les textes par langue avec secours (langue demandée, puis anglais, puis français) ; la langue de l'interface vient des réglages (français par défaut)
- Contrôles par langue à chaque build : explications présentes dans chaque langue annoncée, mot dans la langue apprise, cédille roumaine interdite, cyrillique seul pour le russe
- Convertisseur `scripts/convert-content-v2.ts` (idempotent) ; schéma `content/schema/pack-2.schema.json`
- Les autres fichiers de contenu (scènes, marches, histoires, quête, test de positionnement, voyage…) passeront au format 2 dans les versions suivantes

## 0.67.0 — 2026-12-21

Storklang v1, étape 1 : la sauvegarde passe au schéma 3, neutre en langue (rien ne change à l'écran).

- Les cartes ne portent plus la langue dans leur nom : `#ro-fr` devient `#rec` (comprendre) et `#fr-ro` devient `#prod` (produire) ; idem pour les QCM (`qcm-rec`, `qcm-prod`). Choix de Léo : « grand ménage maintenant »
- Les réglages notent la langue apprise (`ro`) et celle de l'interface (`fr`) ; la voix choisie est rangée par langue
- Mise à niveau de la base « tout ou rien », avec une copie de sécurité des données d'avant gardée sur le téléphone ; une sauvegarde exportée d'une ancienne version s'importe toujours (migration 2 → 3)
- Rattrapage pendant 30 jours : si un onglet resté sur l'ancienne version écrit encore avec les anciens noms, l'ouverture suivante les convertit (en gardant la version la plus avancée d'une carte en double) ; la copie de sécurité est supprimée au bout de 30 jours
- Une version plus récente ouverte ailleurs fait recharger l'onglet (plus jamais de code périmé qui écrit dans la base) ; le service worker ne lance jamais la mise à niveau lui-même
- Une session mise en pause avant la mise à jour reprend avec les nouveaux noms (ses réponses rapportent bien de l'XP)
- Écran de secours « Mise à jour impossible » (seulement si la conversion échoue) : tes données restent intactes et un bouton permet de les exporter
- Tests : équivalence sur une sauvegarde réaliste (90 cartes, 267 révisions, 54 réponses de quiz, 20 erreurs) dont la photo a été prise par le code d'avant : XP, série, cartes, file du jour, statistiques, erreurs identiques ; panne en cours de route sans effet ; onglet périmé rattrapé ; export de secours réimportable. Relecture par un agent senior faite, ses remarques corrigées
## 0.66.3 — 2026-12-21

Marches de grammaire et de conjugaison : en-tête rangé, croix qui marche (retours de Léo).

- La croix ouvre enfin la feuille « Quitter cette marche ? » : ses styles manquaient, elle s'affichait sous l'écran, hors de vue, et ne marchait pas non plus sur l'écran d'intro
- Échelle d'étapes en mots courts sur une ligne (Voir, Aidé, Seul, Varier, Bravo) : plus de texte qui déborde de sa pastille, à 360 et 320 px
- Contexte en 2 lignes : « Session du jour · grammaire » avec les cœurs, puis le titre de la marche seul (2 lignes au plus)
- Compteur à chiffres de largeur fixe, croix alignée sur la marge

## 0.66.2 — 2026-12-21

Scènes de l'accueil : flocons du renard et yeux fermés.

- Les flocons de la scène du renard (et les éléments animés de la plage et de l'étang gelé) apparaissent enfin : une ancienne feuille de style de l'accueil (`feu.css`) les cachait parce que le bloc de la scène portait la classe `feu`. Le bloc s'appelle maintenant `scenes`
- Barza a les yeux fermés dans toutes les scènes du feu (plus de clignement)

## 0.66.1 — 2026-12-21

Scène du feu d'hiver : neige rosée à l'aube et au crépuscule (feux d'hiver validés par Léo).

- Sol et neige teintés de rose à l'aube et d'orangé au crépuscule, pour suivre le ciel
- La boule de neige qui tombait sur la tête de Barza est retirée des 4 feux d'hiver

## 0.66.0 — 2026-12-21

Accueil : les scènes tournent à chaque ouverture de l'app (demande de Léo).

- À chaque ouverture (ou retour au premier plan après 10 min d'absence), on passe à la scène suivante parmi celles valables pour la saison et le moment de la journée ; jamais deux fois de suite la même quand il y en a plusieurs
- Hiver, aube, jour et crépuscule : le feu (nouvelles variantes aube, jour et crépuscule), le renard et le nid, l'étang gelé (la version de jour sert aussi à l'aube et au crépuscule)
- Hiver, nuit : l'étang gelé de nuit et le feu de nuit
- Été, jour et nuit : la plage (crabe, coquillages, vagues), avec le feu
- Printemps (aube, jour, crépuscule) : l'étang sous la pluie, avec le feu ; automne : le feu
- Pas de météo : le téléphone ne la donne pas hors ligne, et l'app n'appelle aucun service pour ça ; l'étang sous la pluie est donc simplement dans la rotation du printemps
- Une seule scène est chargée (environ 50 Ko compressés pour une scène vectorielle) ; la table de rotation est dans `src/engine/scene-rotation.ts` (une ligne par nouvelle scène), testée
- Zone tactile de Barza et petite phrase propres à chaque scène
- La scène du feu (retirée en 0.65.1) revient, mais seulement comme une des scènes de la rotation

## 0.65.2 — 2026-12-21

Accueil : la phrase de Barza tient sur une ligne.

- Phrases de Barza sous la scène (étape suivante, fin de session, série) raccourcies pour tenir sur une ligne à 360 px
- Garde CSS : la phrase ne passe jamais à la ligne (ce qui déborde est coupé)

## 0.65.1 — 2026-12-21

Accueil : retour de la scène de l'étang (choix de Léo : la scène du feu en trois-quarts n'est pas branchée pour l'instant).

- Annule la 0.65.0 (scène du feu, images WebP et leur mise en cache hors ligne retirées)
- La scène du feu reste disponible hors de l'app (page de démo et sources du projet)

## 0.65.0 — 2026-12-21

Accueil : la scène du feu refaite en trois-quarts remplace l'étang (choix de Léo).

- Barza sur une patte, adossé au noyer, le feu devant lui ; paysage, soleil ou lune de la saison (printemps aube, été jour, automne soir, hiver nuit)
- Boucle de 12 s : escarbille suivie du bec, feuille sur la tête, ébrouement, Barza s'adosse, bûche qui craque ; il cligne des yeux
- Calques WebP rendus depuis la maquette 3D (environ 110 Ko par saison) : la page n'affiche que la saison du moment ; les 4 saisons sont mises en cache hors ligne (environ 380 Ko)
- Ailes et queue moins striées (2 rangs de plumes, 3 pennes) ; un peu plus d'espace entre la carte « Session du jour » et la scène
- La scène de l'étang reste dans le code mais n'est plus affichée

## 0.64.1 — 2026-12-21

Accueil : la jauge d'XP remonte (retours de Léo).

- Scène de l'étang légèrement rognée en bas (1,38 / 1 au lieu de 1,3 / 1, Barza reste entière)
- Carte « Session du jour » un peu plus compacte (marges, titre, puces)
- Sur un Pixel 7, la jauge d'XP remonte d'environ 37 px et se voit en entier au-dessus de la barre du bas
- Feu, cœur et glace se rangent contre le profil, à droite

## 0.64.0 — 2026-12-21

Nouvelle scène de l'accueil : Barza à l'étang (storyboard et scène validés par Léo).

- **Scène de l'étang** à la place de la scène du feu : vue en plongée trois-quarts, Barza debout sur sa berge, yeux fermés en sourire, joues roses, écharpe rouge ; grand étang en facettes de papier, nénufars plissés et fleurs, pluie qui fait des cercles, petit cygne en papier qui fait le tour de l'étang
- Boucle de 12 s : grosse goutte sur le reflet de Barza et petit sursaut (3 s), Barza s'ébroue avec des gouttelettes (7 s), tête qui suit le cygne
- Un seul SVG (~190 Ko, ~50 Ko compressé), sans filtre, chargé à part ; s'arrête avec les animations réduites et pendant le défilement
- Pastille de langue en haut à gauche : le mot « Roumain » disparaît, on garde le drapeau et B1 (le nom reste dans le libellé d'accessibilité)
- La scène ne change plus selon l'heure ni la saison (l'annonce de nouvelle saison dans la phrase de Barza reste) ; les accessoires du Vestiaire ne s'affichent pas encore sur cette Barza

## 0.63.0 — 2026-12-20

Correctifs de l'accueil (retours de Léo).

- **Carte du duel** nettoyée : ~156 px au lieu de ~190, toute la carte est le bouton, texte sur 3 lignes courtes
- **Boutique, vestiaire et salle des trophées** quittent l'accueil et passent dans le Profil (sous la liste du carnet)
- **Prochaine fête** : seulement la veille (le calendrier complet reste dans Profil > Fêtes)

## 0.62.0 — 2026-12-20

Accueil version « designer » et fête de fin de session (validés par Léo).

- **Fête de fin (F1+)** : une fois par jour, quand les 3 étapes sont faites, page plein écran : les 3 crans s'allument avec onde et éclats, flash, rayons, confettis, Barza bondit. Le duel arrive avec son intérêt en une ligne (« 5 questions sur tes mots du jour… »), « Relever le défi » ou « Plus tard »
- **Le duel remplace la carte de session** (cercle à 3 crans, boss à droite ; état gagné vert, perdu neutre « Rien de perdu »). Retour par « Plus tard » : transition « La jauge s'enroule »
- **Jeu bonus** retiré de l'accueil (le code des 4 jeux reste pour l'instant)
- Tuiles À revoir et Ta route côte à côte, bloc « Bientôt » grisé (Parler avec Lilia, Niveau par compétence), pastille de langue Roumain B1 (non cliquable)

## 0.61.0 — 2026-12-20

Nouvel accueil « bento » (maquette validée par Léo) : la session du jour passe en tête, la scène de Barza juste dessous.

- **Carte « Session du jour »** : un seul bloc rouge avec la durée de toute la session (≈ 9 min) à côté du titre, une jauge de 3 traits lumineux (un par étape), le nom de l'étape (Vocabulaire, Grammaire et conjugaison, Synthèse), le détail (« 3 mots à revoir + 5 nouveaux ») et trois puces d'étapes. Une fois la session faite, le bloc devient vert « Session accomplie »
- Les étapes ne sont plus cliquables une par une : le bloc lance l'étape en cours (Apprendre et Réviser restent dans la barre du bas)
- La scène de Barza passe sous la carte, son ciel vide est rogné
- **Jeu du jour** : « Gagne ❤ chaque jour » avec le vrai cœur à la place du mot (carte, bouton compact et état « gagné »)
- Pas encore là (versions multilingues) : sélecteur de langue, carte Parler avec l'IA, niveau par compétence

## 0.60.0 — 2026-12-20

Moins de saccades sur l'accueil et le Jeu du jour.

- Les petits ruisseaux et traits de vent des scènes (Vulpița et accueil) étaient animés par un tracé qui obligeait à redessiner toute la scène à chaque image ; ils glissent maintenant en transparence/déplacement, sans changer l'aspect

## 0.60.0 (suite) — 2026-12-20

Cartes vives, explosions de papier et Braise teintée (choix de Léo : Supernova, Collision, V2 blanc et or, dos D1, flamme F1, note de verre S1).

- **Associe les paires** : cartes blanches qui s'allument en or lumineux au toucher puis passent au vert ; à chaque paire, une « supernova » de papier plié (éclair, onde, rayons, gerbe d'éclats) ; à la dernière, une supernova géante et « Parfait ! » si aucune erreur
- **Hora perechilor** : dos de carte épuré (corail, un seul pli, petit losange), carte retournée en or lumineux ; les deux cartes d'une paire foncent au centre et se percutent, puis reviennent en vert ; à la fin les cartes foncent toutes ensemble au centre. Correctif : les deux cartes d'une vraie paire ne passent plus brièvement en rouge
- **Son d'une paire** : une seule note de verre douce, plus haute à chaque paire (le final et le « Bravo » gardent leur musique)
- **Braise des boutons** : la flamme prend la teinte du bouton (vert clair lumineux pour « Entrer » du Jeu du jour, lilas pour le bonus, or pour le coffre, etc.) ; les boutons rouges gardent la Braise orange
- Animations réduites : plus aucune explosion ni mouvement, seulement les couleurs et le son

## 0.59.0 — 2026-12-20

- **Page d'encouragement « Le cri »** (animation n° 13 de la planche origami, choisie par Léo) : fond orange-rouge à rayons qui tournent, Barza origami fonce vers l'écran, « HAI ! » éclate avec éclair, onde de choc et secousse, piste d'arrivée qui se remplit. Même son, mêmes règles (une fois par session, aucun gain). Animations réduites : page fixe

## 0.58.0 — 2026-12-20

Corrections de la session du jour, des séries et des gels.

- **Série validée à la moitié de l'objectif** : 200 → 100, 400 → 200, 600 → 300, 900 → 450 (les jours passés gardent l'ancien seuil de 100 XP, aucune série existante n'est cassée). La page « La flamme » s'ouvre dès que le seuil est atteint, même si tu quittes l'exercice avant la fin
- **Gel** : explication réduite à l'essentiel, bouton « Geler ma série · 300 lei » pour acheter un gel directement
- **Page coffre ouvert** : plus d'explication sur le fonctionnement des séries
- **« terminée » doré** de la session du jour de nouveau lisible sur Android ; pastille « Objectif atteint » plus contrastée
- **Quiz** : « Rattrapage 1/2 » au lieu d'un compteur bloqué à 10/10 pendant les deuxièmes essais ; après le bilan du quiz du jour, retour à l'accueil
- **Accueil** : l'animation du bouton Apprendre puis Quiz se joue aussi au retour d'une session (l'écran lisait d'abord l'ancienne étape) ; lien « Calendrier des fêtes » dans le calendrier de série et sous la prochaine fête
- **Objets pendant un exercice** : un toucher ouvre une courte fiche (effet, « Utiliser », croix)
- **Défis d'alliés** : seulement après le mini duel du jour
- **Badge débloqué** : animation (médaille, lueur, confettis, fanfare) quand il est à l'écran
- **Mini duel** : la musique « Hora espiègle » accompagne l'apparition

## 0.57.0 — 2026-12-19

Nouvelle carte du Jeu du jour (choix de Léo, variante A).

- **Accueil** : Vulpița en très grand à droite, son corps chevauche le bord droit d'un grand bloc vert (oreilles et queue dépassent en haut, pieds au bas du bloc), avec un bouton « Entrer »
- **Jeu fait** : même vert, Vulpița fière, « ✓ Cœur gagné » et « Prochain jeu demain »
- Libellé en vert foncé en Ivoire (contraste AA), respiration douce de Vulpița (coupée si animations réduites), taille proportionnelle sur petit écran

## 0.56.0 — 2026-12-19

Scène du feu épurée sur l'accueil (choix de Léo).

- **Accueil** : la scène perd son décor et son cadre. Barza (agrandie, à gauche), le feu (au centre) et l'astre (agrandi, à droite) sont posés directement sur le fond de l'accueil, en thème Ivoire comme en sombre
- **Astres** : soleil entier le jour ; à l'aube et au soir, demi-soleil couché derrière une colline à 3 pics ; la nuit, lune en origami blanc bleuté, croissant presque refermé ; soleil jaune d'hiver en hiver
- **Saisons** : fleurs et pétales de cerisier au printemps, 4 tournesols en été, citrouilles et feuilles qui tombent en automne, tas de bûches enneigé et flocons en hiver
- **Fluidité** : plus de filtre « papier » ni de fusion de couleurs sur toute la scène, scènes deux fois plus légères
- Les pages plein écran (fête du jour, arrivée) gardent la scène complète

## 0.55.0 — 2026-12-19

Troisième passe UX/UI.

- **Conjugaisons** : le tableau du verbe du jour passe sur une seule colonne sous 360 px, « el / ea » et « ei / ele » ne se coupent plus


## 0.54.0 — 2026-12-19

Seconde passe UX/UI (suite de la 0.53.0).

- **Quiz** : « Valider » et « Je ne sais pas » restent collés en bas de l'écran, même sur 320 × 568
- **Accueil** : le titre « Bună dimineața » s'adapte à la largeur (plus de passage sur 2 lignes sur les petits écrans)
- **Cibles et textes** : puces de la boutique à 44 px, légendes des personnages (scènes, exercices) et paliers de marche à 12 px minimum, détails des trophées à 12,5 px



## 0.53.0 — 2026-12-19

Passe UX/UI (demande de Léo) : exercices plus accessibles, Jeu du jour sans défilement, pictogrammes en origami.

- **Exercices et jeux plein écran** : une marge basse commune (zone sûre du système + 24 px minimum) sous les réponses et le bouton Valider, sur toutes les tailles d'écran ; les anciens calculs de hauteur (dvh) ne font plus défiler l'écran de quelques pixels
- **Jeu du jour** : la ligne « Palier » est retirée des règles, les règles sont raccourcies, la scène de Vulpița est plus basse et « Commencer » est collé en bas : cliquable sans défiler, même sur 320 × 568
- **Scène de la session du jour** : « Tout écouter » et « On s'entraîne » collés en bas
- **Origami** : 9 pictogrammes (statistiques, erreurs, médaille, coupe des records, livre, points faibles, cartes, calendrier, étoile) remplacent les icônes pixel 8×8 ; la vendange de la session du jour utilise le décor de Vulpița et les grappes origami
- Code : scripts/origami/src/troupe2.js (SHOP ui*), ui/progress/PixIco.svelte (même nom, rendu origami)

## 0.52.1 — 2026-12-19

Défilement plus fluide sur l'accueil (retour de Léo : « ça lag quand on scrolle »).

- **Cause mesurée** : la scène du feu (≈ 80 animations en continu dans un grand SVG à ombres et texture papier) redessinait toute l'image à chaque image, même hors écran et pendant le défilement : ≈ 280 ms de calcul par seconde sur un PC, plusieurs fois plus sur un téléphone. Les autres pages (trophées, Ta route, boutique, Réviser, Apprendre) sont statiques et légères au défilement.
- **Pause hors écran** : la scène s'endort quand elle sort de l'écran et repart quand elle revient (rendu identique). Travail de rendu hors écran : 280 → 20 ms/s (−92 %).
- **Pause pendant le défilement** : la scène se fige le temps du geste et repart 250 ms après. Travail pendant le défilement : 280 → 35 ms/s (−88 %).
- Code : ui/fx/endormir.ts (action `use:endormir`), classe `endormi` dans app.css.

## 0.52.0 — 2026-12-19

Réviser et Apprendre en « escalier » (planche « Réviser et Apprendre », option A choisie par Léo le 2026-12-19).

- **Trois marches numérotées** en losange plié sur chaque page : seule la marche du moment est dépliée, avec son bouton Braise ; toucher une autre marche l'ouvre. Anneau « x/3 » dans l'en-tête, Barza fière quand tout est fait.
- **Réviser** : tes cartes du jour, une leçon à revoir, quiz mélangé. Les outils (Points faibles, Mes cartes, Calendrier) passent en 3 tuiles dessous ; la prévision des 7 jours reste dans Calendrier.
- **Grammaire** : la leçon du jour (gardée toute la journée) en comprendre, s'exercer (ou revoir) et défi du boss de son thème ; « Leçon suivante » une fois tout fait. Toutes les leçons repliées dessous, avec l'avancement en points, et le mémo.
- **Conjugaisons** : le verbe du jour en l'écouter, compléter son tableau du présent, sprint de 60 secondes. Tableaux à revoir, autres entraînements en pastilles, boss des irréguliers dessous.
- Le quiz lancé, le verbe écouté, le tableau et le sprint se cochent dans le navigateur pour la journée.

## 0.51.0 — 2026-12-19

Achat en boutique : une animation à chaque achat, une fête pour les objets chers (choix de Léo : tampon, Hora de noce, seuil 600).

- **« Cumpărat! »** (~1,6 s) : le bon d'achat en papier monte du bouton, un tampon s'abat (secousse de la scène, vibration, pièces qui partent du solde, solde qui décompte), le talon se déchire, l'objet réapparaît avec des confettis papier. « Porter » s'ouvre et reçoit le focus à la révélation (halo). Toucher la scène passe directement à la fin.
- **Fête** (objet à 600 lei ou plus au prix catalogue, ou objet de la liste de souhaits ; jamais le gel) : guirlande de fanions, rayons dorés, bandeau « Felicitări! », Barza qui saute, canons de confettis et « Hora de noce » (~3 s, țambal, accordéon, grosse caisse).
- Animations réduites : fondu et sons, sans secousse ni vibration. Lecteurs d'écran : « Chapeau de paille acheté. Solde : 1 800 lei. »
- Code : engine/achat.ts, engine/achat-music.ts, ui/boutique/AchatScene.svelte, achat-sons.ts ; tests/achat.test.ts.

## 0.50.0 — 2026-12-19

Temps avancés de la conjugaison (choix de Léo : lot « temps manquants »).

- **5 nouveaux temps** dans Conjugaisons › Temps et modes : plus-que-parfait, conditionnel passé, subjonctif passé, futur antérieur, présomptif. Fiches pas à pas (idée, tableau, quand l'utiliser). Pack des conjugaisons 1.1.0 : formes pour 22 verbes très fréquents (les autres verbes n'ont pas ces temps pour l'instant).
- **4 marches** d'Apprendre : plus-que-parfait et conditionnel passé (B2), futur antérieur et présomptif (C1) ; niveau C1 ajouté. Le subjonctif passé est invariable (« să fi + participe ») : fiche seulement, pas de marche.
- Contenu relu par un relecteur indépendant : oral (« o fi », passé composé à la place du plus-que-parfait) nuancé, exemples du présomptif naturalisés. Doute natif restant : registre des exemples du subjonctif passé et du futur antérieur (écrits).

## 0.49.0 — 2026-12-19

Marches d'Apprendre : niveaux B1+ et B2 (choix de Léo, option A, 2e partie).

- **19 nouvelles marches**, à la suite des B1 (on passe de l'une à l'autre dans l'ordre) : le niveau s'affiche dans l'en-tête de la marche.
- **Grammaire** (8) : B1+ unui / unei / unor, « ți le dau », al / a avec un adjectif, cărora ; B2 îmi pare rău / mi-e dor, i-am / le-am, pluriels à apprendre (orașe, ouă, picioare), reprise « lui Ion îi dau ». 80 exercices, relus.
- **Conjugaison** (11) : B1+ irréguliers du présent, participes irréguliers, imparfait, futur « am să », subjonctif après « vreau să », conditionnel ; B2 présent à alternance, passé composé varié, futur « voi », subjonctif 3es personnes, impératif négatif.
- Les temps absents du pack (plus-que-parfait, conditionnel passé, subjonctif passé, présomptif, futur antérieur) demandent d'ajouter leurs formes aux verbes : prochain lot.

## 0.48.0 — 2026-12-19

Salle des trophées (planche validée par Léo le 2026-12-19 : médaille frappée T3, étagère S1, barème A, 6 trophées spéciaux).

- **30 médailles frappées** en origami et métal (cordon mărțișor, effigie en relief, losanges du palier) : 8 super boss, 16 boss et mini boss (Apprendre et mini duel cumulés), 2 jeux du jour, 4 jeux bonus. Bronze, argent, or ; l'or a un reflet qui passe.
- **Barème** : boss 1 · 3 · 5 victoires dont 1 sans faute pour l'or ; jeux du jour 1 · 10 · 25 et jeux bonus 1 · 7 · 20, dont 1 partie parfaite pour l'or. Une victoire comptée par jour et par trophée, jamais de palier perdu, ni XP ni lei pour un palier.
- **6 trophées spéciaux** : La revanche, Duel parfait, Tableau de chasse, Les clés des villes, Le nid retrouvé (pièce unique en or), Le calendrier complet.
- **Accueil** : étagère entre « Ta garde-robe » et « Prochaine fête » (5 dernières médailles, compte par métal, prochain palier avec sa jauge). **Vitrine** (#/accueil/trophees) par famille, fiche avec médaille qu'on incline du doigt et paliers.
- **Montée de palier** sur l'écran de victoire (boss, super boss, conjugaison, duel, jeux, fêtes) : la médaille se replie et revient dans le nouveau métal, éclats de papier, Verre chantant (une note par palier).
- **Super boss rejouables** une fois vaincus (« Revanche d'honneur ») pour viser l'argent et l'or.
- **Reprise** : les boss déjà vaincus reçoivent leur bronze ; les jours de jeu du jour et de jeu bonus déjà gagnés comptent pour leur jeu.

## 0.47.0 — 2026-12-19

« Ta route » en chemin (planche « Ta route en cheminement », proposition A « Sentier plié » choisie par Léo).

- La page Voyage devient un chemin en S qui descend de Chișinău à Ungheni. Chaque ville a sa bande de couleur collée en haut, et ses étapes sont en papier plié : arrivée, coffre de la ville, fiche culture (bientôt), les 2 boss d'Apprendre, puis le super boss. À Ungheni, les retrouvailles avec Cocostârc.
- Barza se tient à côté de l'étape « À toi ! ». Toucher une étape ouvre sa fiche avec son bouton : Combattre, Défier, Ouvrir le coffre, Rejouer, ou « Session du jour » quand il manque de l'XP pour le super boss.
- La page s'ouvre sur ta position, et un bouton rond t'y ramène. Les règles d'ouverture ne changent pas (XP + super boss).

## 0.46.0 — 2026-12-18

Marches d'Apprendre plus longues et plus variées (choix de Léo, option A).

- **10 exercices par marche** : les 6 à trou, puis 4 « Autrement » (nouvelle étape « Autrement » dans l'échelle). Grammaire : remettre la phrase en ordre, trouver la phrase fausse (100 exercices écrits, relus). Conjugaison : choisir le temps d'une forme, compléter le tableau (construits depuis les formes du pack ; impératif : tableaux seulement).
- Marche franchie à 7 réussites du premier coup sur 10 (les deux tiers). Encouragement de Barza aux 3/4 (après la 8e réponse).
- Titre corrigé : « Le pluriel : -e, -i ou -uri ». Suite prévue : niveaux B1+ / B2 et nouvelles notions.

## 0.45.0 — 2026-12-19

Accueil animé et pages d'incitation (planche validée par Léo le 2026-12-18).

- **Accueil** : à la 1re ouverture du jour (après les pages d'arrivée), « Bună ziua » se soulève lettre par lettre (sans vague dessous), « Léo » saute et passe au rouge clair avec des pastilles rouges et orangées, puis le bouton du jour reçoit une grosse animation (rebond, lueur, balayage, anneau, éclats, flèche). Apprendre et Quiz reçoivent la même animation la 1re fois de la journée où ils deviennent le bouton du jour. Son « Émerveillement » (harpe et clochettes) à chaque appui sur Vocabulaire, Apprendre, Quiz.
- **Session terminée** : les lettres de « Session du jour » se soulèvent, « terminée » devient doré et scintille en continu, cloches et Barza claque du bec (une fois par jour).
- **Scène de Vulpița** en origami (clairière verte, vigne, étal, ruisseau, lanternes, lucioles ; jour, soir, nuit) en tête de la page du Jeu du jour. Jeu fait : Vulpița est rentrée au terrier (vigne vendangée, lanternes éteintes, étal bâché), bouton « ✓ Fait · +1 cœur gagné ».
- **Pages « regagner un cœur »** : à la sortie d'un exercice avec 3 cœurs ou moins, une page propose le jeu bonus (d'abord) ou le Jeu du jour, avec illustration animée et son propre à chaque jeu. Jamais deux sorties d'affilée, une page par jeu et par jour, jamais à la sortie d'un jeu, plus de page de Vulpița une fois le bonus fait. « Jouer » mène à la page de présentation du jeu.
- **Pages de suggestion** « Défi d'allié » après la session du jour (Bunica : grammaire, Nea Nicu : conjugaison, Tania : quiz, Lilia : oral), d'après les 7 derniers jours (leçon à 3 erreurs ou plus, temps à 3 ratés, thème à 5 mots ratés ou en retard, 4 jours sans répéter à voix haute). 3 par jour au plus, une par catégorie, enchaînées après chaque exercice proposé ; « Plus tard » arrête la journée.
- **Retirés** : l'invitation à jouer quand les cœurs tombent à 2 ou moins (v0.39) et le halo du Chemin du jour sur la barre d'onglets.
- Écart au tableau : l'oral propose « Répéter à voix haute » (la dictée audio n'existe pas encore) ; Barza ne saute pas sur la scène de l'accueil à la fin de session (elle claque du bec).

## 0.44.1 — 2026-12-18

Corrections de Léo (navigation, jeux bonus, cœurs).

- **Navigation** : le gel apparaît à droite du cœur en haut de l'accueil (il ouvre son explication). Depuis l'accueil, le retour du sac de cœurs, de la boutique, du vestiaire, du calendrier des fêtes ramène à l'accueil, pas au Profil.
- **Bilan de grammaire** : bouton « Retour à l'accueil ». **Musique** (chill hop du début de la session du jour) pendant les exercices de grammaire, de conjugaison (hors sprint et boss) et les petits pas.
- **Plăcintele bunicii** refaites : légumes origami sans nom, planche de bois, bol brodé, Bunica qui dicte. **La drum** : la case d'arrivée ne se distingue plus des autres (ni couleur, ni texte) avant le choix.
- **Cœurs** : au plus 1 cœur rendu en fin d'exercice à 75 % de réussite. Texte du jeu bonus : « +1 cœur à la première victoire du jour. Rejouable ; rien n'est jamais perdu ici ».
- **Série validée** : le bouton « Ouvrir mon coffre » vibre par à-coups. **Coffre** : explication du bas retirée. **Mini duel** perdu : Barza triste.
- **« Encore 5 mots »** et la scène des alliés supprimés (accueil et bilan du vocabulaire).
- **Montée en difficulté** (choix de Léo) : 4 paliers (Doux, Actuel, Costaud, Expert) pour la drum, Plăcintele, Coșurile, Hora, Marché et Vendange. On monte après 2 victoires, jamais de descente ; étoiles à l'ouverture du jeu. Sauvegardé dans les succès (`palier:<jeu>:<date>`). Écart au tableau montré : drum reste en grille 5×5, pas de chrono au palier 4 des Coșuri, pas de « sans traduction » à la Hora (10 paires et moins d'essais à la place).
- **Bandeau de verdict** : toute la hauteur dynamique (dvh), plus aucun espace en dessous, testé de 320×568 à 430×932.

## 0.44.0 — 2026-12-18

Animations en origami : gel, dégel, « La flamme », coffres. Mêmes durées, sons, vibrations et textes qu'avant, seul le style change.

- **Gel** (givre en facettes + fougères + cristal, 2 cristaux max puis « ×N ») et **givre de l'accueil** fixe en origami.
- **Dégel** D1 et D2 : grandes plaques de glace (~95 px), **fil des 7 jours** avec flammes et gels (la case du jour s'allume), vraies données de la série.
- **La flamme** et page série : flamme, braises et pastilles en origami.
- **Coffres** du jour, rare, de boss et de fête en origami (calques, plis, lueur), confettis en papier.
- Accessibilité : libellés par jour, annonce 12 → 13, réduction des animations respectée, contraste Ivoire.
- À faire : le feu de la page de palier (SeriePage) reste en pixel ; sons et vibrations non vérifiés sur téléphone.

## 0.43.0 — 2026-12-18

Boutons « Plat moderne » et réaction au toucher (choix de Léo le 2026-12-18, planches comparées sur la vraie app).

- **Boutons en pilule, sans relief** : plus de lèvre, de liseré brillant ni de reflet animé. Secondaire en contour fin, désactivé inchangé. Cartes avec un filet fin, sans ombre. Lettres ă â î ș ț, mots à remettre et choix de réponse en pilules à contour.
- **Braise** sur les boutons qui font entrer dans une activité ou ouvrent une récompense (bouton actif de la Session du jour, jeu bonus, mini duel, S'exercer, Commencer, Réviser, Lancer le quiz, Jeu du jour, boss, Revanche, Défier, coffres, Super !) : lueur rougeoyante sous le doigt, puis éclat, halo et braises au relâché. Son **Verre chantant** (une quinte en plus pour une récompense) et vibration courte, selon les réglages.
- **Pli de papier** sur tous les autres boutons : le bouton s'incline vers le doigt, se déplie avec une arête de lumière et des facettes qui s'envolent. Sans son.
- **Lettres et choix** : petite lueur sous le doigt, sans halo ni son.
- Coffre : vrai bouton « Ouvrir le coffre » (ocre), en plus du coffre à toucher.
- Animations réduites : seul un léger assombrissement au toucher ; le son reste.

## 0.42.0 — 2026-12-18

Passage de toute l'illustration en origami à facettes (charte origami choisie par Léo le 2026-12-18), à la place du pixel art.

- **Scène du feu de camp** : 4 saisons × 4 moments, soleil et lune géants (sans visage), hiver sans sapins avec tas de bois enneigé, tournesols éloignés du feu, tapis de feuilles en automne. Colinde = scène d'hiver pour l'instant. Encadré d'origine.
- **Barza** : 7 humeurs et 13 accessoires redessinés (aussi posés sur la Barza de la scène).
- **Alliés** (6 × 4 humeurs), tenues de la boutique (dessins habillés, plus de recoloriage), **Vulpița** (queue en boule de flamme), **24 boss** × 4 humeurs (Zmeul ailes déployées, Ursul debout), têtes collées au buste.
- **Objets** (17), **skins de fête** (45), **icônes** des fêtes (15), badges (24), boutique (28) et jeu du jour. Coffre aussi en calques séparés (`assets/objets/coffre/`) et primitives de dessin (`ui/origami/prims.js`) pour les animations.
- Accueil : date et frise retirées, « Bună … Léo » et « Session du jour » agrandis.
- Aucun signe religieux : croix retirées des églises du voyage (Chișinău, Orhei).
- Tout est généré par `node scripts/origami/gen.mjs` (sources de la planche validée).

## 0.41.0 — 2026-12-17

Gel et dégel de la série (demande de Léo : G1 « le givre de fenêtre », D1 et D2 en alternance, dégel à 100 XP).

- **Page Gel** (G1) : à la réouverture après un gel, l'écran gèle sur la scène du feu (fougères de givre en pixels, reflet, cristal, sons Web Audio). ≈ 1,9 s avant le texte. Elle remplace la page « reprise après un gel » et le bandeau gel de l'accueil. Deux jours gelés d'affilée : une seule page, deux cristaux.
- **Accueil givré** : entre le gel et les 100 XP, liseré de givre fixe sur les bords (jamais sur la barre du bas), flamme du compteur gelée, bulle « Flacăra doarme ».
- **Dégel** : quand la série est validée après un gel, la glace se brise juste avant « La flamme ». D1 (la flamme brise la glace) et D2 (le coup de bec de Barza) alternent, un dégel sur deux (nombre de lignes `degel:<jour>` dans la sauvegarde). « Continuer » reste désactivé pendant l'animation (≈ 2 s).
- Animations réduites : la glace apparaît ou s'efface en fondu (0,25 s), sans fougères, éclats ni secousse. Sons et vibrations suivent les réglages.

## 0.40.0 — 2026-12-17

Pages d'arrivée plein écran à l'ouverture (demande de Léo, pages R1, S1, C1 et V2 choisies sur la planche).

- **Retour** (« L'aube au nid ») : dès 5 jours sans activité, trois tons (5-13 j, 14-29 j, 30 j et plus), plus un ton « reprise après un gel ». Jamais le nombre de jours manqués. Le bouton lance une reprise douce : les 5 cartes les mieux connues.
- **Série** (« La flamme vive ») : paliers 7, 14, 30, 60 et 100 jours, avec la semaine « x sur 7 » et le total de jours actifs. Pas le jour où la série est validée (La flamme s'en charge).
- **Cap** (« L'altitude ») : mots appris (réussis au moins 2 fois), caps 25, 50, 100, 250, 500, 1000, et variante « thème maîtrisé ». Un cap n'est jamais repris.
- **Revanche** (« Le duel du soir ») : un verbe raté 3 fois ou plus en 30 jours, puis réussi 2 fois sur 2 jours. Une par jour au plus.
- **Enchaînement** : fête, Retour, Cap, Revanche, Série ; 3 pages au plus par ouverture, « Tout passer » dès la 2e. Pas de bandeau sur l'accueil.
- Animations réduites : pages fixes ; sons et vibrations suivent les réglages. Retour Android = « Tout passer ». Pages vues dans la sauvegarde (`arrivee:…`).

## 0.39.0 — 2026-12-17

Invitation à jouer quand les cœurs sont bas (demande de Léo, piste A « Clin d'œil de Vulpița » choisie sur la planche).

- **Déclencheur** : si une erreur en exercice (quiz, grammaire, conjugaison, boss) fait tomber les cœurs à 2 ou moins, l'accueil s'anime **une seule fois** au retour. Si la fin d'exercice rend des cœurs (75 %) et qu'on repasse au-dessus de 2, rien.
- **Animation** : halo doux (vert pour le Jeu du jour, violet pour le jeu bonus), pastille « +1 cœur » et deux petits bonds de Vulpița. Jamais de message alarmiste.
- **Deux jeux ouverts** : les deux s'animent, le jeu bonus d'abord, le Jeu du jour 0,6 s après. Jeu fait ou fermé : rien. Duel : rien.
- **Pages d'ouverture** (ouverture, jour de fête…) : l'animation attend leur fin, et le Jeu du jour s'anime quand il entre à l'écran.
- **Animations réduites** : pas de mouvement, la pastille « +1 cœur » reste fixe.

## 0.38.0 — 2026-12-17

Objets rares : une ouverture de coffre qui fait « boum » (demande de Léo, choix validés sur la planche jouable).

- **Ouverture spéciale** : quand un coffre donne un objet rare (Super potion, Plume de résurrection, Bouclier), le coffre gonfle, rougeoie et tremble de plus en plus fort pendant 2 s (« Ça gonfle et ça éclate »), puis flash, couvercle projeté, onde de choc et confettis dorés. Musique « Montée de cuivres » (tambour qui accélère, cuivres qui montent, fanfare en ré majeur, pluie de clochettes), avec une vibration montante. Une seule mise en scène même si deux rares tombent. Pas de mise en scène pour le coffre de fête.
- **Carte dorée** : dans la liste des gains, les cartes apparaissent une à une ; l'objet rare vient en dernier sur une carte d'or brossé avec étincelles pixel et un reflet qui passe. Si deux rares, le moins fort d'abord. L'accessoire garde son cercle ocre, sans pastille « Rare ».
- **Étiquette « Rare »** : pastille à côté du nom dans « Cœurs et objets », y compris à ×0.
- Animations réduites : pas de gonflement, de secousse ni de flash ; la carte reste dorée, fixe.

## 0.37.0 — 2026-12-17

Skins de fête pour les objets (demande de Léo, choix validés sur la planche jouable).

- **Coffre de fête** : une fête réussie (au moins 70 % de bonnes réponses du premier coup) donne un coffre de fête, une seule fois par fête et par an. Sinon, la fête est quand même faite et un bouton « Retenter » reste jusqu'à la fête suivante. Le coffre est le coffre brodé (crème, point de croix rouge et noir, fermoir doré), sans médaillon. Pas de confettis à l'ouverture pour Ziua Victoriei et Paștele Blajinilor.
- **Dedans** : les 3 skins de la fête et 1 objet habillé, pour essayer tout de suite. 45 skins en pixel art pour les 15 fêtes (bouteille de vin, globuleț, fer porte-bonheur, gâteau d'anniversaire…), au moins un pour chacun des 12 objets.
- **Appliquer tout de suite ou plus tard** : les 3 skins sont appliqués d'office ; un toucher sur « Plus tard » les garde dans le sac, rangée « Skins de fête », sans limite de temps. Un skin habille toutes les potions d'un même type ; un seul skin porté par objet (en appliquer un autre remet le premier en attente avec ses points).
- **5 utilisations** : 5 points sous l'objet habillé dans le sac. Chaque vraie utilisation en retire un. Après la 5e, le skin rejoint l'**Album des fêtes** (Profil et sac), un petit bandeau l'annonce, et l'objet reprend son allure. L'année suivante, la même fête redonne les mêmes skins, rechargés à 5.
- Le skin ne change que l'apparence : même nom, même effet, ni XP ni lei. Il apparaît dans le sac, la barre d'objets des exercices, la feuille « Pimenter », le sablier, la plume de l'accueil et l'animation « Absorption ».

## 0.36.0 — 2026-12-17

Jour de fête, menu de fête et saisons du feu (demande de Léo, choix validés sur la planche jouable, revue du designer senior).

- **Page « jour de fête »** à l'ouverture : une enveloppe scellée, on la touche, la carte de vœux sort avec confettis et musique. Carte « la troupe » pour Crăciun, carte postale pour les anniversaires (le tien et Ziua Barzei), carte brodée pour toutes les autres fêtes. Une seule fois par fête, rattrapable jusqu'à la fête suivante (seule la plus récente ; deux fêtes le même jour = deux cartes). Musiques : Fanfare, et Colindă aux clochettes pour les fêtes d'hiver. « Plus tard » toujours visible, retour Android = Plus tard, musique coupée en arrière-plan, animations réduites respectées. Police Caveat embarquée (aucun appel réseau).
- **Menu de fête** : le jour d'une fête, les 3 boutons de la session du jour prennent ses couleurs : les mots de la fête (fiche + 12 exercices), un point de grammaire tiré d'une phrase de fête (explication + petite question, puis l'exercice habituel), un quiz de fête (5 mots de la fête, 5 révisions).
- **Saisons du feu** : la scène de l'accueil change à chaque saison météo (noyer en fleurs, tournesols, feuilles qui tombent, colinde au village jusqu'au 19 janvier, puis neige douce). Bulle de Barza le premier jour de la saison. Pétales, feuilles, flocons et lucioles animés, fixes en animations réduites.
- Le paquet principal dépasse 2 Mio : limite du cache hors-ligne portée à 4 Mio.

## 0.35.1 — 2026-12-17

En-tête sans pastille (choix de Léo : « Nus partout »).

- **Profil, flamme et cœur** : plus de pastille de fond. Les icônes et les chiffres sont posés directement sur le fond. La zone de toucher reste de 44 px.

## 0.35.0 — 2026-12-17

Mini duel du jour, apparitions animées et animation des objets (demande de Léo, choix validés sur la planche jouable).

- **Mini duel du jour** : 5e marche du fil « Aujourd'hui », juste sous le jeu bonus, dès que celui-ci a été joué jusqu'au bout. Un des 16 mini boss (les 8 du voyage et les 8 d'Apprendre) défie Léo, sans dialogue, sur la musique « Hora espiègle » (tempo +12 % au dernier coup). 5 questions relevées sur les mots du jour, sans QCM : traduction à taper, phrase à trous à taper, mots dans l'ordre avec 2 mots en trop, dictée, expression à traduire. 1 faute permise, la 2e fait perdre. Aucun cœur en jeu.
- **Gains** : 3 XP par bonne réponse, +1 par réponse en combo dès la 3e (21 au plus), pleine XP au 1er essai, moitié à la 1re revanche, rien ensuite ; 15 lei à la victoire, une fois par jour. Revanche illimitée avec 5 nouvelles questions. Page de victoire (Barza « hourra », boss vaincu, tampon VAINCU, confettis, boss de demain en ombre), sans note. Défaite : le boss se moque, Barza encourage.
- **Rotation** : les 16 mini boss dans un ordre mélangé, sans répétition avant d'avoir fait le tour, jamais deux jours de suite le même. Une fois gagné, la carte passe en tuile grise « fait » (même style que le Jeu du jour).
- **Apparition du duel sur l'accueil**, une par jour à tour de rôle : Irruption (le boss tombe, l'accueil tremble), Face-à-face (écran VS Barza contre le boss), Sortie de l'ombre (silhouette aux yeux rouges, puis éclair). Grande apparition une fois par jour, ensuite une petite secousse de la carte à chaque retour.
- **Apparition du jeu bonus** quand il se débloque, un jour sur deux : Étoile filante (une étoile descend le fil et ouvre la carte) ou Paquet-cadeau (un paquet tombe, gigote, s'ouvre).
- **Animation « Absorption »** pour tout objet consommé (potions, plume, bouclier, fer à cheval, lanterne, épée, piments) : l'objet grossit au centre dans un halo puis file en pixels vers ce qu'il change.
- Les apparitions attendent la fin de l'animation d'ouverture. « Réduire les animations » : simple fondu, rien ne bouge.
- Sprites des humeurs (moqueur, touché, vaincu) ajoutés pour Baciul, Cocoșul, Baba Dochia, Sânziana, Spiridușul et Tândală.

## 0.34.0 — 2026-12-17

Corrections de la session du jour, de l'accueil et de la barre de navigation (demande de Léo).

- **XP visible pendant la session du jour** : une pastille « +N XP » sous la barre des étapes (jeu, scène, exercices, cartes, bilan), qui rebondit à chaque gain. Elle sert aussi à « Encore 5 mots » (scène des alliés comprise).
- **Reflet sur le gros bouton rouge** de l'accueil : 3 passages à chaque arrivée sur l'accueil, quel que soit le chemin (coupé avec « Réduire les animations »).
- **Pluie de lei** (tas de pièces) dans la page « Objectif atteint ».
- **Musique et sons coupés quand l'app passe en arrière-plan**, reprise au retour (musiques de mini-jeux et de boss comprises).
- **Pastille violette du jeu bonus** : la croix droite « + » remplace l'étoile, centrée.
- **Jeu fermé une fois fait** (choix A de Léo) : le Jeu du jour et le jeu bonus passent en tuile grise « ✓ Cœur gagné · prochain jeu demain », Vulpița en gris, plus cliquables. Style partagé (classe `.ferme`) pour le mini duel de boss.
- **Une seule icône de son** (haut-parleur à ondes, trait fin) dans toute l'app : composant `SonIcone`, qui remplace les 🔊, ▶ et anciens haut-parleurs.
- **Thème automatique** (Réglages, désactivé par défaut) : Ivoire de l'aube au crépuscule du soir, Broderie la nuit, calculé sur le téléphone avec le soleil de la ville choisie (sans réseau ni GPS).
- **Barre de navigation** : icônes sobres au trait fin à la place du pixel art.

## 0.33.1 — 2026-12-17

Corrections demandées par Léo (accueil, succès, Vulpița, bandeau).

- **Accueil** : la section « Continuer quand même » est supprimée.
- **Noms** : « Session du jour » devient « Vocabulaire » (carte du fil, titres, retours) ; « Aujourd’hui » devient « Session du jour » (titre du fil, fil d’ariane des leçons et exercices).
- **Succès** : l’écran occupe toute la hauteur de l’écran.
- **Jeu du jour** : Vulpița récite sa phrase d’accroche à l’oral (voix roumaine du système), comme l’allié du jeu bonus.
- **Bandeau de retour** : collé au bas de l’écran dans les exercices, le Marché, les jeux et les sessions, y compris quand la page est courte.

## 0.33.0 — 2026-12-16

Musique des mini-jeux (demande de Léo, pistes écoutées et choisies).

- **Chill hop de la veillée** pendant les jeux du début de session (Rejouer la scène, Vendange), **Hora du marché** pendant le Jeu du jour et les jeux bonus. Générées en Web Audio : aucun fichier, aucun poids ajouté.
- **Elle baisse pendant la voix roumaine** puis remonte doucement. Elle s'arrête en fondu en quittant le jeu, et continue sans coupure d'un jeu à l'autre de la même session.
- **Réglages** : interrupteur « Musique des mini-jeux » (activé par défaut, coupé aussi par « Sons ») et volume séparé.

## 0.32.0 — 2026-12-16

Retours d'exercice en bandeau droit, bord à bord (demande de Léo).

- **Bandeau droit** : le retour (Juste, Presque juste, Faux, Excellent) touche les deux bords de l'écran et reste collé au bas, sans arrondi, sans pastille, sans dégradé ni contour.
- **Teintes Pastel clair** : fonds clairs (vert, jaune, rose, lilas), texte foncé de la même teinte, bouton plein. Contrastes ≥ 4,5:1.
- **Passé en revue** : quiz, session du jour, grammaire, conjugaisons, Marché (marche du jour et Jeu du jour), Lecteur et jeux bonus (drum, plăcinte, coșuri). Textes secondaires, liens, encadré de règle et bouton d'écoute lisibles sur fond pastel, y compris avec le thème Ivoire.

## 0.31.1 — 2026-12-16

- **« Un mot de chez nous » retiré de l'accueil** (demande de Léo). Le composant, la logique du mot du jour (`engine/motdujour.ts`) et ses tests sont supprimés. « Prochaine fête » et le reste de l'accueil sont inchangés.

## 0.31.0 — 2026-12-16

Deux sections en plus à l'accueil (avis du designer, validé par Léo ; rien ne rapporte d'XP, rien ne mesure le temps passé).

- **« Un mot de chez nous »** (sous « Aujourd'hui ») : un mot moldave (MD) par jour, tiré de tes packs installés par la date, avec écoute, phrase d'exemple et note « chez nous / en Roumanie ». Si le mot est encore « natif-requis », la carte le dit.
- **« Prochaine fête »** (tout en bas, après « Ta garde-robe ») : la fête suivante du calendrier moldave, compte à rebours doux (« Dans 9 jours »), nombre de mots ; un appui ouvre la fiche (titre « Prochaine fête »). La fête du jour garde sa carte en haut.
- Logique testée dans tests/motdujour.test.ts.

## 0.30.0 — 2026-12-16

- **Thème clair « Ivoire »** (crème #f8f3e8, choix de Léo parmi 4 nuances) : gratuit, à choisir dans Profil > Vestiaire > Thème. Textes bruns, bandeaux de retour pastel, contrastes AA ; la barre du navigateur suit. La scène du feu de camp reste nocturne.

## 0.29.1 — 2026-12-16

- **Icône de profil** (accueil, en haut à gauche) : la tête de Barza laisse place à une silhouette de profil en contour, vide, dans la même pastille que la flamme et le cœur (choix de Léo).

## 0.29.0 — 2026-12-16

Pages de célébration animées (demande de Léo ; planche validée : S1 « La flamme », coffre « Fer du Zmeu », semaine de coffres, 2 temps, rares 5/5/10/25 % puis garanti).

- **Page de série « La flamme »** : la journée est validée (100 XP) pendant une séance → la flamme jaillit et s'écrase, le chiffre roule, les 7 derniers jours se cochent en cascade (jour gelé en bleu givre), bulle de Barza en roumain (« Șapte zile la rând! »). Une fois par jour. Si l'objectif d'XP tombe dans la même séance, une ligne suffit sur cette page.
- **Coffre du jour, en 2e temps** : le bouton « Ouvrir mon coffre du jour » mène au coffre (secousse, couvercle, rayons, objet qui jaillit) et à son fil d'Ariane. **Une semaine de série** : jour 1 rien, jours 2 à 6 petits coffres, jour 7 le grand coffre de série existant, puis le fil reprend au coffre 1 le jour 9. Un jour raté remet la série (donc le fil) à zéro ; un gel garde la série, donc le fil. Petit coffre = 1 objet + 5 à 20 lei, ni accessoire ni gel. Rare (plume, super potion, bouclier) : 5 / 5 / 10 / 25 % puis garanti au coffre 5.
- **Coffre de boss « Fer du Zmeu »** (noir à cornes, rubis) : un objet rare garanti + un 2e objet, plus les lei, l'accessoire ou le gel habituels. Le sac et la page du coffre l'utilisent.
- **Page « Objectif atteint »** quand l'objectif d'XP tombe sans que la série le fasse : jauge qui se remplit case par case, titre en tampon, Barza qui saute, +10 lei.
- **4 musiques dédiées** (Web Audio) : « Hora de la flamme » (țambal), « Butin du jour » (cuivres), « Trésor du dragon » (tambour + gamme des boss), « Plein ! » (clochettes), chacune avec sa vibration ; Sons et Vibrations du Profil respectés. Animation réduite : pages sans mouvement.
- Badge « Rare » en ocre doré (le violet reste celui d'« Excellent »).
- Règles testées dans tests/celebration.test.ts.

## 0.28.0 — 2026-12-16

Combo plus marqué et victoire plus festive (choix de Léo : A · Explosion, A · Clochettes en fête).

- **Combo « Explosion »** : flash doré, rayons géants, Barza 180 px qui rebondit, gros texte « CINCI LA RÂND ! » qui claque, léger tremblement, deux salves de confettis (170 + 60), compteur 🔥 en haut à droite ; 2,6 s, ne bloque rien. Vibration plus longue. Animations réduites : texte seul, sans mouvement ni confettis.
- **Victoire de fin d'exercice « Clochettes en fête »** : la montée de clochettes jouée deux fois, grand accord Bois doublé et cascade d'étincelles ; ≈ 2,6 s au lieu de 1,3 s, environ 4 dB plus fort (gain du motif `fin`, compresseur en aval). Vibration allongée.

## 0.27.1 — 2026-12-16

- **Gel expliqué partout** : toucher un gel (Profil, calendrier : case et légende, bandeau « Un gel a protégé ta série », coffre) ouvre une feuille qui dit comment en avoir : 1 offert tous les 7 jours de série (2 au plus), achat en boutique (300 lei), coffres ; utilisé tout seul pour un jour manqué.
- **Calendrier** : phrase du bas supprimée (« Les cartes prévues bougent… »).

## 0.27.0 — 2026-12-16

Barza t'encourage aux trois quarts (demande de Léo ; expression B « Hourra », son S1 « Claque et élan »).

- **Page plein écran** : Barza surgit du bas, bec ouvert et ailes levées, avec un message en roumain (« Hai, încă puțin! », « Ești aproape! », « Ține-o tot așa! »), le chemin en losanges et « On continue ! ». Elle reste jusqu'à ce qu'on touche l'écran.
- **Où** : session du jour (pause entre les exercices et les cartes), leçons de grammaire, marches pas à pas, conjugaison (tableau, roulette, choix du temps) : après la réponse n° arrondi(¾ × total), une seule fois par session, jamais au milieu d'une question.
- **Jamais** : sous 6 questions, au sprint chronométré, en combat de boss. Aucun gain (ni XP ni lei). Le chrono et le sablier de la question suivante ne partent qu'à la fermeture.
- **Nouvelle expression « Hourra »** (7e humeur de la cigogne, pixel art, ailes qui battent), compatible avec les accessoires.
- **Son** : « Claque et élan » (deux rafales de claquements de bec, puis quatre notes de bois en suspens), vibration dédiée ; suit les réglages Sons et Vibrations. Animation réduite : fondu sans saut.
- Règles testées dans tests/encouragement.test.ts.

## 0.26.1 — 2026-12-16

Plus aucune question ne donne sa réponse (capture de Léo : « ressembler : a semăna cu… » sous « Traduis en roumain »).

- **Cause** : le français de 15 mots contenait aussi le mot roumain (« ressembler : a semăna cu… », « mămăligă, polenta de maïs », « leu (monnaie…) »…) ; ce texte sert d'énoncé dans la traduction à taper, le QCM français → roumain et les cartes FR → RO. Corrigé dans les packs.
- **Garde-fou** : les phrases à trous (quiz, session du jour, jeu du début) passent leur tour quand la traduction citerait déjà le mot à trouver.
- **Contrôle automatique** (tests/no-leak.test.ts) : génère les questions de tous les types avec les vrais moteurs (quiz, grammaire, conjugaison, marches, session du jour, jeu, test de niveau) et échoue si la réponse apparaît dans l'énoncé.

## 0.26.0 — 2026-12-16

Session du jour : un jeu au début, les cartes retournées plus tard (demande de Léo).

- **Nouvel ordre** : jeu de révision → scène → exercices → cartes retournées → bilan. La barre du haut compte 5 temps (Jeu, Scène, Exercices, Cartes, Bilan).
- **Jeu de révision** (remplace l'échauffement) : 3 à 6 mots dus, donc déjà vus un autre jour, jamais un mot inconnu. Il est sauté s'il y a moins de 3 mots dus. Deux jeux en alternance, un jour sur deux :
  - **Rejouer la scène** : la réplique d'une scène d'un autre jour (ou la phrase d'exemple du mot) revient avec un trou ; on choisit le mot, l'allié réagit.
  - **La vendange de Barza** : on entend un mot roumain, on touche la grappe de sa traduction ; Barza la cueille et la porte au panier. Décor et grappes en pixel art. Une grappe ratée revient en fin de partie.
- **Notes automatiques** : 0 erreur = Bien, 1 = Difficile, 2 ou plus = Encore ; jamais Facile (choisir parmi des propositions est plus facile que se rappeler). Pas de cœur ni de chrono.
- **Cartes retournées** : déplacées après les exercices ; elles ne portent plus que sur les 5 mots du jour et les mots ratés deux fois au jeu. Les mots du jour ratés aux exercices passent en « Encore » tout de suite.
- « Encore 5 mots » saute le jeu. Le jeu « Étiquettes sur l'image » (A de la planche) reste à venir : il demande des tableaux à composer.

## 0.25.0 — 2026-12-16

Reste de l'audit UX/UI appliqué (toutes les recommandations validées par Léo).

- **Profil** en trois parties : Barza, le rang et 3 chiffres (série, XP, mots vus) ; « Mon carnet » en liste simple (statistiques, objectifs, erreurs, succès, records, alliés, fêtes, cœurs, lei) ; **Réglages et sauvegarde** sur un écran à part, ouvert par la roue dentée. Boutique et Vestiaire restent sur l'accueil.
- **Réviser** : grand bouton « Réviser · N cartes » en haut, les chiffres en une ligne dessous, Quiz en bouton secondaire ; graphique seulement s'il y a des révisions à venir ; Barza endormie quand tout est à jour.
- **Verso de carte** centré de haut en bas (mot et haut-parleur, traduction en grand, nature, exemple), plus de pointillé.
- **Plus de contours** autour des cartes, tuiles, choix et encadrés : une sélection se voit par un fond plus clair ; plus de barre de couleur à gauche des encadrés.
- **Interrupteurs dessinés** dans les réglages, cases dessinées dans « Préparer » (Conjugaisons).
- **Plus d'étiquettes en capitales** : titres de section en casse normale, en gras.
- **Moins de pastilles** : « B1 » seulement quand le niveau change, « bientôt » regroupés en une ligne, « Étape 1 sur 8 » au lieu de « EN COURS · 1/8 ».
- **Icônes pixel** pour les objets et idées (points faibles, cartes, calendrier, boss) ; cœurs pixel plus nets dans les exercices.
- **États vides** : une phrase au lieu de 0 % ou d'un graphique vide ; objectif écrit « 200 XP ≈ 20 cartes ».
- **Thème Vară** : la frise garde son damier (jaune et brun).
- **Arrondis** harmonisés (10 px, 18 px, pilule). **Succès** : pluriels accordés (« 0 / 1 boss vaincu »), barre à la couleur du rang. **Boutique** en rayons qui défilent sur le côté. **Premier lancement** : sauvegarde en liste simple, « Je n'entends rien ».
- Passe de finition : marges des rayons, en-tête des Réglages, accords, ponctuation insécable dans le quiz.
- DESIGN.md : sélection, listes, interrupteurs, icônes, pastilles, états vides, capitales, arrondis, frise par thème, exception Literata pour la lecture.

## 0.24.0 — 2026-12-16

Boutons « Relief net » (audit des boutons, style A et retours choisis par Léo).

- **Un seul bouton** : couleur pleine, lèvre de 4 px de la même teinte qui s'enfonce au toucher ; plus de halo rouge flou ni de reflet brillant. Les ombres noires que 17 écrans ajoutaient au bouton (leçon, session du jour, quiz, révision, marché, lecteur, conjugaisons…) sont retirées : le bouton a la même tête partout.
- **Secondaire** plus lisible (un peu plus clair que les cartes, même lèvre). **Désactivé** : un seul aspect partout.
- **Notation des cartes** (À revoir, Difficile, Bien, Facile) : fonds teintés pleins, plus de contours de couleur.
- **CTA de l'accueil, de Réviser et du fil du jour** au même relief et au même arrondi.
- **Conjugaisons** : « Rien à revoir aujourd'hui » devient une phrase, plus un faux bouton désactivé.
- **Plus de tic ni de vibration au toucher** des boutons ; sons et vibrations restent sur les verdicts et les moments forts.
- **Reflet** seulement sur les actions qui rapportent (coffre à ouvrir, Défier un super boss, jeu bonus) : 3 passages puis plus rien.
- **Ocre recentré** : liens en couleur du texte, soulignés ; plus de pastille « nouveau » sur les histoires non lues.
- Finition : bouton « Suite » du lecteur réaligné (plus de marge sous les boutons), relief et état appuyé sur le bouton lecture, le haut-parleur des exercices et les CTA de l'accueil et de Réviser ; liens-textes (Calendrier, Mémo des tableaux, fiches, fins d'exercice) en couleur du texte ; « Temps et modes » sur une ligne en 320 px.
- DESIGN.md mis à jour (boutons, reflet, sons, ocre).

## 0.23.1 — 2026-12-16

Premières corrections de l'audit UX/UI (option A, maquette avant/après VALIDÉE par Léo).

- **Accueil** : la scène du feu de camp passe en bandeau (rognée en haut, Barza, le feu et le noyer restent entiers) ; la phrase de Barza devient une simple ligne sous la scène, sans cadre ni étiquette « BARZA » (les bulles de la boutique gardent une forme de bulle) ; jauge d'XP plus fine. La Session du jour, Apprendre et Quiz tiennent dans le premier écran. Zone tactile de Barza recalée.
- **Voyage** : le seuil « dès … XP » (et « vaincu ») passe sous le nom du super boss au lieu de recouvrir « SUPER BOSS ».
- **Leçon** : le bouton « S'exercer » est collé à la barre d'onglets sur fond plein ; le texte ne passe plus entre les deux.
- **Message hors-ligne** : petite pastille centrée, sous les points de progression du premier lancement, qui disparaît après 3 s.

## 0.23.0 — 2026-12-16

Boutons, encadrés et bandeaux de retour refaits dans le style « A1 Flottant » choisi par Léo, avec une seule police : Plus Jakarta Sans (remplace Fraunces et Inter).

- Boutons : plus bombés, dégradé et reflet, ombre large et douce ; bouton secondaire sans contour. Encadrés (`.card`) sans contour, avec ombre flottante.
- Bandeau de retour (Quiz, Grammaire, Conjugaisons, exercices d'Aujourd'hui, Marché) : grande carte pleine qui flotte en bas, sans contour de couleur ; fond vert (juste), ocre (presque), rouge (raté), violet (excellent), bouton de la même couleur, texte sombre sur le bouton.
- Choix, tuiles de mots et lettres roumaines : plus de contour, ombre flottante, choix sélectionné teinté de corail.
- Tic sobre et vibration de 10 ms à chaque bouton, selon les interrupteurs Sons et Vibrations (`tapFeedback`) ; réduction des animations respectée.
- Pas encore refait : les contours de couleur d'autres écrans (accueil, boutique, boss, etc.).

## 0.22.0 — 2026-12-16

Accueil : Barza au coin du feu. La scène pixel art remplace l'anneau d'XP (maquettes VALIDÉES par Léo : noyer et vignes, rendu « profondeur », sans cadre brodé).

- **Scène** : Barza assise sur une bûche près d'un feu crépitant, sous un noyer, vignes et clocher au loin. Elle suit l'heure du téléphone : jour, crépuscule du matin, crépuscule du soir, nuit (`engine/moment.ts`, calé sur le lever et le coucher du soleil de Chișinău, calcul hors-ligne, testé). Animations « par à-coups » en CSS : flammes sur 3 images, étincelles, lueur, arbre qui bouge, soleil, étoiles et étoile filante, oiseaux, hibou et lucioles. Figées avec la réduction des animations.
- **Bulle** : fenêtre de dialogue sobre sous la scène, sans couleur ; les bulles de la boutique (papier, brodée, bois) s'y appliquent toujours.
- **Toucher Barza** : elle saute (par à-coups), claque du bec (cri) et répond dans la bulle pendant 4 s (4 répliques roumain / français). Zone tactile sur la cigogne, accessible au clavier.
- **Accessoire** : celui que Barza porte (Profil / Vestiaire) est posé sur la cigogne de la scène, de jour comme de nuit ; le mărțișor reste limité à mars.
- **Jauge d'XP** : fine et lumineuse, corail puis ocre doré une fois l'objectif atteint ; plus d'espace entre la bulle et les XP.
- Une seule scène est chargée à la demande (~16 Ko compressés) ; le générateur est dans `scripts/feu-scene/` (`python3 -I scripts/feu-scene/make-scenes.py`).
- Retiré de l'accueil : l'anneau d'XP. **Décors d'accueil retirés de la boutique et du vestiaire** (choix de Léo) ; les achats déjà faits sont remboursés en lei, une seule fois, au lancement (`lei:remboursement`).

## 0.21.0 — 2026-12-16

Ursul et Setilă deviennent jouables : deux nouvelles leçons de grammaire et deux boss de grammaire (15 questions, 12 coups, 3 erreurs, 1 cœur par erreur, coffre à la 1re victoire).

- Leçons : « Masculin, féminin, neutre : le genre et le pluriel » (thème Noms et articles, boss Ursul, Chișinău) et « Relier deux phrases : care, pe care, căruia » (thème Syntaxe, boss Setilă, Cricova), 16 exercices chacune. Pack grammaire 1.2.0.
- Pas à pas : 4 marches (2 par leçon) dans `content/marches/marches-1.json`.
- Page du voyage : la tuile du boss d'Apprendre mène à Ursul ou à Setilă. Restent « bientôt » : Gerilă (plus-que-parfait, temps absent de l'app).
- Contenu en statut « natif-requis » : à faire relire.

## 0.20.0 — 2026-12-16

Les récompenses d'étape (fête, coffre, allié rencontré, accessoire) s'ouvrent comme la ville : XP de l'étape ET super boss de la ville précédente vaincu. Les étapes déjà fêtées ne changent pas.

### Boss d'Apprendre de conjugaison

Cinq des 8 nouveaux boss d'Apprendre sont jouables, sur la conjugaison : Capra (présent -ez/-esc), Lupul (passé composé), Moș Ene (imparfait), Prâslea (futurs), Baba (impératif). 20 formes à taper, 3 erreurs au plus, 1 cœur par erreur, coffre à la 1re victoire. Route `#/apprendre/conjugaisons/boss-temps/<id>`, tuile de la page du voyage. Restent « bientôt » : Ursul (genres et pluriels), Setilă (relatifs), Gerilă (plus-que-parfait, temps pas encore dans l'app).

### Scène finale

Scène finale : une fois le dernier super boss (Ungheni) vaincu, la page du voyage montre les retrouvailles avec Cocostârc.

## 0.19.1 — 2026-12-16

Quatre jeux bonus après les trois étapes du jour (lot 19, VALIDÉS par Léo : les 4 tels quels, cœur bonus séparé de celui du Jeu du jour).

- Un jeu par jour, en rotation : **La drum** (Nea Nicu : itinéraire dicté, on touche l'arrivée sur le plan), **Plăcintele Bunicii** (quantités en roumain, doi/două, un/o, impératif), **Coșurile Tanei** (pluriels -e ou -uri, 10 mots), **Hora perechilor** (memory de 6 paires tirées des mots vus, voix une fois au match).
- Il apparaît sur l'accueil comme 4e étape du fil, en violet, avec une étoile qui éclot et un reflet brillant qui balaie le bouton ; une fois gagné, il reste en « fait ».
- Victoire = +1 cœur, une fois par jour, en plus du cœur du Jeu du jour (jusqu'à 2 par jour). Rejouable ; jamais de cœur perdu ; ni XP ni lei. Écran d'accueil du jeu avec l'allié qui bondit ; corrections variées (praise.ts).
- Route `#/accueil/bonus[/drum|placinte|cosuri|hora]`.

## 0.19.0 — 2026-12-16

La quête de Barza (histoire A « Le nid vide » : Barza cherche son frère Cocostârc), d'après les choix de Léo du 2026-12-13 (lot 21). Le contenu, la page du voyage, les dialogues de défi, les musiques, le combat des super boss et l'ouverture des villes par le super boss.

- Contenu : `content/quete/quete.json`, 8 villes, un super boss et un boss d'Apprendre par ville, 4 répliques par boss (défi, moqueur, touché, vaincu), un souvenir du frère par ville. Contrôlé par `check:content` (diacritiques, ponctuation roumaine). Répliques à faire relire par un natif.
- Sprites : 16 nouveaux boss en 4 humeurs (8 super boss, 8 boss d'Apprendre).
- Page du voyage en tuiles (M3) : ville en cours, super boss, souvenirs du frère, itinéraire, ville suivante, boss d'Apprendre, allié de l'étape.
- Dialogue de défi (3 bulles, « Passer », écoute de chaque réplique) avant les combats de Zmeul, Păcală et du Spiriduș.
- Musiques de combat en Web Audio : A1 « Hora espiègle » pendant les boss d'Apprendre ; S1 « Marche de la forteresse » prête pour les super boss. Suivent le réglage Sons.
- Super boss de ville : intro (`#/accueil/superboss/<id>`), dialogue de défi doré, puis combat dans le Quiz : 15 questions mélangées de tous les mots, 12 coups au but, 3 erreurs au plus, une erreur = un cœur, pas de deuxième essai, musique S1 (tempo +12 % au dernier quart de vie). Victoire : coffre, lei et butin comme les autres boss, et un souvenir du frère.
- Une ville s'ouvre avec l'XP de l'étape et la victoire sur le super boss de la précédente (page du voyage ; les récompenses d'étape restent à l'XP).
- Moteur `engine/quete.ts` : règle d'ouverture (XP de l'étape et super boss de la ville précédente), souvenirs, dialogues ; tests.

## 0.18.0 — 2026-12-16

Boutique : les 8 nouveaux rayons validés par Léo (lot 20). Tout est cosmétique, rien ne touche à l'apprentissage ni à l'XP, et tout se porte depuis le Vestiaire (avec « Aucun » possible).

- Alliés : tenues de Lilia (ie de fête, 600 lei), de Nicu (căciulă, 600) et de bunica (tablier de fête, 600), visibles dans toutes les scènes.
- Décors d'accueil (800) : vignes de Cricova, toits de Soroca, nuit d'hiver à Orhei, derrière Barza dans l'anneau de l'accueil.
- Confettis (450) : pétales de pommier, grains de raisin, flocons, pour tous les confettis de l'app.
- Cris de Barza (400) : grande rafale, petit fluier, trille joyeux, quand on touche Barza.
- Cadres de profil (300) : brodé, doré, vigne, autour de la pastille de l'accueil et de Barza dans le Profil.
- Bulles de Barza (250) : papier, brodée, bois peint, à l'accueil et dans les consignes d'exercice.
- Accessoires de Barza (350) : fluier, batistă brodée, coroniță d'épis.
- Thème Vară (1 600) : tournesol, blé mûr et ciel chaud, contrastes AA vérifiés par un test.
- Chaque objet a son aperçu dans la boutique (écouter, voir les confettis, tenue sur l'allié…). Icônes pixel dans `src/assets/icones` (générées par `scripts/make-cosmetic-icons.ts` pour les décors, la batistă et la coroniță).

## 0.17.1 — 2026-12-16

Grammaire et conjugaison pas à pas dans « Aujourd'hui › Apprendre » (lot 19, proposition A « Petits pas avec Barza », choisie par Léo ; erreurs = 1 cœur partout).

- Chaque notion est découpée en « marches » : Regarder (la notion en une phrase, un exemple d'allié, Barza), puis 6 exercices qui montent doucement (2 avec aide à 2 choix, 2 à 3 choix, 2 à taper), puis Bravo. Une erreur revient une fois en fin de marche ; réussie à 4 sur 6 du premier coup, la marche ne revient plus.
- 21 marches de grammaire (les 8 leçons) et 18 de conjugaison (être, avoir, -ez, -esc, passé composé, imparfait, futur « o să », subjonctif, impératif, conditionnel), dans content/marches/marches-1.json, relues par un agent indépendant (11 corrections appliquées). Doutes pour un natif : « ora unu », « mi l-a dat ».
- « Apprendre » de l'accueil lance la prochaine marche de grammaire, puis de conjugaison. Les leçons entières restent dans l'onglet Apprendre.
- Prochaine étape : les 4 jeux bonus.

## 0.17.0 — 2026-12-13

Accueil plus aéré, nouvelle barre de navigation et Profil repensé, d'après les maquettes du lot 20 validées par Léo (accueil A « Respiration », barre N1 « Brodé pixel », fondu montant, Profil P).

- Profil quitte la barre de navigation : il s'ouvre depuis une pastille ronde avec Barza, en haut à gauche de l'accueil, sur la ligne des flammes et du cœur. « Bună ziua » descend d'un cran.
- Barre à 4 onglets (Accueil, Réviser, Apprendre, Lire & parler) avec des icônes en pixel art : maison moldave au toit brodé, cartes, livre et plume, bulle. L'onglet actif prend ses couleurs, grandit un peu et a un point de croix dessous.
- Accueil : beaucoup plus d'espace entre les blocs, un petit titre par section (Pour le plaisir, Ta route, Ta garde-robe), le Jeu du jour et le voyage en pleine largeur, le coffre sous le voyage, et Boutique et Vestiaire côte à côte tout en bas, illustrés par un étal du marché et une armoire peinte.
- Les sections montent doucement en apparaissant quand on fait défiler (une seule fois, rien si « Réduire les animations »).
- La bulle de Barza propose la conjugaison dès que la grammaire du jour est faite (elle parlait encore de grammaire).
- Objectif atteint : « Objectif du jour (XP) atteint. Tes prochains succès comptent quand même dans ta progression. »
- « Encore 5 mots » devient « Découvrir 5 nouveaux mots ? », avec « Tes alliés discutent dans cette nouvelle scène. » : un allié de la prochaine scène remplace la croix dorée, et un reflet brillant passe dessus.
- Profil repensé : Barza en grand avec ton titre et ton rang, grandes tuiles de chiffres, tes lei, Boutique et Vestiaire illustrés, la progression en grille de grandes tuiles, puis les réglages et la sauvegarde. Un lien « Accueil » en haut ramène à l'accueil.

## 0.16.4 — 2026-12-13

Nouveaux objets bonus, d'après les maquettes N1 à N7 et les choix de Léo (sablier serré, temps écoulé = erreur normale, +50 % d'XP, épée partout sauf en boss, 4 objets piment).

- La potion violette s'appelle désormais « Super potion » (+3 cœurs). Même objet : la réserve est gardée.
- Potion (verte) : +1 cœur, s'il en reste au moins 1. À boire depuis la page Objets.
- Épée : saute la question affichée. Elle ne revient pas : ni XP, ni cœur perdu, ni effet sur la note. Quiz, grammaire, conjugaison (tableau, roulette, choix du temps) ; jamais en boss ni en sprint.
- Bouton « Pimenter » dans la barre d'objets, avant la 1re réponse : on allume le sablier et les objets piment. Chaque objet allumé est retiré du sac, et chaque bonne réponse rapporte le bonus (cumul plafonné à +100 %, ligne « Bonus piment » en fin d'exercice). Jamais en boss.
  - Sablier (+50 %) : un chrono par question, 9 s pour un QCM, 22 s à taper, 18 s en grammaire, 8 s par case de tableau, 10 s pour une autre forme ; la voix ne compte pas. Temps écoulé = erreur normale, -1 cœur (sauf bouclier ou fer à cheval).
  - Ardei iute (+50 %, quiz) : tout à taper, aucun choix proposé.
  - Clochette (+30 %, quiz) : voix seule, le mot roumain n'est pas écrit et se lit tout seul.
  - Aiguille (+30 %, quiz, grammaire, conjugaison) : diacritiques exigés, « presque juste » compte faux.
  - Miroir (+30 %, quiz) : tout dans le sens français → roumain.
- Page Objets (N7) : objets rangés en 3 familles (pour les cœurs, pour t'aider, pour pimenter) ; le texte de fin sur la façon de gagner des objets est retiré.
- Les nouveaux objets tombent des boss et des coffres comme les autres ; la potion verte est la plus fréquente. Icônes pixel 16×16.

## 0.16.3 — 2026-12-13

Retours d'exercice plus vivants (demande de Léo du 2026-12-12 ; choix : cœurs rendus à 75 %, pack de vibrations complet, consigne en bulle de Barza).

- Vibrations plus franches partout : l'API ne règle que la durée, donc des impulsions environ deux fois plus longues. Nouveaux moments : petit tap sur une bonne réponse et une paire trouvée, coup lourd quand on perd un cœur, boss touché, 5 dernières secondes du sprint, bond de Vulpița.
- Combo : à chaque bonne réponse de la série, la pastille rebondit et un reflet la traverse ; tous les 5 d'affilée (5, 10, 15…), Barza surgit au centre avec rayons, étincelles, confettis et « Cinci la rând! », plus la vibration du combo. Aussi dans la session du jour et au Marché.
- « Excellent ! » : son propre, un poil plus long, et confettis qui partent du bouton Valider.
- Son de réponse parfois très faible : sur Android, la voix roumaine qui parle encore baisse le volume des autres sons. Elle est désormais coupée juste avant un son de réponse ou de fin.
- Marché : corrections variées (fini le « Juste » figé), Vulpița réagit à chaque réponse (bond et réplique en roumain, ou mine déçue), son propre et bond de joie à l'ouverture du jeu du jour. Nouveau tableau des nombres (1 à 100, formes orales, pièges 13/30, « de » à partir de 20) ouvrable depuis l'accueil du jeu et après chaque erreur, sans quitter le client.
- Un test refuse désormais tout titre de correction écrit en dur dans un écran : tout passe par praise.ts (Marché, histoires, récupération des cœurs corrigés).
- Cœurs : à 75 % de bonnes réponses ou plus en fin de quiz, leçon ou séance de conjugaison, les cœurs perdus sont rendus. Les boss ne changent pas.
- Paires : la tuile trouvée saute et passe au vert avant de griser ; la voix dit le mot roumain une seule fois, au match ; plus de « 4 paires sur 5 ».
- Consigne et question : Barza pose la consigne dans sa bulle, la question est seule, grande et centrée (quiz, grammaire, conjugaisons, session du jour, récupération des cœurs).
- Mode Répéter : les 5 étoiles d'auto-évaluation sont retirées (décision de Léo : sans vraie évaluation de la prononciation, elles ne sont pas pertinentes). Le message de la carte « Répéter à voix haute » devient « Pas de notation enregistrée dans ta progression. Ta voix est stockée seulement sur ton téléphone. »

## 0.16.2 — 2026-12-11

Shadowing : le mode « Répéter » des histoires, d'après les maquettes du lot 19 (L7 à L11) et les choix de Léo (mode dédié par histoire, dernier essai gardé par phrase, hors sauvegarde, pas d'XP).

- Entrée (L7) : à la fin d'une histoire, carte « Répéter à voix haute », avec le message « Pas de notation enregistrée dans ta progression, juste une évaluation à titre indicatif. Ta voix est stockée seulement sur ton téléphone. » ; dans la liste, un bouton micro à côté de chaque histoire lue.
- Écouter (L8) : l'histoire est reprise phrase par phrase, lue par l'allié qui la dit (ou la voix du narrateur), à 0,8× par défaut ou 1×, français à la demande pour les répliques d'une phrase.
- S'enregistrer (L9) : le micro du téléphone, arrêt au carré ou automatique après 15 secondes, niveau en direct. Chrome demande l'autorisation au premier essai ; si elle est refusée, on peut répéter quand même et passer avec « Je l'ai dite ».
- Comparer (L10) : modèle, ta voix, ou les deux à la suite ; réessayer autant de fois qu'on veut. Puis 5 étoiles pour dire à quel point l'essai ressemble au modèle (demande de Léo) : évaluation à titre indicatif, jamais comptée dans la progression, effacée au nouvel essai.
- Fin (L11) : phrases répétées sur le total, tes derniers essais à réécouter (avec tes étoiles), effacement possible, et le repère « répétée » dans la liste des histoires. Ni XP ni lei : rien n'est noté, donc rien n'est récompensé au temps passé.
- Seul le dernier essai par phrase est gardé, sur le téléphone ; les enregistrements ne vont pas dans la sauvegarde exportée.
- Correction : une phrase finie par une citation (« … „Mulțumesc frumos!”. ») perdait son point final dans l'écoute phrase par phrase.

## 0.16.1 — 2026-12-11

Peaufinage de l'accueil et de la session du jour (retours de Léo).

- Session du jour : les corrections des exercices sont variées (Bravo !, Exact !, Bine!, Pas encore, On y reviendra…) comme dans les quiz, et « Excellent ! » s'affiche en violet après 5 réussites d'affilée. Elles étaient restées figées sur « Juste ! » / « Pas tout à fait » dans ces exercices.
- « Chemin du jour » devient « Aujourd'hui ». Une étape faite n'a plus « · fait » à côté : le texte barré suffit.
- « Apprendre » dans Aujourd'hui lance directement les exercices de la leçon conseillée (ou son rappel), puis enchaîne sur 3 tableaux de conjugaison (À revoir s'il y en a, sinon verbes fréquents), puis revient à l'accueil. Même chose depuis le bilan de la session du jour.
- « + Encore 5 mots » devient un encadré discret en pointillés ocre, avec un « + » et un chevron. La première fois qu'on revient à l'accueil après une session, il apparaît en glissant avec un halo et l'étiquette « Nouveau » (désactivé si les animations sont réduites).

## 0.16.0 — 2026-12-11

Phase 5, premier lot : l'onglet Lire & parler s'ouvre avec les histoires graduées, d'après les maquettes du lot 18 (L1 à L6) et les choix de Léo (récit + dialogues, 4 questions + mots, shadowing en v0.16.1, 8 histoires B1).

- Lire & parler (L1) : reprise de l'histoire en cours, Histoires ; jeux de rôle, journal et culture marqués « bientôt ».
- 8 histoires B1 de 170 à 210 mots, situées en Moldavie : la rutieră de Nea Nicu, le marché de Doamna Lilia, les plăcinte de Bunica, le pețit d'Andrei, la route de Soroca, le café chez Tania, la nuntă, les vendanges. Récit en paragraphes et répliques des alliés en bulles.
- Lecteur (L3) : le récit est en Literata (police de lecture, demandée par Léo à la place de Fraunces), 18 px, interligne large ; taille réglable (Aa). Page par page, écoute de la page avec la voix de chaque allié, vitesse 1× ou 0,8×, français à la demande. Les traits d'union (i-a, s-o) ne coupent plus la ligne. Chaque partie a son titre (demande de Léo) : un titre par paragraphe de récit (« Au marché », « Le pressoir »…) et « Dialogue · Lilia et Léo » au-dessus des répliques.
- Mot touché (L4) : traduction dans le contexte, forme de base, note MD, et « Ajouter aux révisions ». Un mot déjà en attente parmi les nouvelles cartes peut passer en priorité.
- Questions (L5) : 4 questions de compréhension en roumain (traduction dessous), avec la phrase du texte qui donne la réponse.
- Bilan (L6) : 10 XP par bonne réponse (moitié pour une question déjà réussie un autre jour, anti-« farming »), 2 lei par bonne réponse à la première lecture, et la liste des mots touchés à ajouter d'un geste.
- Mots ajoutés : ils passent en tête des nouvelles cartes de Réviser. Les 50 mots nouveaux des histoires sont dans un pack « à la demande » (core.b1.histoires-1) : aucune carte n'est créée tant que tu ne les ajoutes pas, et ils restent hors du quiz, de Mes cartes et des statistiques jusque-là.
- Relecture indépendante du lot : 7 erreurs corrigées (faux ami « compote », « consuegros » remplacé par « cuscri » expliqué, formule du pețit, place de la forteresse de Soroca, ordre des histoires), plusieurs améliorations reprises. Les éléments à faire confirmer par un natif sont marqués `natif-requis` ou `doute`.

## 0.15.2 — 2026-12-11

Accueil repensé, plus aéré, d'après la proposition A « Le fil du jour » du lot 17, VALIDÉE par Léo.

- Barza se tient dans l'anneau de l'objectif du jour, avec sa bulle à côté et l'XP en une ligne. Il n'y a plus de bloc « Objectif du jour » séparé.
- Le Chemin du jour se lit de haut en bas : l'étape en cours devient le grand bouton rouge (Session du jour, Apprendre puis Quiz mélangé) et les autres étapes sont de simples lignes. L'ancien chemin horizontal et le bouton « Session du jour » faisaient doublon. Une fois le chemin terminé, il reste « Continuer quand même ».
- La ligne de cœurs est retirée de l'accueil. La pastille cœur en haut reste (VALIDÉ) et ouvre le sac.
- En bas, à portée de pouce : la tuile Jeu du jour en vert vigne (VALIDÉ) et la tuile de l'étape du voyage, en pointillés.
- Le coffre à ouvrir s'affiche dans un ruban doré, au lieu d'une carte de plus.
- Rien ne change pour l'écran de pause (plus de cœurs), les fêtes ni l'avis de gel.

## 0.15.1 — 2026-12-11

Scènes des alliés : les 30 suivantes (lots 2 à 4), comme décidé avec Léo (moteur + 8 scènes, puis lots de 10).

- 30 nouvelles scènes de session du jour (content/scenes/scenes-2.json, -3, -4) : les 150 mots restants du pack « Famille et quotidien » ont chacun leur scène. Les 190 éléments du pack sont couverts par 38 scènes.
- Fil conducteur : les fiançailles d'Andrei avec Irina (socrii, cumnații, nunta), la cuisine de Bunica, le marché de Doamna Lilia, la rutieră de Nea Nicu, les fêtes (anniversaire, Pâques, naissance).
- Chaque lot a été relu par un relecteur indépendant (grammaire, accords, diacritiques, naturel, tutoiement/vouvoiement, traductions, faits pratiques) : 13 + 12 + 11 corrections appliquées. Les points à confirmer par un natif sont notés dans chaque scène (`review.status` : natif-requis ou doute).

## 0.15.0 — 2026-12-11

Succès, garde-robe et défi fantôme (phase 4), d'après les maquettes du lot 16 (U1 à U3, V1, V2, F1 à F4) VALIDÉES telles quelles par Léo.

- Succès (Profil > Succès) : 16 succès en 6 familles (régularité, mémoire, grammaire, conjugaison, voyage, exploits), chacun en bronze, argent et or : 48 badges brodés en pixel art. Un niveau atteint = 10, 25 ou 50 lei, jamais d'XP (VALIDÉ). Les mesures viennent de l'historique, donc les badges déjà mérités sont donnés à la mise à jour, sans fête. Fiche de chaque succès (U2) et nouveau badge sur l'écran de fin d'exercice (U3).
- Garde-robe dans le Vestiaire (VALIDÉ) : 5 accessoires d'exploit, d'après la planche du 9 décembre (déblocages VALIDÉS) : căciulă (« Fidèle » argent, 30 jours de série), couronne de fleurs (« Mots en poche » argent, 100 mots), grappe de raisin (« Chasseur de boss » bronze), toque de diplômée (rang C1), mărțișor (le 1er mars, porté tout le mois, avec un écran de fête). Ceux qui restent à gagner sont grisés, avec un cadenas, la condition et la jauge.
- Défi fantôme (VALIDÉ : contre ton record sur ce type) : pendant un quiz, une leçon ou un rappel de grammaire et les conjugaisons (tableau, choix du temps), une pastille dit « Toi 6 · fantôme 5 · tu mènes ». En fin d'exercice : « Fantôme battu ! » ou « Le record tient encore », avec le détail question par question, sur un ton neutre. Pas de fantôme en révisions, ni dans le boss.
- Mes records (Profil) : le record de chaque type d'exercice (quiz, grammaire, conjugaisons) et celui du sprint.
- Barème des lei : badges de succès et boss ajoutés.
- Pas de nouvelle version de la base ni de la sauvegarde : badges dans `achievements`, lei dans `xpLog` (`lei:succes`).
- 13 nouveaux tests (succès, accessoires, fantôme).

## 0.14.1 — 2026-12-11

Session du jour repensée en 4 temps, d'après les maquettes S0-S6 et G1-G4 (choix de Léo du 2026-12-10).

- Session du jour (accueil) : échauffement (10 cartes dues au plus), scène des alliés, 9 exercices sur les 5 mots du jour, bilan. Elle a une vraie fin : une carte ratée à l'échauffement revient une seule fois, puis FSRS la reprend.
- Scènes : 8 dialogues courts entre alliés (40 mots du pack « Famille et quotidien »), relus par un relecteur indépendant (3 erreurs corrigées). Mots du jour surlignés, toucher = traduction, écoute par réplique (voix de chaque allié) ou en entier, français à la demande. Fichier content/scenes/scenes-1.json, contrôlé en test.
- Exercices mélangés : écouter et choisir, associer les paires, compléter une réplique de la scène, FR → RO, remettre une réplique dans l'ordre. Pas de cœur perdu dans la session du jour. En fin d'exercices, chaque mot entre dans les révisions : « Bien » s'il n'a jamais été raté, « À revoir » sinon.
- « Encore 5 mots » : nouvelle scène sans échauffement, depuis le bilan ou l'accueil.
- Chemin du jour sur l'accueil : session du jour → 2 leçons ou conjugaisons → quiz mélangé. L'onglet de l'étape suivante s'allume (halo ocre, 3 pulsations puis fixe), et la bulle de Barza propose d'y aller avec un bouton.
- Boutons de notation : « Bien » en contour vert, « Difficile » en orange.
- Pack « Famille et quotidien » 1.2.0 (passe de vérification : dexonline, fréquences de sous-titres, corpus MOROCO) : « verișoară » devient la forme principale de « cousine » (« vară » acceptée) ; variantes orales acceptées et affichées au dos de la carte : nevastă, bărbat, tanti, « Să-ți fie de bine! », « Ieșiți la următoarea? » ; ajout de « Mersi! ».
- 15 nouveaux tests (scènes, plan, reprise unique, exercices, chemin du jour).

## 0.14.0 — 2026-12-11

Boss de grammaire, coffres et objets bonus (phase 4), d'après les maquettes du lot 15 (B0 à B3, C1, C2, O1 à O4) VALIDÉES telles quelles par Léo.

- Deux boss de grammaire jouables (VALIDÉ) : Zmeul à Soroca (les cas, 3 leçons) et Păcală à Bălți (les pronoms, 4 leçons). Ouverts depuis l'étape du voyage et depuis le thème de grammaire. Les autres boss s'ouvriront avec leurs leçons.
- Combat (B1) : 15 questions mélangées tirées des leçons du boss, sans second essai. Le boss a 12 points de vie, une bonne réponse = un coup. 3 erreurs au plus, et chaque erreur coûte aussi un cœur (VALIDÉ). Le boss des irréguliers passe à la même règle (« Erreurs n / 3 », cœurs pixel).
- Victoire (B2) : la 1re fois, un coffre et 40 lei. Ensuite, 1 chance sur 3 d'un objet bonus, au plus une fois par jour et par boss (VALIDÉ). Défaite (B3) : « À retenir » sur les erreurs. Les lei du boss des irréguliers déjà vaincu sont versés au premier lancement.
- Coffres (C1, C2) : gagnés à la 1re victoire contre chaque boss, à chaque étape du voyage atteinte et tous les 7 jours de série (VALIDÉ), y compris ceux déjà mérités avant cette version. Contenu : 1 objet bonus, souvent 20 à 60 lei, 1 chance sur 4 d'un accessoire pas encore possédé, parfois un gel. Sons choisis par Léo sur la page d'écoute : « Miroitement » en boucle tant que le coffre est fermé (toutes les 1,8 s), « Trésor » à l'ouverture (« toc » du couvercle, trois marches, accord chaud), avec une vibration plus franche (demande de Léo).
- Objets bonus : potion (+3 cœurs, à boire dans le sac), plume (+5 cœurs à 0, à la place de la récupération, aussi depuis la pause de l'accueil), bouclier (aucun cœur perdu jusqu'à la fin de l'exercice), lanterne (2 propositions écartées ou la 1re lettre, pas de cœur perdu sur cette question, note plafonnée à A), fer à cheval (annule la prochaine erreur, note plafonnée à S : le S+ reste réservé au sans-faute, VALIDÉ). Barre d'objets dans les quiz, leçons, conjugaisons et boss (O1, O2).
- Sac « Cœurs et objets » (O4) : vrais nombres, coffres à ouvrir. Accueil : carte « coffre à ouvrir ».
- Pas de nouvelle version de la base ni de la sauvegarde : l'inventaire va dans `profile.objets`.
- 13 nouveaux tests (tirages, protections, plafonds de note, boss, coffres, potion et plume) : 428 au total.

## 0.13.1 — 2026-12-11

Jeu du jour avec Vulpița (phase 4), d'après les maquettes du lot 14 (J1 à J6) VALIDÉES telles quelles par Léo.

- Deux jeux qui alternent un jour sur deux, ouverts depuis la carte « Jeu du jour » de l'accueil (H0), et depuis un bouton pendant la pause des exercices (H5) : le jeu reste jouable à 0 cœur.
- Vendange : 60 s, des grappes tombent avec un mot, on touche celles qui suivent la règle du jour (noms féminins, masculins ou neutres, à tour de rôle). Gagné à 12 grappes, 3 erreurs au plus ; une bonne grappe laissée tomber ne compte pas. Les grappes tombent un peu plus vite au fil du jeu.
- Marché : Vulpița tient le stand, 8 clients. Le prix et le billet du client sont dits (synthèse vocale) et écrits en toutes lettres, jamais en chiffres. On rend la monnaie en 1, 2, 5, 10, 20 et 50 lei. Gagné à 6 justes. La correction explique les pièges « treisprezece / treizeci ».
- Victoire : +1 cœur une fois par jour, même au-delà de 5 (jusqu'à 10). Rejouable sans limite, jamais de cœur perdu, ni XP ni lei (pas de récompense du temps passé).
- Fin de partie (J3, J6) : Vulpița fière ou déçue, et un « À retenir » (genre et pluriel des mots ratés, nombres confondus, « de » à partir de 20).
- Au-delà de 5 cœurs, l'accueil et le sac disent « 6 cœurs, bonus compris ».
- 31 nouveaux tests (alternance, règle du jour, partie gagnable, fin de partie, nombres en lettres, monnaie, +1 cœur par jour) : 415 au total.

## 0.13.0 — 2026-12-11

Cœurs et quiz de récupération (phase 4), d'après les maquettes validées du lot 11 (H0 à H6, S3-cœurs). Le jeu du jour avec Vulpița (Vendange et Marché) suit en v0.13.1, après maquettes (choix de Léo).

- 5 cœurs. Une erreur en exercice coûte un cœur : quiz, leçons et rappels de grammaire, conjugaisons (un tableau raté = un seul cœur), boss. Les révisions « À revoir » ne coûtent jamais de cœur (VALIDÉ par Léo). « Presque juste » (diacritiques) ne coûte rien.
- Recharge seule : +1 cœur toutes les 4 h, jusqu'à 5 (VALIDÉ). Au-delà, jusqu'à 10 : jeu du jour (v0.13.1) et objets (v0.14).
- À 0 cœur, la fenêtre « Plus de cœurs » (H2) remplace la question suivante, cigogne triste avec sa larme (demande de Léo). Quiz de récupération (H3) : 5 QCM tirés de tes erreurs les plus fréquentes, 1 faute permise, +3 cœurs, 2 essais par jour (VALIDÉ). Pas d'XP ni de lei pour ces réponses ; une erreur y repart d'office dans les révisions.
- Après 2 essais ratés, exercices en pause jusqu'au prochain cœur (H5), avec l'heure de reprise. Révisions, lecture des leçons, Mes cartes et Progression restent ouvertes.
- « Quitter et garder ma place » : le quiz ou la leçon en cours est gardé sur le téléphone, et l'accueil propose de le reprendre à la même question. Les séances de conjugaison se relancent en un geste (pas de place gardée, le sprint est chronométré).
- Accueil (H0) : pastille des cœurs à la place de celle des gels (les gels restent dans le calendrier et le Profil), rangée de cœurs et heure du prochain cœur. Fin d'exercice (S3) : cœurs perdus et prochain cœur. Correction (H1) : « −1 » et cœurs restants.
- Profil : « Cœurs et objets » (H6, nouveau code) avec les 5 objets bonus validés (potion, plume, bouclier, lanterne, fer à cheval), à ×0 jusqu'à la v0.14 qui les fera gagner. Icônes en pixel art.
- Pas de nouvelle version de la base ni de la sauvegarde : l'état des cœurs va dans `profile.hearts`.
- 11 nouveaux tests (recharge, perte, plafond, récupération, tirage des questions, rien dans les tentatives) : 384 au total.

## 0.12.9 — 2026-12-11

Leçons d'Apprendre beaucoup plus pédagogiques, à la demande de Léo (« je ne sais même pas ce qu'est le datif »). Modèle VALIDÉ par Léo sur la leçon « Je te le donne ».

- Nouveau modèle de leçon : À voir avant, L'idée (en partant du français), Dans la vraie vie (une petite scène moldave avec l'audio, puis à quoi sert la règle), Pas à pas (étapes numérotées, petits tableaux, « Petit test » à révéler), À retenir, puis exemples et piège.
- Glossaire de 30 mots de grammaire (datif, COD, participe, subjonctif…) : dans les leçons, ils sont soulignés, et un toucher ouvre une explication simple avec un exemple. Contrôlé au build (aucun renvoi cassé).
- Les 8 leçons de grammaire et les 7 fiches de temps de Conjugaisons sont réécrites sur ce modèle. IDs inchangés, progression intacte.
- Relecture indépendante : formes corrigées devant « o » (ne-o, v-o, le-o au lieu de ni-o, vi-o, li-o, une erreur présente depuis la v0.9), trait d'union au passé composé (mi l-a dat), noms en -ie (familiei), subjonctif de « a fi », « si » + conditionnel limité aux situations imaginées, et d'autres précisions.
- Typographie : plus de retour à la ligne avant « ? » ou « : », ni au milieu de « dat-o ».
- 5 nouveaux tests (renvois au glossaire, gras dans l'italique, typographie).

## 0.12.8 — 2026-12-10

Calendrier de série et statistiques expliquées (maquettes du lot 13 : K1, K2, K3, K4, M1, validées telles quelles par Léo).

- Calendrier de série (K1) : il s'ouvre depuis la flamme et le gel de l'accueil, la carte « 7 prochains jours » de Réviser et la case Série du Profil. C'est une vue mensuelle, avec les mois précédents (jusqu'au premier jour d'activité) et les douze mois à venir. Jours passés : rouge = série validée (100 XP et plus), pointillé ocre = révisé sous 100 XP, bleu givre = sauvé par un gel. Aujourd'hui et les jours à venir montrent les cartes prévues. Les fêtes apparaissent en icône pixel.
- Toucher un jour affiche son détail : XP, cartes révisées et exercices pour un jour passé ; cartes prévues pour un jour à venir ; la fête du jour, avec un lien pour l'ouvrir ou la rejouer si elle est passée.
- Statistiques : les cases Rétention et « Mots par état » portent un ⓘ et ouvrent une explication (K2, K3). La rétention indique le nombre de cartes sur lequel elle est calculée. « Cartes par état » devient « Mots par état » (Pas encore vus, En cours, Maîtrisés), parce que la case compte des mots et non des cartes. La case rétention du Profil ouvre la même explication.
- « mots vus » (Profil) ouvre Mes cartes filtré sur « Déjà vus » (K4), les mots les plus récemment révisés en tête, avec leur traduction et leur fiche. Le retour ramène au Profil. Le filtre est aussi proposé dans la liste « État » de Mes cartes.
- Aucune nouvelle table ni nouvelle version de sauvegarde : tout est lu dans l'historique existant (XP figée par jour, journal de révisions, exercices, cartes).
- 12 nouveaux tests (grille du mois, états des jours, cartes prévues, rétention détaillée, filtre « Déjà vus ») : 370 au total.

## 0.12.7 — 2026-12-10

### Note de fin d’exercice et lei (1er temps)

Lei, 1er temps : note de fin d'exercice D → S+ et monnaie du jeu (lei moldaves), d'après les maquettes validées du lot 12 (S3-note, S3-note-lent, X2). 

- Note de fin d'exercice (VALIDÉ par Léo) : score sur 100 = précision 80 (presque juste = ½) + rythme 10 + rattrapage 10. Notes : S+ 97 et plus sans faute, S 90, A 80, B 65, C 50, D en dessous. Tout juste mais lent = A : le temps ne fait que monter la note.
- Rythme : temps moyen des bonnes réponses face à une cible par type (QCM 6 s, à taper 15 s, grammaire 12 s, case de conjugaison 5 s, forme isolée 7 s). La lecture audio est exclue du chrono. Pas de chrono en révisions (10 points d'office).
- Rattrapage : +5 par élément déjà raté avant la session et réussi du premier coup, 10 au plus. Un deuxième essai après correction ne compte pas dans la note.
- Lei pour 10 questions : D 1, C 3, B 5, A 8, S 12, S+ 16 ; 20 questions comptées au plus ; niveau du contenu et gains dégressifs comme l'XP (même élément le même jour ½, ¼, puis 0 ; mot maîtrisé ½). Autres gains : objectif du jour 10, tous les 7 jours de série 20, étape du voyage 50, palier de rang 100, record personnel battu 5. Les étapes et paliers déjà atteints sont crédités une fois.
- Écran de fin (révisions, quiz, grammaire, conjugaisons) : tampon brodé de la note, détail précision / rythme / rattrapage, lei gagnés et tas de pièces qui tombent (idée de Léo) : plus de lei, plus gros tas (15 pièces au plus), moins de 1,5 s, petit tintement doux, un toucher passe l'animation, rien ne bouge si « Réduire les animations » est activé.
- Profil : solde de lei et page « Comment gagner des lei » (X2). Pièce de 1 leu en pixel art (création originale).
- Pas de nouvelle version de la base ni de la sauvegarde : les lei vont dans le journal `xpLog` existant (raison `lei:…`, clé unique, jamais comptée dans l'XP) ; les tentatives gardent leur temps de réflexion (`ms`, champ facultatif).
- 19 nouveaux tests (seuils, rythme sans pénalité, rattrapage, barème, anti-farming, tas, chrono, crédit unique en base, record, bonus).
Musique d'ouverture.

- « Point par point » (CHOISIE par Léo parmi 3 sur la page d'écoute) : au timbre Bois de l'app, une note par rang du losange qui se brode, un accord quand Barza surgit, une dernière note quand le titre monte. 1,3 s, générée en code (aucun fichier audio).
- Suit l'interrupteur Sons du Profil et le volume multimédia. Jouée aussi quand les animations sont réduites.
- Chrome laisse jouer le son sans toucher l'écran pour une app installée sur l'écran d'accueil. Ailleurs, elle part si l'on touche l'animation ; sinon l'ouverture reste silencieuse, et le son ne part jamais en retard.
- L'écran de l'icône au démarrage est celui d'Android : on n'y touche pas (choix de Léo).

### Boutique et vestiaire (2e temps)

Lei, 2e temps : la boutique et le vestiaire, d'après les maquettes validées du lot 12 (M0, M8, M9).

- Boutique (Profil → Boutique) : solde, rayons (cigogne, thèmes, frises, sons, titres, utile), vente du jour à −20 % qui change chaque jour (ni thème ni gel), liste de souhaits avec la jauge « encore X lei ». Fiche de chaque objet avec aperçu : la cigogne qui le porte, l'écran d'accueil aux couleurs du thème, la frise, l'écoute du timbre, le titre sous ton nom. Si le solde ne suffit pas : ce qui manque et une estimation en jours à ton rythme.
- Premier lot (prix VALIDÉS, niveau serré) : 4 accessoires à 350 lei (chapeau de paille, lunettes de soleil, perce-neige, cozonac, dessinés en pixel sur la cigogne), 2 thèmes complets à 1 600 lei (Nuit de Cricova, Iarnă), 3 frises à 500 lei (vigne, étoile, épis), 2 timbres à 700 lei (Țambal, Clochette), 5 titres à 150 lei (Ucenic, Călător, Vorbăreț, Povestitor, Gospodar), gel de série à 300 lei (un seul acheté en réserve, utilisé après les gels gagnés).
- Vestiaire (Profil → Vestiaire) : ce que tu portes (accessoire, thème, frise, sons, titre) et tout ce que tu possèdes, achats et objets gagnés ensemble (sac de voyage d'Orhei). Un objet par emplacement.
- Jamais de contenu d'apprentissage ni d'objet bonus de boss en vente ; pas d'alliés à vendre (tenues d'alliés plus tard).
- 12 nouveaux tests (catalogue, vente du jour, achat unique, solde, gel en réserve et dans la série, vestiaire) : 358 au total.
- Pas de nouvelle version de la base ni de la sauvegarde : un achat est une ligne `lei:achat` négative du journal `xpLog`, ce qu'on porte va dans le profil (`look`, `accessory`, `wish`).

## 0.12.6 — 2026-12-10

Peaufinage des exercices après usage sur le téléphone (retours de Léo).

- Corrections variées : « Juste ! », « Bravo ! », « Bien joué ! », « Exact ! », « Bine! »… sans répéter deux fois de suite ; côté erreurs : « Pas encore », « Pas cette fois », « On y reviendra »… « Excellent ! » est réservé aux séries (5 bonnes réponses d'affilée et plus), avec un contour violet (`--excellent`). Quiz, leçons et conjugaisons.
- Mots dans l'ordre : la difficulté monte dans le quiz. 1re phrase sans piège, 2e avec 1 mot en trop, ensuite 2 (d'abord une autre forme du même mot, puis des mots d'autres phrases). Une ligne prévient du nombre de mots à laisser de côté.
- Une erreur de quiz part d'office en révision (plus de bouton « Ajouter aux révisions ») : carte apprise due tout de suite, carte nouvelle en tête des prochaines nouvelles ; une carte suspendue reste suspendue. La correction l'indique.
- Bouton « Je ne sais pas » sous « Valider » : quiz (traduction, phrase à trous, ordre), leçons de grammaire, conjugaisons (tableau, roulette, boss ; pas en sprint). Dans un tableau, les cases vides comptent comme ratées, les autres sont corrigées.
- « Continuer » coupe net la voix (et tout changement d'écran aussi).
- Écran de fin : la ligne « comptent moins » devient « XP réduite : déjà vus aujourd'hui ou maîtrisés (n) ».
- Mes cartes : les filtres Niveau, Thème, Pack et État s'ouvrent dans une feuille « Broderie » (titre Fraunces, frise, coches ocre) au lieu de la liste native d'Android. Badges : « En cours » bleu lin, « Nouvelle » turquoise.
- Carnet de famille : chaque allié a un genre de voix. Les hommes (Nănașul Vasile, Vărul Andrei, Nea Nicu) parlent nettement plus grave ; si le téléphone a une vraie voix roumaine d'homme, elle est utilisée.
- Pack « Famille et quotidien » 1.1.0 : « verișor » et « verișoară » ajoutés comme variantes de « văr » et « vară » (acceptées en traduction tapée, affichées sur la fiche « On dit aussi », trouvées par la recherche). Nouveau champ `alt` dans le schéma.
- 11 nouveaux tests.

## 0.12.5 — 2026-12-10

Musique d'ouverture.

- « Point par point » (CHOISIE par Léo parmi 3 sur la page d'écoute) : au timbre Bois de l'app, une note par rang du losange qui se brode, un accord quand Barza surgit, une dernière note quand le titre monte. 1,3 s, générée en code (aucun fichier audio).
- Suit l'interrupteur Sons du Profil et le volume multimédia. Jouée aussi quand les animations sont réduites.
- Chrome laisse jouer le son sans toucher l'écran pour une app installée sur l'écran d'accueil. Ailleurs, elle part si l'on touche l'animation ; sinon l'ouverture reste silencieuse, et le son ne part jamais en retard.
- L'écran de l'icône au démarrage est celui d'Android : on n'y touche pas (choix de Léo).

## 0.12.3 — 2026-12-10

Fêtes du calendrier moldave (maquettes du lot 10 : A0-fete, E1, E2, E3, E4, A0-anniversaire).

- Fête du jour : carte brodée en haut de l'accueil, et la session du jour commence par elle. Elle reste tant qu'elle n'est pas faite, jusqu'à la fête suivante (l'ancienne reste rejouable depuis le calendrier). Aucune fête antérieure à l'installation de cette version n'est proposée.
- Fiche de la fête (E1) : courte explication culturelle, note MD, phrases du jour avec l'audio. Session de 12 exercices sur les mots de la fête (QCM, à taper, à trous, ordre), qui compte dans l'XP et l'objectif du jour comme un quiz.
- Fin (E3) : la fête est marquée faite, un souvenir pixel rejoint le calendrier, et je peux ajouter ses mots à mes révisions : ils passent en tête des nouveaux mots, au rythme habituel de 10 par jour. Sans ce choix, les mots des fêtes ne créent aucune carte.
- Calendrier des fêtes (E4, Profil) : douze mois passés (faites, rejouables) et douze à venir.
- Les 15 fêtes validées : Anul Nou (1er janvier), Crăciunul pe stil vechi (7 janvier), Boboteaza (19 janvier), Mărțișor (1er mars), Ziua Femeii (8 mars), Paște, Paștele Blajinilor (Pâques + 8 jours), Ziua Victoriei (9 mai), Ziua Independenței (27 août), Limba noastră (31 août), Ziua Vinului (1er samedi d'octobre), Hramul Chișinăului (14 octobre), Crăciun (25 décembre), ton anniversaire (7 août, VALIDÉ) et l'anniversaire de Barza (9 décembre, VALIDÉ, à partir de 2027).
- Moteur des dates (`engine/fetes.ts`) : Pâques orthodoxe calculée (algorithme julien), Paștele Blajinilor à Pâques + 8 jours, premier samedi d'octobre pour Ziua Vinului. Dates vérifiées le 2026-12-10 (timeanddate, officeholidays, Moldpres).
- Contenu : `content/fetes/` (calendrier + un pack par fête, 292 mots et expressions, 15 icônes pixel 16×16). Relecture indépendante par deux passes d'agent relecteur (35 corrections sur les 6 premiers packs, une trentaine sur les 9 suivants : genre de mărțișor, « Bogdaproste », « Să fim sănătoși! », le Hram du 14 octobre = Acoperământul Maicii Domnului et non la fête de la cathédrale, etc.) (naturel des exemples, « revelion » en minuscule, « casa de cultură », notes MD sur les calques du russe, dates de l'urat et du colindat en Moldavie, Métropoles de Moldavie et de Bessarabie). 27 éléments à faire vérifier par un natif (statut natif-requis ou doute). `npm run check:content` valide aussi les packs et le calendrier des fêtes.
- Pas de nouvelle version de la base ni de la sauvegarde : fêtes faites dans `achievements` (« fete:craciun:2026 »), packs des fêtes installés seulement à l'ajout des mots, réinstallés au démarrage après l'import d'une sauvegarde.
- 22 nouveaux tests (Pâques orthodoxe 2024-2030, règles de dates, fête en attente, ajout des mots, réinstallation) : 312 au total.

## 0.12.2 — 2026-12-10

Animation d'ouverture, petit lot avant les cœurs (v0.13).

- Ouverture « Point de croix » (VALIDÉE par Léo parmi 4 propositions) : un losange brodé rouge et ocre se dessine du centre vers les bords, puis la cigogne surgit au milieu, avec « Barza » et un salut selon l'heure (bună dimineața, bună ziua, bună seara). 1,2 s, en SVG et CSS : aucune image, vidéo ni bibliothèque en plus.
- Jouée une fois par lancement de l'app, pas en revenant d'un autre onglet. Un toucher l'interrompt. L'app se charge pendant l'animation.
- Animations réduites (réglage du Profil ou du téléphone) : écran fixe de 0,3 s, sans mouvement.
- Fin de session : la mention « jamais de malus » disparaît, à la demande de Léo (les cœurs arrivent en v0.13).
- 3 nouveaux tests (salut selon l’heure, losange, durée) : 294 au total.

## 0.12.1 — 2026-12-10

Corrections après usage sur le téléphone (retours de Léo sur les sons et les interactions).

- Équilibre des sons : la bonne réponse baisse d'environ 40 % ; l'erreur, trop grave pour un haut-parleur de téléphone, monte d'un cran et est doublée à l'octave, tout en restant deux notes douces qui descendent (jamais de buzzer).
- Vibration d'erreur nettement plus forte : 70 ms, pause, 110 ms (au lieu de 40 ms). Le test de l'interrupteur « Vibrations » du Profil utilise ce motif.
- Bonne réponse en vert sauge (`--juste`, #8FC489) au lieu de l'ocre, dans les quiz, les leçons et les conjugaisons. « Presque juste » reste ocre, l'erreur reste rouge.
- Session du jour : toucher la carte la retourne, avec une animation de demi-tour (coupée si « Réduire les animations » est actif). Le bouton « Afficher la réponse » reste.
- Son de victoire à la fin d'une session de révision, d'un quiz, d'une leçon de grammaire ou d'un exercice de conjugaison (sauf boss raté). « Clochettes » (choix de Léo) : trois clochettes qui montent, puis un accord Bois avec un voile cristallin.
- Barza claque du bec quand on la touche (accueil et Profil) : 5 cris en boucle, petite vibration et un sautillement (coupé si « Réduire les animations »). « Claquements de bec » (choix de Léo), comme une vraie cigogne blanche.
- Flamme de la série plus jaune-orangée (orange #FF8C1A, cœur jaune #FFD23F), à l'accueil et en fin de session.
- Plus d'ouverture automatique du clavier dans les exercices de saisie (quiz, leçons, conjugaisons) : il s'ouvre quand on touche la case. Les lettres ă â î ș ț ne l'ouvrent pas non plus si on n'est pas en train de taper.

## 0.12.0 — 2026-12-09

Gamification, 2e étape (phase 4) : le voyage à travers la Moldavie, les rangs à paliers, les récompenses et les alliés, d'après les maquettes validées du lot 9 (A0, A1, A2, S5, M0, M7).

- Voyage en 8 étapes débloquées par l'XP totale (seuils VALIDÉS par Léo) : Chișinău (départ), Orhei 1 500, Soroca 4 000, Bălți 8 000, Cahul 13 000, Saharna 19 000, Cricova 26 000, Ungheni 34 000 XP. L'XP figée ne baisse jamais, donc une étape atteinte le reste.
- Accueil (A0) : bandeau de l'étape en cours et XP restante avant la suivante. Carte du voyage (A1) et écran d'étape (A2) : l'allié qui t'accueille avec sa réplique et l'audio, le lieu, ce qui est débloqué (accessoire, carnet, boss de l'étape, fiche culture de la phase 5).
- Rangs CECR à paliers (VALIDÉ par Léo : « je peux » ET XP) : B1 · palier 2 = 8 « je peux » B1 sur 24 et 3 000 XP, B1 · palier 3 = 16 et 8 000 XP ; même logique ensuite jusqu'à C1 · palier 3 (palier 1 d'un niveau = tous les « je peux » du niveau précédent). Un palier obtenu reste acquis, même si un « je peux » est décoché.
- Récompenses (S5) : nouvelle étape (Nea Nicu annonce l'arrivée, confettis en canvas, son et vibration de la v0.11.1) et nouveau palier (cigogne fière, avancée vers le palier suivant). Montrées hors des sessions, une seule fois ; à la première ouverture, une seule fête pour la plus haute étape déjà atteinte.
- Sac de voyage débloqué à Orhei : la cigogne le porte partout (calque pixel par-dessus ses six humeurs) si elle n'a pas déjà un accessoire.
- Alliés (piste A validée) : Vărul Andrei, Nea Nicu et Doamna Lilia dès Chișinău, Bunica Ileana à Orhei, Cumătra Tania à Soroca, Nănașul Vasile à Bălți. Carnet de famille (M7, nouveau code) dans Profil, avec une fiche par allié : présentation, façon de parler, grammaire, sujets, répliques lues avec une voix propre (hauteur et débit). Répliques à faire relire par un natif.
- Profil (M0) : rang et prochain palier, étape du voyage. Toutes les icônes d'objets sont en pixel art (sac, carnet, bol, parchemin), jamais d'émoji.
- Contenu à part : `content/voyage/voyage.json` (étapes et alliés), contrôlé par `npm run check:content` (seuils croissants, alliés connus, virgules roumaines, pas d'espace avant « ! ? »).
- Pas de nouvelle version de la base ni de la sauvegarde : les récompenses vues vont dans la table `achievements` existante (« etape:orhei », « palier:B1-2 »).
- 14 nouveaux tests (voyage, paliers, plancher de rang, récompenses en base, accessoire) : 290 au total.

## 0.11.1 — 2026-12-09

Habillage sonore et vibrations, petit lot à part avant la v0.12.

- Sons générés en code sur le téléphone (Web Audio) : aucun fichier audio, aucune banque de sons, aucun appel réseau, environ 3 Ko. Créations originales, écoutées et choisies sur la page d'écoute (timbre « Bois », petit marimba doux).
- Événements sonorisés : bonne réponse, mauvaise réponse (deux notes graves et douces, jamais de buzzer), presque juste (diacritiques), palier de combo, objectif du jour atteint, gel utilisé (au moment où l'on referme le bandeau de l'accueil, car le navigateur bloque le son à l'ouverture de l'app). Prêts pour plus tard : nouvelle étape, boss vaincu, boss raté, coffre (`feedback('etape')`, etc.).
- Partout pareil : révisions, quiz, leçons de grammaire, conjugaisons (tableau, sprint, roulette, choix du temps, boss).
- Vibrations : rien sur une bonne réponse, 40 ms sur une erreur, motifs courts pour presque juste, combo, objectif et gel.
- Réglages Sons et Vibrations du Profil désormais branchés : activer Sons joue un petit son d'essai, activer Vibrations une courte vibration. Les sons suivent le volume multimédia d'Android (une app web ne peut pas lire le mode silencieux).
- Un palier (combo, objectif) attend la fin du son de réponse, et la voix roumaine attend la fin du son en cours : rien ne se recouvre.
- 8 nouveaux tests (motifs courts, erreur grave et douce, vibrations bornées, interrupteurs respectés, appareil sans Web Audio) : 276 au total.

## 0.11.0 — 2026-12-09

Gamification, 1re étape (phase 4), d'après les maquettes validées du lot 8 (A0, S1, S3, X1, M6). Le voyage et les rangs (v0.12), les boss de module et coffres (v0.13), puis succès, garde-robe et fantôme (v0.14) suivent.

- XP pondérée (barème X1 VALIDÉ par Léo) : révision à l'échéance 10, mot presque oublié retrouvé 15 (rétrievabilité FSRS < 0,8), nouveau mot 5, quiz 4 à 6, exercice de grammaire 8 (+15 pour un rappel de leçon réussi à l'échéance), conjugaison 2 à 5 ; niveau B1 ×1 à C1 ×1,4 ; combo de 5 / 10 / 20 : +10 / +20 / +30 % ; « presque juste » ½ sans combo ; anti-farming : même élément le même jour ½ puis ¼ puis 0, mot maîtrisé travaillé hors échéance ½. Une erreur rapporte 0, jamais de malus.
- L'XP se déduit de l'historique (révisions et exercices), jour par jour. Les journées terminées sont figées dans le journal d'XP : un futur changement de barème ne retire jamais d'XP gagnée. Tout l'historique d'avant la v0.11 est compté (VALIDÉ par Léo). Rien n'est modifié dans les cartes ni dans l'historique.
- Objectif du jour en XP (VALIDÉ par Léo) : 200, 400 (conseillé), 600 ou 900 XP, toutes activités confondues. L'ancien objectif en cartes est converti (40 cartes = 400 XP). Réglage dans Profil, et au premier lancement (O3).
- Série de jours : un jour compte dès 100 XP. Un gel se gagne tous les 7 jours de série (2 au plus) et protège tout seul un jour manqué ; l'accueil le dit une fois, sans message culpabilisant. Gels en bleu givre (demande de Léo).
- Accueil (A0) refait : date, salutation roumaine selon l'heure, série et gels, anneau de l'objectif en XP, cigogne qui encourage (endormie une fois l'objectif atteint), « Session du jour » avec révisions, nouveaux mots et leçons à revoir.
- Sessions (révisions, quiz, leçons, conjugaisons) : combo d'XP commun, « +N XP » à chaque bonne réponse, cigogne fière en coin à 5, 10 et 20 d'affilée avec une courte vibration.
- Fin de session (S3) : XP détaillée par catégorie, bonus de combo, réponses comptées moins, erreurs à 0, objectif du jour et série ; lien vers le barème (X1).
- Profil : XP totale, série et record, gels. Statistiques : l'objectif est ramené en cartes (≈ XP / 10).
- Pas de nouvelle version de la base ni de la sauvegarde : les jours figés vont dans la table `xpLog` existante, une sauvegarde plus ancienne est recalculée à l'identique (testé).
- 31 nouveaux tests (barème, combo, anti-farming, résumé de session, série et gels, jours figés, bonus de leçon, aller-retour de sauvegarde) : 268 au total.

## 0.10.0 — 2026-12-09

Rappels discrets (changement de périmètre : les notifications étaient hors périmètre, Léo les réintroduit sous cette forme), d'après les maquettes P-R1 à P-R4.

- Profil > Rappels : « Rappels discrets », désactivés par défaut. À l'activation, Android demande l'autorisation des notifications. Si Barza est ouverte dans un onglet ou un autre navigateur, ou si les notifications sont bloquées, le réglage explique pourquoi il est indisponible.
- Pas d'horaire fixe : Chrome réveille l'app installée quand il le décide (Periodic Background Sync, au moins 12 h entre deux réveils, plus souvent si Barza est utilisée). Aucun serveur, aucun appel réseau : Barza compte les cartes à revoir sur le téléphone.
- Règles (VALIDÉES par Léo) : au plus un rappel par jour ; seulement s'il y a des cartes « À revoir » et si Barza n'a pas été ouverte ce jour-là ; aucun rappel de 22 h à 8 h. Texte (ton A) : « 12 cartes à revoir · Quand tu veux, ça prend 5 minutes. » Toucher le rappel ouvre Réviser ; ouvrir Barza efface le rappel affiché.
- Bouton « Voir un exemple de rappel ». Petite icône de barre d'état : silhouette de la cigogne.
- Service worker écrit à la main (`src/sw.ts`, stratégie injectManifest) : même précache versionné et même message « Nouvelle version disponible » qu'avant. `workbox-precaching` et `workbox-routing` passent en dépendances directes (déjà utilisées en interne par vite-plugin-pwa).
- 9 nouveaux tests (plage de nuit, un rappel par jour, ouverture du jour, comptage des cartes à revoir) ; réveil Chrome simulé de bout en bout (notification affichée, pas de second rappel le même jour).

Aussi dans cette version (vérification de l'ordre des réponses, PR 11) :

- Vérification de l'ordre des réponses (signalé par Léo : « en compréhension orale, la bonne réponse était souvent la première ») : pas de biais trouvé. Test de niveau, quiz, grammaire et conjugaisons mélangent déjà les choix avec un Fisher-Yates correct, et le contenu n'est pas en cause puisqu'il est mélangé à l'affichage. Sur 70 000 tirages du bloc écoute, la bonne réponse sort en position 1 à 4 à 24,8 / 25,2 / 24,9 / 25,1 %.
- Le test de niveau utilise désormais le même mélange que le reste de l'app (une seule implémentation).
- 10 nouveaux tests de répartition des positions (test de niveau par bloc, QCM du quiz dans les deux sens, grammaire, conjugaisons) : 239 au total avec les rappels.

## 0.9.1 — 2026-12-09

- Journal d'erreurs : les erreurs de conjugaison (tableau, sprint, roulette, choix du temps, boss) apparaissent enfin, regroupées par temps (« Conjugaison · Imparfait »…). « S'entraîner dessus » lance des tableaux sur les verbes ratés à ce temps.
- 1 nouveau test : 220 au total.

## 0.9.0 — 2026-12-09

Grammaire (phase 3), d'après les maquettes validées L0, G1 à G4 (Lot 6).

- Onglet Apprendre (L0) : sélecteur Grammaire / Conjugaisons (le côté Conjugaisons vient de la v0.8), leçon conseillée, thèmes avec leur avancement. Leçon conseillée : d'abord celle qui a le plus d'erreurs récentes (30 jours), puis une leçon commencée, puis la suivante au niveau du test.
- Thème (G1) : leçons avec leur état (nouvelle, en cours avec %, acquise). Boss du thème annoncé pour la phase 4.
- Leçon (G2) : règle courte avec tableaux, exemples avec audio et mots touchables (traduction + « Ajouter aux révisions » si le mot est dans un pack), piège à éviter, note MD, puis « S'exercer ».
- Exercices (G3) : phrase à trous (à choix ou à taper), choix, transformation à taper, mots dans l'ordre, repérage d'erreur. Correction avec explication et lien « Revoir la règle » ; un exercice raté revient une fois en fin de série. Une leçon est acquise à 80 % de réussite (dernière réponse de chaque exercice).
- Mémo (G4) : les tableaux des leçons, par thème, avec lien vers la leçon.
- Rappel espacé (VALIDÉ par Léo : une carte FSRS par leçon) : la carte naît quand la leçon est acquise ; à l'échéance, la leçon apparaît dans Réviser (« N leçons à revoir ») et en tête de la leçon conseillée, pour un rappel de 3 exercices tirés au hasard (3/3 = Good, 2/3 = Hard, sinon Again). Refaire toute la leçon note aussi la carte. Accès libre aux leçons et lot « mix conversation » VALIDÉS par Léo.
- Journal d'erreurs : les erreurs des exercices sont regroupées par leçon ; « S'entraîner dessus » relance ses exercices.
- Pack « Grammaire · cas, pronoms et nombres » (8 leçons, 64 exercices, B1 à B2) : génitif-datif, al/a/ai/ale, datif, pronoms COD et COI, reprise du complément, combinaisons de pronoms, nombres/prix/heures. Relu par un agent relecteur indépendant (2 erreurs et 14 améliorations corrigées, consignées dans le pack). 1 élément MD à faire vérifier par un natif (« la » + nom à la place du datif).
- Schéma du contenu : champs facultatifs `instruction` et `options` (exercices), `teaser` et `pitfall` (leçons). `check:content` contrôle aussi les exercices (un seul trou, bonne réponse présente une seule fois dans les options, mot fautif présent…).
- Base locale v2 et sauvegarde schéma 2 : table `skills` commune avec les Conjugaisons (migration 1→2 qui l'ajoute vide, fixture `backup-v2.json`), reprise à l'identique de la PR des Conjugaisons pour une fusion sans conflit.
- 90 nouveaux tests (questions de chaque exercice du pack, correction, session, état des leçons, leçon conseillée, journal, Markdown, rappel des leçons en base, migration de sauvegarde) : 219 au total avec les Conjugaisons.

## 0.8.0 — 2026-12-09

Conjugaisons (phase 3), d'après les maquettes validées du lot 7 (C0 à C5, B1). Numérotée 0.8 parce que la Grammaire (v0.7) est en cours en parallèle.

- Pack `core.b1.conjugaisons-1` : 60 verbes fréquents × 7 temps (présent, passé composé, imparfait, futur sous ses 3 formes, subjonctif, impératif et impératif négatif, conditionnel), avec participe, gérondif, alternances et variantes acceptées, plus 42 phrases pour le choix du temps. Relu par deux agents relecteurs indépendants ; corrections dans le changelog du pack (dont le futur « am să » : am/ai/are/avem/aveți/au să).
- Apprendre > Conjugaisons (C0) : verbe du jour, 4 modes, carte du boss, accès aux verbes et aux temps. Tous les verbes (C1) avec recherche et filtres par groupe, fiche verbe (C2) avec alternances surlignées, fiches des 7 temps (C3, relues par un agent : 7 remarques appliquées).
- Préparer (C5) puis 4 modes (C4) : tableau à compléter avec corrigé, sprint de 60 secondes avec record, roulette verbe/temps/personne, choix du temps en contexte. Clavier ă â î ș ț, réponse sans diacritiques = « presque juste ». Transformer, repérer l'erreur et l'oral arrivent plus tard (« bientôt »).
- Boss des irréguliers (B1) : 8 verbes, présent et passé composé, 20 questions, 3 cœurs ; débloqué à 80 % des tableaux réussis.
- Suivi propre (VALIDÉ par Léo) : une fiche FSRS par couple verbe + temps dans la nouvelle table `skills` (partagée avec la Grammaire). Les révisions de vocabulaire ne changent pas. Les erreurs vont au journal d'erreurs, regroupées par temps.
- Schéma Dexie v2 et sauvegarde v2, avec migration 1 → 2 testée et fixture. Une sauvegarde v1 s'importe toujours.
- 23 nouveaux tests : 131 au total.

## 0.6.0 — 2026-12-09

Progression (fin de la phase 2), d'après les maquettes validées M0 à M3.

- Profil (M0) : niveau estimé, mots vus, mots maîtrisés, rétention sur 30 jours, et entrées vers Statistiques, Objectifs CECR, Journal d'erreurs (Succès et Garde-robe : « bientôt »). Le rang, l'XP et la série arrivent en phase 4.
- Statistiques (M1) : sur 7 jours, 30 jours ou tout, les cartes révisées par jour (le même compte que l'objectif du jour ; par semaine pour « Tout »), les jours où l'objectif est atteint, la rétention (cartes retrouvées à l'échéance), le taux de réussite des quiz, les cartes par état.
- Objectifs CECR (M2) : 78 objectifs « Je peux… » (24 B1, 28 B2, 26 C1), par compétence. VALIDÉ par Léo : l'app coche les objectifs mesurables (80 % des mots d'un thème maîtrisés : famille, politesse, repas, marché, transports) ; les autres se cochent à la main en attendant leurs exercices. Une coche de l'app n'est jamais retirée, et l'app ne recoche jamais ce que Léo a décoché. Onglet de départ = niveau estimé. Objectifs relus par un agent relecteur indépendant (10 remarques, 9 appliquées) ; contrôle automatique dans `check:content`.
- Journal d'erreurs (M3) : erreurs des quiz sur 7 jours, 30 jours ou tout, regroupées par point : diacritiques, forme fléchie de la phrase à trous (article défini, pluriel, accord de l'adjectif, présent, participe), tags `gram:*` des packs (verbes pronominaux, alternances…), ordre des mots, puis vocabulaire par thème. Deux exemples « réponse → attendu » par point. « S'entraîner dessus » lance un quiz ciblé sur les mots du point, puis ramène au journal.
- Les réponses de quiz gardent désormais leur verdict exact et la réponse attendue. Pas de changement de schéma Dexie ni de sauvegarde (champs optionnels).
- 14 nouveaux tests (barres, rétention, taux, regroupement des erreurs, objectifs en base et dans la sauvegarde) : 108 au total.

## 0.5.0 — 2026-12-09

Premier lancement (phase 2), d'après les maquettes validées O1 à O6.

- O1 Bienvenue : la cigogne se présente ; rappel que la voix a l'accent roumain standard et que « MD » marque les usages moldaves.
- O2 Voix : test de la voix roumaine du téléphone, choix de la voix s'il y en a plusieurs, aide pas à pas pour installer la voix Google si elle manque.
- O3 Objectif du jour : 20, 40 (conseillé), 60 ou 90 cartes révisées ; aussi modifiable dans Profil > Réglages.
- O4 Test de positionnement : 4 blocs de 7 questions (vocabulaire, grammaire, verbes, écoute), de B1 à C1, avec « Je ne sais pas ». Pas de correction pendant le test. Le bloc écoute est passé automatiquement sans voix roumaine. Contenu relu par un agent relecteur (5 corrections).
- O5 Résultat : niveau estimé (B1 palier 1 à 3, B2 palier 1 à 3, C1), points forts et points à travailler. Gardé dans le profil ; « Refaire le test » dans Profil.
- O6 Sauvegarde : stockage durable demandé, export de la sauvegarde, installation de l'app.
- Toutes les étapes après O1 se passent avec « Passer ». Le parcours ne touche jamais à la progression : seuls l'objectif du jour, le niveau estimé, la voix et la fin du parcours sont enregistrés (test automatisé qui le vérifie sur une base avec cartes et historique).
- 15 nouveaux tests (barème du niveau, contenu du test, premier lancement) : 94 au total avec Mes cartes.

## 0.4.0 — 2026-12-09

Mes cartes (phase 2), d'après les maquettes validées R3 et R4. L'entrée « Mes cartes » de l'onglet Réviser est active.

- Liste (R3) : une ligne par mot ou expression (ses sens RO → FR et FR → RO regroupés), badge MD, état : À revoir, Point faible, En cours, Nouvelle, Maîtrisée (intervalle ≥ 21 jours), Suspendue.
- Recherche en roumain ou en français, formes fléchies comprises, sans tenir compte des diacritiques ni des majuscules (« patlagele » trouve « pătlăgele »).
- Filtres Niveau, Thème, Pack, État (sélecteurs natifs Android). Recherche, filtres et position dans la liste sont gardés au retour d'une fiche.
- Fiche carte (R4) : écoute, traduction, nature et genre, niveau, thèmes, pack, note « Usage moldave » (avec « à faire confirmer par un locuteur natif » si besoin), exemples, historique daté (sens, 1re fois, réinitialisation), prochaine échéance.
- Suspendre / Réactiver : le mot sort des révisions, progression et historique gardés.
- Réinitialiser (avec confirmation) : RO → FR redevient nouvelle, FR → RO est retirée et se redébloquera ; l'historique reste visible avec la mention « Réinitialisée ».
- 10 nouveaux tests (états, liste, recherche, filtres, réinitialisation et suspension en base, historique) : 79 au total.

## 0.3.0 — 2026-12-09

Quiz (phase 2, troisième étape), d'après les maquettes validées R5, S1, S2, S3, S6.

- Préparer un quiz (R5) : mélange automatique, ou choix des types et des thèmes (tirés des tags `theme:*` des packs, plus « Mes points faibles ») ; longueur 10, 20 ou 30. Les derniers réglages sont gardés.
- Cinq types : QCM roumain → français, QCM français → roumain, traduction à taper (rangée ă â î ș ț), phrase à trous (forme fléchie tirée de l'exemple, forme de base en indice), mots dans l'ordre. Le type change à chaque question.
- Correction (S2) : « Juste », « Presque juste » (diacritiques manquants : accepté, sans bonus de combo) ou « Pas tout à fait ». Les cédilles ş ţ sont acceptées comme ș ț. Une question ratée ou presque juste revient plus loin, une fois. Aucune pénalité.
- « Ajouter aux révisions » : un mot déjà vu devient à revoir aujourd'hui, un mot nouveau passe en tête des nouvelles.
- Effet sur le planning : une réussite au quiz ne change pas les intervalles ; une erreur sur un mot déjà appris le rend « à revoir » tout de suite, sans toucher sa mémoire FSRS (c'est la révision qui le notera).
- Choix des mots : d'abord ceux déjà vus en révision, puis le reste du pack.
- Chaque réponse est enregistrée (tentatives et journal d'erreurs, pour les statistiques à venir).
- Fin de quiz (S3) : réussites du premier coup, meilleur combo, erreurs à revoir, « Refaire un quiz ».
- 31 nouveaux tests (correction, diacritiques, génération des 5 types sur tout le pack 1, déroulé, base locale) : 68 au total.

## 0.2.0 — 2026-12-09

Écran Réviser (phase 2, deuxième étape), d'après les maquettes validées R0, R1, R2, S3, S6, S8.

- Réviser (R0) : compteurs « À revoir », « Nouvelles », « Points faibles », prévision sur 7 jours, accès aux points faibles ; « Mes cartes » et « Quiz » marqués « bientôt ».
- Session (R1) : recto puis verso (traduction, exemples, formes, note MD), lecture par la synthèse vocale roumaine, 4 boutons avec l'intervalle prévu, raccourcis clavier (Espace, 1 à 4). Chaque note est enregistrée tout de suite ; une carte ratée revient dans la même session.
- Quitter (S6) sans rien perdre ; fin de session (S3) avec réussites du premier coup, objectif du jour et erreurs à revoir.
- Points faibles (R2) : cartes oubliées 6 fois, à suspendre ou réactiver (historique gardé). Les reformulations viendront avec les packs.
- 10 nouvelles cartes par jour (choix de Léo) ; objectif du jour compté en cartes révisées en attendant l'XP (choix de Léo).
- Carte FR→RO débloquée à 7 jours de stabilité et au moins 2 rappels réussis.
- Packs embarqués : tout fichier de content/packs/ est installé au démarrage, les cartes manquantes sont créées sans toucher à la progression. Jeu d'exemple chargé seulement en mode dev.
- 37 tests automatisés (file du jour, session, installation des packs, enregistrement des notes).
- Contenu : premier pack « Famille et quotidien » (core.b1.famille-quotidien 1.0.0), 189 éléments (famille élargie, politesse, repas, marché, transports), relu par un agent relecteur ; 14 éléments MD à faire vérifier par un natif.
- IDs du pack ajoutés à content/published-ids.json (aucun ne pourra disparaître sans passer en deprecated).

## 0.1.0 — 2026-12-09

Socle de l'app (phase 2, première étape).

- Projet Vite + Svelte 5 + TypeScript, thème « Broderie », polices auto-hébergées.
- Navigation à 5 onglets ; Accueil avec la cigogne, l'objectif du jour et les cartes à revoir ; autres onglets marqués « bientôt ».
- Profil : export et import de la sauvegarde (avec aperçu, et export automatique avant remplacement), réglages sons, vibrations, réduction des animations.
- PWA hors-ligne, message « Nouvelle version disponible », icônes tirées de la cigogne.
- Moteur de révisions FSRS (ts-fsrs) : carte FR→RO débloquée à 7 jours de stabilité, « Point faible » après 6 oublis.
- Base locale Dexie (schéma 1), sauvegarde avec version de schéma, somme de contrôle et migrations.
- Schéma JSON des packs et script de validation (cédilles, IDs, renvois, jeux de rôle).
- 18 tests automatisés ; déploiement GitHub Pages par GitHub Actions.
