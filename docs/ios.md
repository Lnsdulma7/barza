# App iPhone (Capacitor) : ce qui est fait, ce qui reste à Léo

La même app (code Svelte) est emballée pour iPhone avec Capacitor 8, dans le dossier `ios/` (Swift Package Manager, sans CocoaPods). La PWA GitHub Pages et l'app Android continuent de marcher telles quelles.

## Construire

- `npm run build:ios` : construit le site pour l'app (`BARZA_NATIVE=1 BARZA_IOS=1` : base `/`, pas de service worker, dossier `dist-native/`) et le copie dans `ios/` (`cap sync ios`).
- `npm run ios:build` : fait la même chose puis compile pour le simulateur, sans signature. Demande un Mac avec Xcode 26.
- La CI « Construire l'app iPhone » (lancement à la main dans l'onglet Actions) le fait sur un Mac GitHub. **Elle n'a jamais pu démarrer lors des essais** (aucun Mac GitHub disponible pour ce dépôt : tâche annulée après 15 minutes) : le projet iOS n'a donc **pas encore été compilé**. À tester en premier sur un Mac. **Elle ne demande ni compte Apple, ni secret** : elle prouve que le projet compile, elle ne produit pas d'app installable sur un vrai iPhone (il faut la signature d'Apple pour ça).
- Pour ouvrir le projet dans Xcode : `BARZA_IOS=1 npx cap open ios` (sur un Mac ; sans `BARZA_IOS=1`, Capacitor écrit l'identifiant Android dans un fichier de réglages iOS non suivi par git, sans effet sur le paquet mais à éviter).

## Différences avec la PWA

| Sujet | Dans l'app iPhone |
| --- | --- |
| Hors-ligne | Les fichiers sont dans l'app. Pas de service worker ; les mises à jour passent par l'App Store. |
| Progression | IndexedDB de la WebView (WKWebView), origine `capacitor://localhost`. **Séparée de celle de la PWA et de l'app Android** : pour changer, exporter la sauvegarde puis l'importer (Réglages). |
| Export de sauvegarde | Fichier écrit dans le cache de l'app puis feuille de partage d'iOS (« Enregistrer dans Fichiers », AirDrop, Mail). Import : sélecteur de fichier normal. Un second appui de confirmation est demandé avant l'import, comme sur Android. |
| Rappels | Ceux de la PWA n'existent pas dans l'app ; aucune permission de notification n'est déclarée. À décider plus tard. |
| Micro | `NSMicrophoneUsageDescription` déclaré (« shadowing » : enregistrement local, rien n'est envoyé). iOS enregistre en `audio/mp4` : le code de `src/ui/lire/recorder.ts` choisit déjà ce format quand `webm` n'existe pas. Aucune autre permission. |
| Orientation et appareils | iPhone seulement (pas iPad), portrait. |
| Chiffrement | `ITSAppUsesNonExemptEncryption = false` : l'app n'utilise que le chiffrement fourni par le système. Voir « Conformité à l'export » plus bas. |
| Fiche de confidentialité Apple | `ios/App/App/PrivacyInfo.xcprivacy` : aucun suivi, aucune donnée collectée, deux usages d'API déclarés (préférences de l'app, dates de fichiers) avec leur raison. |

## À vérifier sur un vrai iPhone (non testé ici : pas de Mac ni d'iPhone)

1. L'app s'ouvre ; la progression reste après fermeture complète et réouverture (WKWebView peut effacer le stockage si l'iPhone manque de place : d'où l'importance de l'export régulier).
2. Export puis import d'une sauvegarde de la PWA ; la feuille de partage propose bien « Enregistrer dans Fichiers ».
3. **Synthèse vocale** (`speechSynthesis`) : la voix roumaine d'iOS (« Ioana ») doit être installée (Réglages > Accessibilité > Contenu énoncé > Voix > Roumain). Elle est souvent déjà là, sinon elle se télécharge. L'accent est le roumain standard. Si la voix ne marche pas dans l'app, il faudra un plugin natif de synthèse vocale.
4. Micro : la demande d'autorisation apparaît avec le texte d'usage ; l'enregistrement se réécoute.
5. Le son : l'interrupteur « silence » de l'iPhone coupe parfois le son web ; à tester (sons, voix).
6. Barre du haut et barre du bas (encoche, zone d'accueil) : l'app utilise déjà `safe-area-inset` ; vérifier sur un modèle récent.
7. Les 7 langues d'interface et le thème « Système ».

## Ce que seul Léo peut faire (rien n'a été créé ni dépensé)

1. **Compte Apple Developer Program** : 99 $/an. Inscription sur developer.apple.com/programs, avec ton identifiant Apple (double authentification obligatoire). Statut « particulier » : ton nom apparaît comme vendeur ; un statut « organisation » exige une société et un numéro D-U-N-S. La validation prend de quelques heures à quelques jours.
2. **Identifiant du paquet** : `app.storklang.ios` (dans `ios/App/App.xcodeproj` et `capacitor.config.ts`). Il ne change plus après la première publication. À valider ou changer **avant** de créer l'app dans App Store Connect (Certificats, identifiants > Identifiants).
3. **Un Mac, ou compilation en ligne.** Apple impose Xcode pour signer et envoyer l'app, donc un Mac. Sans Mac, on peut le faire avec un Mac GitHub (le workflow existe déjà, il lui manquera la signature) ou un service de build en ligne ; les deux demandent les mêmes éléments ci-dessous. Rien de payant n'a été ajouté.
4. **Certificats et profils** (étapes simples, sur un Mac avec Xcode) :
   - Xcode > Réglages > Comptes : ajouter ton identifiant Apple ;
   - ouvrir `ios/App/App.xcodeproj`, cible « App », onglet « Signature et capacités » : choisir ton équipe, cocher « Gérer la signature automatiquement » : Xcode crée certificat et profil ;
   - ne **jamais** mettre un certificat (`.p12`), un profil ou une clé d'API dans le dépôt (il est public). Pour signer en CI plus tard, ils iront dans les secrets GitHub (étape à valider avec toi).
5. **App Store Connect** (appstoreconnect.apple.com) : créer l'app (nom Storklang, langue principale, identifiant du paquet, SKU au choix). Le nom doit être libre : vérifier qu'il n'est pas déjà pris.
6. **TestFlight** : dans Xcode, Product > Archive, puis « Distribuer l'app > App Store Connect ». Après le traitement (quelques minutes), la version apparaît dans l'onglet TestFlight : tests internes (jusqu'à 100 personnes de ton équipe, sans validation) puis tests externes (jusqu'à 10 000 testeurs, première version soumise à une validation Apple légère). Chaque envoi doit avoir un numéro de build plus grand que le précédent (`CURRENT_PROJECT_VERSION` dans Xcode).
7. **Politique de confidentialité** : une page web publique (URL demandée par Apple). Contenu à écrire avec toi : données sur l'iPhone, micro local, aucun suivi, aucun compte, IA plus tard.
8. **Fiche « Confidentialité de l'app »** (App Store Connect > Confidentialité de l'app) : aujourd'hui, répondre « Données non collectées ». À revoir avec l'IA, les comptes et les abonnements. Elle doit rester cohérente avec `PrivacyInfo.xcprivacy`.
9. **Conformité à l'export** : la clé `ITSAppUsesNonExemptEncryption = false` évite la question à chaque envoi. À reconfirmer si on ajoute du chiffrement propre.
10. **Fiche de store** : nom Storklang, sous-titre « Speak a new language », description, mots-clés, captures (tailles iPhone 6,9" et 6,5" ; les plus grandes servent aux plus petites), icône 1024 (déjà dans l'app), classification d'âge (questionnaire), public visé (13+), catégorie Éducation, pays, e-mail et URL de contact publics, notes pour le relecteur d'Apple.
11. **Abonnement Plus** (plus tard) : accords bancaires et fiscaux dans App Store Connect, produits d'achat intégré ; achat via le système d'Apple obligatoire pour les contenus numériques (commission 15 % pour les petits développeurs, programme à demander).

## Règles de l'App Store qui comptent pour nous (à relire au moment de soumettre, elles changent)

- **Fonctionnalité minimale (4.2)** : une app qui n'est qu'un site web emballé peut être refusée. Les arguments pour nous : contenu embarqué, hors-ligne complet, micro, progression locale, partage natif. À mettre dans les notes au relecteur.
- **Confidentialité (5.1)** : politique en ligne, fiche cohérente, texte d'usage du micro clair (fait). Le micro ne sert qu'à « s'enregistrer » ; rien n'est envoyé.
- **Contenu pour enfants** : public visé 13+ ; ne pas cocher « enfants », sinon règles bien plus strictes.
- **Achats (3.1.1)** : les abonnements passent par l'achat intégré d'Apple (RevenueCat les gère) ; pas de lien vers un paiement externe dans l'app.
- **Compte et suppression (5.1.1)** : sans compte aujourd'hui. Quand un compte social/IA existera (v1.1), la suppression de compte devra être dans l'app.
- **IA générative (à venir)** : modération et signalement des contenus générés exigés ; signalement d'erreur déjà prévu.
- **Qualité** : pas de plantage, pas de page vide hors-ligne, captures conformes à l'app.

Rien de cela n'est un avis juridique.
