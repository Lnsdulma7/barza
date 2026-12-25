# Relecture indépendante des traductions anglaises du contenu (2026-12-25)

Périmètre : champs `en` ajoutés au contenu roumain (PR 261 à 280) : packs core.b1 (famille, grammaire, conjugaisons, histoires), fêtes et skins, scènes, histoires, marchés, quête, voyage, objectifs CECR, glossaire, fiches des temps, conversations, test de niveau, démo. 4 192 paires FR/EN relues par 8 agents relecteurs sans contexte de production (Sonnet, non natifs), selon la checklist commune de [README.md](README.md) et un brief anglais américain.

Résultat : 74 erreurs certaines (E), 495 améliorations (A), 27 doutes (D). E et A appliqués (568 textes modifiés) ; les doutes sont listés ci-dessous, non tranchés.

Corrections typiques : orthographe américaine (mom, neighbor, center, eggplant…), dates au format américain, « Father Christmas » → « Santa Claus », faux sens (« turns up » pour allumer, « sautéed » pour braisé, « best man » pour parrain de mariage, « border post » pour douane), négations ajoutées, calques du français, mot roumain cité altéré (plăcinta, Nea Nicu).

Limite : même modèle qui écrit et relit ; aucun natif. Les doutes « nom du temps » (« perfect » pour passé composé) et « comparaison avec le français conservée ou supprimée » sont des décisions de ligne éditoriale pour Léo.

## Doutes à trancher

- `conjugaisons/fiches-temps.json` `/fiches/perfectCompus/etapes/1/body` : Le FR compare au français ; l’EN remplace par « Some languages use be… (French, German) » : ajout (l’allemand), exact mais adaptation, pas une traduction. À valider par le relecteur du projet.
- `conjugaisons/fiches-temps.json` `/fiches/imperfect/etapes/1/check/q` : Le FR oppose « il faisait froid » à « c’était froid » (mot à mot) ; l’EN donne « It was cold » des deux côtés, la glose n’a plus de sens. À reformuler selon l’intention.
- `conjugaisons/fiches-temps.json` `/fiches/imperfect/etapes/2/title` : Terminologie : passé composé rendu par « perfect » dans tout le fichier ; en anglais, « (present) perfect » désigne un autre temps (have done). Envisager « compound past » ou « passé composé ».
- `conjugaisons/fiches-temps.json` `/fiches/conjunctivPerfect/exemples/0` : Le FR dit « déjà parti » (already), l’EN « yet » : sens légèrement différent (l’exemple roumain utilise încă). Garder « already » donne une phrase peu naturelle ; à trancher.
- `fetes/fete.craciun-vechi.json` `/items/5` : « to eat lean » / « lean » / « rich » (/items/5-7, 263) sont des calques de maigre/gras : en anglais on dirait plutôt « fasting » / « non-fasting » ; je ne tranche pas sans connaître la terminologie voulue.
- `fetes/fete.craciun-vechi.json` `/items/6` : « lean (without meat or dairy) » : voir /items/5, terminologie à unifier (fasting food).
- `fetes/fete.craciun-vechi.json` `/items/7` : « rich (with meat, milk, eggs) » : voir /items/5, « non-fasting » plus naturel ; à unifier avec l'exemple et la note.
- `fetes/fete.paste.json` `/items/9` : « veilleuse (lampe à huile) » : « night lamp » évoque une veilleuse de chambre ; dans le contexte orthodoxe (lampe votive / lampe de veille), « votive lamp » ou « vigil lamp » serait plus juste ; vaut aussi pour les lignes 210 et 212 (« night lamp »). À faire trancher.
- `histoires/histoires-b1-1.json` `/stories/0/blocks/2` : « il y a encore du monde » (= il y a encore des gens ? de la place ?) : l’EN dit « there is still room », ce qui est une interprétation ; le sens exact du FR est ambigu.
- `histoires/histoires-b1-1.json` `/stories/3/blocks/0` : Le FR dit « la demande en mariage » ; l'EN écrit « the pețit » (terme roumain ajouté, absent du FR de ce bloc). Peut être voulu pédagogiquement, mais c'est un ajout
- `marches/marches-1.json` `/grammaire/2/exercises/4/why` : « whatever the word's gender in another language » s'écarte du FR (« même si « le pain » est masculin en français ») ; peut être voulu pour un public anglophone, mais perd l'exemple concret. À trancher par l'auteur
- `marches/marches-1.json` `/grammaire/19/deep` : La comparaison avec l'ordre français (« même ordre qu'en français », « le français inverse ») a disparu de l'EN ; or l'ordre anglais (it to you) est l'inverse du roumain. Adaptation probablement voulue, mais « Watch out for the third person » perd son sens sans dire ce qui est surprenant. À trancher par le porteur du projet.
- `marches/marches-1.json` `/grammaire/21/autrement/1` : « chambre » = bedroom ; l'EN dit « room ». Peut être correct si le roumain est « cameră » ; vérifier la phrase roumaine.
- `marches/marches-1.json` `/conjugaison/8/title` : « the perfect » pour passé composé peut être confondu avec le present perfect anglais (have + participle), qui n'a pas la même valeur. Terme cohérent dans le fichier ; à trancher (compound past ?).
- `marches/marches-1.json` `/conjugaison/8/deep` : « never “I am gone” » : en anglais « I am gone » signifie autre chose ; le FR visait l'auxiliaire être du français (« je suis allé »). Aussi « looks like the English one » : le passé composé roumain correspond souvent au simple past anglais. Adaptation à valider.
- `packs/core.b1.conjugaisons-1.json` `/items/66/explain` : « perfect » pour « passé composé » : ambigu en anglais (present perfect ≠ passé composé) ; envisager « compound past » ou « perfect compus » ; vaut pour tout le fichier
- `packs/core.b1.famille-quotidien.json` `/items/9` : « co-father » est un calque de « compère » sans équivalent anglais établi ; à valider (ex. « co-godfather » / garder « cumătru » avec explication)
- `packs/core.b1.famille-quotidien.json` `/items/10` : Omission : la précision française sur « commère » (= « bavarde » en français moderne) n’est pas rendue (peut-être volontaire, propre au français) ; « co-mother » est un calque à valider
- `packs/core.b1.famille-quotidien.json` `/items/124/examples/0` : Le FR dit « une livre » (500 g), l’EN « half a kilo » : équivalent numérique mais ce n’est pas la traduction ; en américain « pound » = 454 g. À trancher selon l’intention
- `packs/core.b1.famille-quotidien.json` `/items/136` : « bani: » ajouté (absent du FR) et « bani » est le pluriel (= money) alors que « cent » est le singulier « ban » ; vérifier le mot roumain de l’entrée
- `packs/core.b1.grammaire-1.json` `/items/18/idea` : Comparaison avec le français conservée ici (« In French you use “à” ») alors que d’autres lignes sont adaptées à l’anglais (ex. « compared with English ») : choix éditorial à trancher
- `packs/core.b1.grammaire-1.json` `/items/27/idea` : Comparaison avec le français conservée (« French says je le vois ») : même question d’incohérence avec les lignes adaptées à l’anglais
- `packs/core.b1.grammaire-1.json` `/items/36/idea` : Comparaison avec le français conservée (« In French: je lui parle ») : même question
- `packs/core.b1.grammaire-1.json` `/items/54/idea` : « You already do this in French » : pour un anglophone, la comparaison est peu pertinente ; à décider
- `packs/core.b1.grammaire-1.json` `/items/82/idea` : « In French, a noun is masculine or feminine » : comparaison au français conservée, à décider
- `packs/core.b1.grammaire-1.json` `/items/93/idea` : « In French we have qui, que, dont… » : comparaison au français conservée, à décider
- `scenes/scenes-1.json` `/scenes/0/where` : « Chez Bunica » devient « At grandma's » alors que Nea Nicu, Doamna Lilia, Bunica (dans voyage.json) restent en roumain, et « Nănașul Vasile » est traduit en « godfather Vasile » : politique de traduction des noms/titres à harmoniser (Bunica est-elle un nom propre ou « grand-mère » ?)
