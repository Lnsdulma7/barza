---
name: Barza
description: Apprendre le roumain de Moldavie, sur un tissu brodé de nuit.
colors:
  bg: "#17120f"
  surface: "#221b17"
  surface-2: "#2d2420"
  line: "#3b302a"
  text: "#f6eee4"
  text-2: "#bbaa98"
  accent: "#ef6a5c"
  accent-btn: "#c4402f"
  ocre: "#e9b872"
  juste: "#8fc489"
  excellent: "#b48ce6"
  en-cours: "#86b4dc"
  nouvelle: "#9fd3c7"
  juste-bg: "#1f3a1d"
  faux-bg: "#44201c"
  presque-bg: "#43330f"
  excellent-bg: "#34244f"
typography:
  title:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
  question:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.2
rounded:
  s: "10px"
  lg: "18px"
  xl: "28px"
  pill: "999px"
spacing:
  card: "16px"
  tabbar: "64px"
components:
  button-primary:
    backgroundColor: "{colors.accent-btn}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    height: "56px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    height: "56px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "16px"
---

# Design System: Barza

## Overview
**Creative North Star: "La Broderie de nuit"**

Barza est un tissu brodé qu'on lit à la lampe : fond brun très sombre, surfaces chaudes, et une frise brodée en damier rouge et ocre qui rappelle les motifs traditionnels moldaves. L'écran reste calme et lisible ; la couleur forte est réservée aux actions et aux verdicts. La cigogne pixel, avec son foulard brodé, est le seul personnage récurrent.

L'interface est pensée pour un téléphone tenu d'une main : gros boutons en relief net, grandes cartes, bandeau de retour qui flotte en bas de l'écran.

**Key Characteristics:**
- Fond sombre chaud, jamais noir pur ni bleuté.
- Boutons et cartes en relief doux, sans contour de couleur.
- La couleur du verdict (juste, presque, raté, excellent) vit dans le fond, le titre et le bouton du bandeau.
- Une seule famille de police, Plus Jakarta Sans, avec le gras pour la hiérarchie.
- Les animations peuvent être coupées (réglage de l'app ou préférence système).

## Colors
Palette « Broderie » : bruns chauds, rouge corail et ocre. Le thème de base est sombre ; la boutique propose d'autres thèmes de même structure.

### Primary
- **Rouge broderie** (#ef6a5c) : accent, liens forts, motifs de la frise.
- **Rouge bouton** (#c4402f) : fond des boutons principaux, texte blanc.

### Secondary
- **Ocre** (#e9b872) : liens, anneau de focus, deuxième couleur de la frise.

### Neutral
- **Nuit brune** (#17120f) : fond de l'app.
- **Étoffe** (#221b17) et **Étoffe claire** (#2d2420) : cartes et boutons secondaires.
- **Couture** (#3b302a) : séparateurs.
- **Lin** (#f6eee4) : texte principal ; **Lin éteint** (#bbaa98) : texte secondaire.

### Verdicts
- **Juste** : fond #1f3a1d, texte #a6e59b, bouton #6cc05c.
- **Raté** : fond #44201c, texte #ff9c90, bouton #ef5b4d.
- **Presque** : fond #43330f, texte #ffd488, bouton #f2b13a.
- **Excellent** : fond #34244f, texte #d2b8ff, bouton #a87bea.

### Named Rules
**The Verdict Rule.** La couleur d'un résultat remplit le bandeau ; on ne la dessine jamais en contour autour d'une carte.

### Préparation d'examen (violet)
`--exam` (#6a3fb8), `--exam-ombre`, `--exam-on` (blanc), identiques dans tous les thèmes. Réservé à « Préparer mon examen » : pastille flottante, tuile de l'accueil, carte de session personnalisée, boutons de l'assistant. Toujours en aplat avec du blanc dessus, jamais en couleur de texte sur fond sombre.

### Abonnement Plus (violet clair)
Barre du haut de l’accueil quand Plus est actif : aplat #7c4dcc à 18 % sur le fond, texte violet, trois petites ceintures (`ui/accueil/Ceinture.svelte`) qui serrent la barre entre les blocs, jamais sur un texte. Seule décoration animée en continu hors de la scène ; en pause pendant le défilement.

## Typography
**Font:** Plus Jakarta Sans (repli system-ui), pour les titres comme pour le texte.

### Hierarchy
- **Titre** (600, 1.75rem, 1.2) : écrans (h1) ; h2 1.3rem.
- **Texte** (400, 17px, 1.5) : contenu courant.
- **Question d'exercice** (700, 30px, centrée ; 22px si longue) : seule et très grande sous la bulle de consigne.
- **Titre de verdict** (800, 24px) : dans le bandeau de retour.
- **Titre de section** (700, 17px, couleur du texte) : « Aujourd'hui », « Thèmes », « Mon carnet »… en casse normale.
- **Petite étiquette** (700, 13px, lin éteint) : en casse normale, seulement si elle apporte une information.

**Exception lecture longue.** Le texte des histoires (lecteur) est en **Literata** 400 : une police à empattements, plus reposante pour lire longtemps. C'est la seule exception à la police unique.

### Named Rules
**The No Caps Rule.** Pas d'étiquettes en capitales espacées. Seule exception : le nom de l'étape en cours d'un exercice (barre d'étapes de la session du jour).

## Layout
Mobile d'abord, une colonne, usage à une main. Barre d'onglets en bas de 64 px (5 onglets, Profil en dernier). Cartes avec 16 px de marge intérieure. Le bandeau de retour tient compte de la zone sûre du bas d'écran.

## Elevation & Depth
Plat et net (Plat moderne, 2026-12-18) : boutons sans ombre, cartes avec un filet fin de 1 px et sans ombre. Seul le bandeau de retour garde une ombre, pour flotter au-dessus du contenu.

### Named Rules
**The Thin Line Rule** (Plat moderne, 2026-12-18). Cartes, choix et lettres portent un filet fin (1 px) au lieu d'une ombre. Jamais de contour coloré : la couleur d'un verdict reste dans le fond. Restent permis : les filets de séparation de 1 px dans une liste, l'anneau de focus, les champs de saisie, les petites cases à cocher et les cadres achetés à la boutique.

**Sélection.** Un choix sélectionné se montre par un fond plus clair teinté d'ocre (`--sel-bg`) et, si utile, une coche ; jamais par un contour, sauf dans le choix d'un abonnement et du rappel d'essai (Plus), où Léo a validé le 2026-12-25 un cadre vert de 2 px sur fond vert pâle avec une case carrée verte. Un encadré à mettre en avant prend un fond légèrement teinté, jamais une barre de couleur à gauche.

## Shapes
Trois arrondis : **10 px** pour les petits éléments (icônes, champs, puces carrées), **18 px** pour les cartes et tuiles, **20 px** pour les choix de réponse, **pilule** pour les boutons, lettres, mots à remettre, pastilles et interrupteurs ; 28 px pour le bandeau de retour et les grands boutons de la Session du jour. La **frise brodée** (8 px de haut, damier rouge et ocre) sert de séparateur signature ; la boutique en propose des variantes (vigne, étoile, épis). Chaque thème garde deux couleurs de frise distinctes (`--frise-a`, `--frise-b`) : en Vară, l'ocre étant égal à l'accent, la frise prend un brun.

## Components
### Buttons
**Plat moderne** (choisi par Léo le 2026-12-18, remplace le Relief net). Principal : pilule pleine rouge bouton (999 px d'arrondi), texte blanc gras, 56 px de haut minimum, aucune ombre, aucun reflet, aucun dégradé. Secondaire : fond transparent, contour de 1,5 px couleur du texte. Désactivé : un seul aspect (fond étoffe claire, texte éteint). Un message ne s'affiche jamais dans un bouton désactivé.

**The One Button Rule.** Un seul composant `.btn` : les écrans ne lui ajoutent ni ombre ni état désactivé à eux.

**Réaction au toucher** (`ui/fx/press.ts`, règles dans `engine/press-fx.ts`) :
- **Braise** : classe `braise` sur un bouton qui fait entrer dans une activité ou ouvre une récompense, au plus un par écran. Lueur rougeoyante sous le doigt, puis éclat, halo et braises au relâché. Son « Verre chantant » (`data-fx="recompense"` ajoute une quinte) et vibration de 18 ms. « Continuer » du bandeau n'en porte jamais (trop fréquent).
- **Pli de papier** : tous les autres `.btn`. Le bouton s'incline vers le doigt puis se déplie, arête de lumière et facettes qui s'envolent. Sans son.
- **Lueur** : lettres, choix et mots à remettre. Petite lueur sous le doigt, sans son.
- `data-fx="aucun"` coupe l'effet. Animations réduites : léger assombrissement seulement, le son reste.

**Son et vibration.** Aucun son ni vibration au toucher, sauf sur les boutons Braise. Le reste est réservé aux verdicts et aux moments forts.

### Cards
Fond étoffe (#221b17), 18 px d'arrondi, 16 px de marge, filet fin de 1 px (`--card-line`), sans ombre.

### Lists
Les écrans de navigation (Profil « Mon carnet », Réviser) utilisent une liste simple : une carte, des lignes de 64 px séparées par un filet, une icône pixel dans un carré étoffe claire, un titre gras, une ligne d'aide, un chevron. Pas de grille de tuiles identiques.

### Switches
Les réglages oui/non sont des interrupteurs dessinés (`ui/kit/Switch.svelte`, 52 × 32 px, rouge bouton quand actif), jamais la case native du navigateur.

### Icons
Pixel art (`PixIco`, sprites) pour tout ce qui est un objet ou une idée : cœurs, cartes, points faibles, boss, badges. Le trait fin seulement pour les commandes neutres : fermer, retour, chevron, haut-parleur, info, réglages.

### Badges
Une pastille signale une exception (point faible, niveau autre que B1). Le niveau B1 n'est pas répété sur chaque élément ; les contenus « bientôt » sont regroupés en une ligne de texte.

### Empty states
Sans données, une phrase qui dit quoi faire (« Fais ton premier quiz pour voir ton taux ») plutôt qu'un 0 %, un tiret ou un graphique vide.

### Exercise screens (« grand format »)
Every exercise, game, test and boss fight carries the `gf` class; sizes live in `src/ui/exercice/` (socle, jour, regles, boss, jeux) and follow the screen height (`dvh` clamps), so nothing is left empty and small phones still fit.
- **Header on one line:** close button on the left, 18px bar, one heart plus its number. Boss fights show the full row of hearts and no bar. No step name, no n/total counter.
- **Prompt:** instruction in Barza's bubble, then the question alone, 27–38px (36–58px for a single word), centred in the free space.
- **Answers:** filled `surface` tiles, 1px card line, 20px radius, 54–88px high, 17–21px bold text aligned left. Selected answer = ocre tint, no coloured outline; red only means a mistake.
- **Sentence building:** words go on a `surface-2` tray and leave an empty slot behind.

### Feedback banner
Grande carte flottante de 28 px d'arrondi, qui monte en 0,28 s. Fond, titre et bouton prennent la couleur du verdict ; le bouton y reprend cette couleur.

**L'éclat du juste** (choix de Léo, 2026-12-22). Sur un « juste » simple, le bandeau arrive d'un coup (0,32 s, léger dépassement) et laisse échapper une gerbe d'éclats de papier par son bord haut, dans le vert de la bonne réponse. Jamais sur presque juste, faux ni abandon, et jamais sur « excellent », qui a déjà ses confettis. Action `use:eclatVerdict` (`ui/fx/verdict.ts`), muette si les animations sont réduites.

### Focus
Anneau ocre de 3 px, décalé de 2 px, sur tout élément focalisé au clavier.

## Do's and Don'ts
### Do:
- **Do** garder le fond brun chaud (#17120f) et les surfaces #221b17 / #2d2420.
- **Do** réserver rouge et ocre aux actions, à la frise et aux accents.
- **Do** donner aux boutons au moins 56 px de haut, utilisables d'une main.
- **Do** réserver l'ocre aux mots à toucher, aux lei et aux récompenses ; les liens sont en couleur du texte, soulignés.
- **Do** respecter la coupure des animations (réglage et `prefers-reduced-motion`).

### Don't:
- **Don't** entourer une carte d'un contour coloré.
- **Don't** utiliser du noir pur, du bleu froid ou du blanc pur en fond.
- **Don't** mélanger une seconde police : tout est en Plus Jakarta Sans (sauf Literata pour le texte des histoires).
- **Don't** écrire d'étiquette en capitales espacées, ni poser une pastille sur chaque élément.
- **Don't** récompenser ou colorer le temps passé : la couleur sert le verdict, pas la durée.
