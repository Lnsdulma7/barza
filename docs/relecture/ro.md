# Relecture indépendante du contenu roumain : journal (2026-12-27)

Périmètre : 4 packs `core.b1.*`, fiches des temps, glossaire, histoires, scènes, conversations, test de niveau, marches, fêtes roumaines, quête et voyage. 9 relecteurs sans contexte de production (Sonnet, non natifs, sans accès à dexonline), checklist ci-dessous. Aucune cédille (ş ţ) trouvée par contrôle automatique.

Bilan : 43 erreurs certaines (E) et 50 améliorations (A) appliquées (93 modifications, IDs inchangés), 36 doutes (D) non tranchés, listés plus bas. Limite : le même modèle écrit et relit ; une validation humaine native reste recommandée pour les doutes, surtout les éléments MD.

## Checklist roumain
- Accords genre/nombre/cas, articles (enclitique, al/a/ai/ale), double négation, clitiques et reprise du complément, subjonctif, futurs, numéraux (doi/două, « de » dès 20), prépositions + cas.
- Diacritiques à virgule (ș ț), ă â î.
- Naturel, registre tu/dumneavoastră, calques du français.
- Niveau CECR, cohérence des traductions, exemple contenant le mot, aucune fuite de la réponse.
- Exercices : la bonne réponse est correcte ET chaque distracteur est faux.
- Éléments MD : note vérifiée, sinon « doute ».

## Erreurs corrigées (E), en bref
- Pack famille : « cinci ans » → « cinci ani » ; glose EN de « ban ».
- Pack conjugaisons : 3 exercices du futur dont des distracteurs étaient corrects (ancrage temporel ajouté).
- Pack grammaire : 15 textes anglais avec des « \n » littéraux ; variante de l'exercice reprise-07 non reconstructible.
- Marches : explications copiées-collées sur 3 exercices du génitif (g.gd.4) ; affirmation fausse sur les terminaisons de l'imparfait (c.im.2).
- Fêtes : « sarma » → « sarmă », « parăzi » → « parade », « seci » → « sece », exemple de « patrie » sans le mot.

## Doutes à faire vérifier (non tranchés)

### Pack famille et quotidien

- `packs/core.b1.famille-quotidien.json` /items/18 (voc.famille.unchi) : « șofer de rutieră » est un moldovisme (rutieră, cf. voc.transport.rutiera, marqué MD) alors que la fiche unchi n'a aucune marque MD et est en tête de pack, avant l'introduction du mot ; envisager « șofer de microbuz » ou une note. Je ne tranche pas.
- `packs/core.b1.famille-quotidien.json` /items/78 (voc.repas.cuptor) : « pentru jumătate de oră » (sans « o ») me semble plus courant, mais « o jumătate de oră » est aussi attesté ; non natif, je ne tranche pas.

### Conjugaisons (pack + fiches)

- `packs/core.b1.conjugaisons-1.json` ex.conj.present-03 : « Bunica locuia la Soroca de mulți ani » est une phrase correcte (récit au passé, « depuis des années »). Le distracteur n'est pas faux en soi ; ajouter un ancrage (ex. « și acum », « încă ») ou le remplacer.
- `packs/core.b1.conjugaisons-1.json` ex.conj.passe-compose-01 : « Ieri mergeam la Orhei cu toată familia » est acceptable (action en cours/habituelle dans un récit). Distracteur discutable avec « ieri » seul ; remplacer par ex. « vom merge » ou ancrer.
- `packs/core.b1.conjugaisons-1.json` ex.conj.passe-compose-02 : « Aseară nașul venea cu cadouri » est grammatical (imparfait descriptif, p. ex. « venea… când… »). Distracteur ambigu sans suite ; envisager un autre distracteur (« venise » ou « va veni »).
- `packs/core.b1.conjugaisons-1.json` ex.conj.imperatif-02 : « Mi-ai da pâinea, te rog! » est une demande polie possible (conditionnel) ; le « ! » aide mais ne l'exclut pas totalement. Remplacer par une forme sans ambiguïté (ex. « mi-ai dat » est déjà présent ; « îmi vei da » ?).
- `packs/core.b1.conjugaisons-1.json` ex.conj.conditionnel-03 : Sans ancrage temporel, « Ai putut să mă ajuți puțin? » (passé) et « Vei putea să mă ajuți puțin? » (futur) sont des questions grammaticalement correctes ; seule la traduction « Pourrais-tu » les écarte. Distracteurs discutables.
- `packs/core.b1.conjugaisons-1.json` ex.conj.conditionnel-05 : En roumain parlé l'imparfait peut remplacer le conditionnel (« În locul tău, eu nu spuneam nimic »). Distracteur potentiellement correct ; à remplacer par ex. « nu voi spune » (déjà présent) / « nu spusesem ».
- `packs/core.b1.conjugaisons-1.json` ex.conj.conditionnel-06 : Même remarque : « Ce făceai dacă ai câștiga la loto? » existe en roumain familier (imparfait à valeur de conditionnel).
- `packs/core.b1.conjugaisons-1.json` verb.conj.vrea : Seul « voiam » est l'imparfait standard de a vrea (DOOM) ; « vroiam » est attesté en registre populaire ; « vream » (identique à la 3e sg. « vrea ») me semble douteux : à vérifier sur dexonline (non consulté, pas d'accès réseau tenté).
- `conjugaisons/fiches-temps.json` fiches.viitor.etapes/1/body/fr : « am să » est courant aussi en Munténie/Bucarest ; « Moldavie » est ambigu (région roumaine vs République de Moldova). Affirmation régionale non vérifiée.
- `conjugaisons/fiches-temps.json` fiches.viitor.etapes/1/body/en : Même doute : usage régional de « am să » non vérifié.

### Grammaire (pack + glossaire)

- `packs/core.b1.grammaire-1.json` ex.nombres.numeraux-08 : Doute : « ora unu » est très courant et accepté, mais « ora una » (accord avec le féminin « ora ») existe aussi et est parfois recommandé ; l affirmation « et non una » est trop catégorique. Même remarque pour la leçon gram.nombres.numeraux (étape 3 : « avec une exception pour 1 heure »). Je ne tranche pas sans dexonline/DOOM.
- `packs/core.b1.grammaire-1.json` gram.cas.datif-personnes/region/note/fr : Note MD : la construction « la » + nom à la place du datif est connue comme populaire/régionale, mais je ne peux pas confirmer sa spécificité moldave ni ces deux exemples exacts (statut natif-requis conservé). Le conseil (comprendre mais éviter en standard) paraît juste ; exercice datif-05 cohérent avec la note.

### Histoires

- `histoires/histoires-b1-1.json` /stories/1/blocks/9 : Vouvoiement adressé à un seul homme (Léo) : l'attribut s'accorde en général au singulier (« sănătos »). Le pluriel n'est pas faux (vous de politesse) mais peut surprendre ; à confirmer par un natif.

### Scènes

- `scenes/scenes-4.json` /scenes/8/lines/4 : Nanas vient d'apprendre qu'il doit descendre au prochain arrêt ; ici il demande à « Domnule » (Nicu, le chauffeur ?) s'il descend, ce qui est peu logique. Probablement destiné à un autre passager ; clarifier l'interlocuteur ou la situation. Formule en soi correcte.

### Conversations et test de niveau

- `placement/test-positionnement.json` placement.vocab.rosii : « roșii » (tomates) est du vocabulaire A1-A2 ; niveau B1 probablement surévalué (sans doute plancher B1 voulu du test ; à confirmer).
- `placement/test-positionnement.json` placement.gram.doua-surori : Accord doi/două avec un nom féminin enseigné dès A1-A2 ; B1 est un plancher du test ou une surévaluation ; à confirmer.
- `placement/test-positionnement.json` placement.ecoute.intarziem-la-nunta : « Dacă + présent, o să + verbe » est une structure B1 ; vocabulaire courant (a se grăbi, a întârzia). B2 semble surévalué.
- `placement/test-positionnement.json` placement.gram.in-ciuda : « Datorită oboselii, a terminat… » est grammaticalement correct, seulement sémantiquement bizarre (datorită = grâce à, cause positive). Un apprenant peut le juger plausible ; envisager un distracteur plus nettement faux (ex. « Pentru că »).
- `placement/test-positionnement.json` placement.vocab.ma-descurc : « a se descurca » est très courant dès B1 ; niveau B2 discutable.

### Marches de grammaire

- `marches/marches-1.json` /grammaire/14/exercises/2 : Distracteur « la Ion » : la note dit « surtout en Moldavie » ; je ne suis pas sûr que « la + nom » pour le datif soit spécifiquement moldave (usage populaire/régional plus large) ni qu’il soit à marquer MD. À vérifier par un natif.
- `marches/marches-1.json` /grammaire/29/exercises/4 : « Vă e frig? » est une phrase correcte en soi ; seule la traduction (faim) départage. Idem exercice 3 (« Ne e foame »). Distracteurs valides hors contexte : acceptable mais fragile.

### Marches de conjugaison

- `marches/marches-1.json` /conjugaison/24 (c.pr.10) : L’exemple n’illustre pas l’alternance du titre (crezi, pierzi, cunoști) : știu/știi suit son propre schéma (cité dans tip). Peut-être voulu, mais un exemple avec crezi/pierzi/cunoști serait plus parlant.
- `marches/marches-1.json` /conjugaison/27 (c.cj.3) : La leçon porte sur les 3es personnes ; l’exemple est à la 1re pl. (să spunem, forme = présent) et ne montre pas le changement. Peut-être voulu (contraste), à confirmer.

### Fêtes, quête, voyage

- `fetes/fete.craciun-vechi.json` /items/18/examples/0 : « bunel » est un régionalisme (Moldavie/Bucovine) pour « bunic », non signalé MD ; je ne tranche pas entre le garder (avec note MD) et le remplacer par « Bunicul » (standard). Même remarque pour blajini, limba-noastra, ziua-vinului.
- `fetes/fete.anniversaire.json` /items/8/examples/0 : « nepoți » = petits-enfants ou neveux ; la traduction choisit « neveux » sans contexte, ambigu (mais « de la nepoți » dans un contexte de grand-parent serait plutôt petits-enfants).
- `fetes/fete.blajini.json` /items/2/examples/0 : « bunelul » : régionalisme (cf. craciun-vechi) non signalé ; standard « Bunicul ».
- `fetes/fete.craciun.json` /items/14/region/note : Je ne suis pas sûr de cet usage : « găluște » désigne d’ordinaire des boulettes/dumplings, et les sarmale s’appellent « sarmale » partout en Moldavie ; à vérifier auprès d’un locuteur.
- `fetes/fete.craciun.json` /items/0/region/note : Date d’entrée en vigueur du férié du 25 décembre (2013 vote / 2014 application ?) à vérifier.
- `fetes/fete.hram-chisinau.json` /items/0/body : Je ne peux pas confirmer « depuis 2000 » pour la fête de la ville (date et origine à vérifier).
- `fetes/fete.independenta.json` /items/7 : Pluriel de « tricolor » (drapeau) : « tricolore » ou « tricoloruri » ? Je ne suis pas sûr.
- `fetes/fete.ziua-vinului.json` /items/2/examples/0 : « bunelul » : régionalisme non signalé (standard « Bunicul »).
- `fetes/fete.limba-noastra.json` /items/5/examples/0 : « bunelul » : régionalisme non signalé (standard « Bunicul »).
- `quete/quete.json` /cities/5/superBoss/lines/vaincu : RO « pe toți trei » = masculin (trois personnages), FR « battues toutes les trois » = féminin ; incohérent (ou « pe toate trei » si ce sont des têtes).
- `quete/quete.json` /cities/3/superBoss/lines/moqueur : Formule peu idiomatique en roumain (calque de « éclair et erreur » ?) ; un natif devrait confirmer.
