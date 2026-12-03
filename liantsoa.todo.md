# MovieBlog — documentation et TODO

Ce fichier rassemble les décisions de conception et les prochaines étapes pour les comptes utilisateurs, la recherche et les profils. Les points cochés sont ceux qui sont déjà présents dans le code observé ; les autres restent à réaliser ou à vérifier.

## 1. Comptes et profils utilisateurs

### Décision d’architecture

- **Firebase Authentication** gère l’identité et les identifiants de connexion (e-mail et mot de passe). L’UID Firebase est l’identifiant stable d’un compte.
- **Cloud Firestore** conserve les informations de profil nécessaires à l’application, dans `users/{uid}`.
- Le profil public ne doit pas contenir de mot de passe. Éviter d’exposer l’adresse e-mail dans les résultats de recherche ou dans le profil public.
- La collection `usernames/{usernameNormalisé}` réserve chaque nom d’utilisateur et permet de garantir son unicité lors de la création du compte.
- Le nom d’utilisateur est normalisé en minuscules pour les recherches et les routes. Le modifier ultérieurement demandera une opération atomique qui met à jour à la fois la réservation et le profil.

### Modèle de profil actuel

Le service `app/src/services/userService.ts` crée actuellement `users/{uid}` avec :

| Champ | Rôle |
| --- | --- |
| `username` | Identifiant public unique, normalisé en minuscules |
| `displayName` | Nom affiché dans l’application |
| `avatarUrl` | Référence d’avatar Supabase (URL signée temporaire ou chemin, selon l’implémentation), ou `null` |
| `createdAt` | Date de création Firestore |

L’inscription crée le compte Firebase Auth puis le document de profil et la réservation du username. Si la création du profil échoue, `useAuth` tente de supprimer le compte Auth créé.

### TODO — comptes et sécurité

- [x] Vérifier dans Firebase Console que Cloud Firestore est activé pour le projet configuré dans `app/.env`.
- [x] Écrire des règles Firestore : lecture publique des profils, création du profil et de sa réservation en transaction cohérente, modification limitée au propriétaire et aux champs `displayName`/`avatarUrl`/`bio`.
- [x] Interdire l’énumération, la modification et la suppression des réservations `usernames` par les clients.
- [x] Déployer `app/firestore.rules` sur le bon projet avec Firebase CLI, puis vérifier les règles publiées dans Firebase Console.
- [x] Vérifier manuellement la création de deux comptes, le refus d’un username déjà pris, la recherche et la persistance après reconnexion.
- [x] Garder la vérification d’e-mail hors du parcours tant que le produit n’en a pas besoin.

Configuration locale ajoutée : `app/firebase.json` référence `app/firestore.rules`. Le fichier `.env` local est ignoré par Git ; ne jamais y mettre de secrets serveur (la configuration Firebase Web est destinée au client et les règles protègent les données).

## 2. Recherche des utilisateurs

### Fonctionnement attendu

La page Search recherche de vrais profils Firestore, créés à la suite d’une inscription Firebase Auth. Authentification fournit l’identité ; Firestore fournit les données publiques à afficher. Les mots de passe et les e-mails ne sont jamais utilisés comme données de recherche.

Le MVP recherche par **préfixe du username** : par exemple `mar` peut trouver `marie`, mais pas `cinemarie` ni un nom trouvé uniquement par `displayName`. Une recherche insensible à la casse est obtenue en normalisant le username.

### État du code observé

- [x] `SearchPage.vue` utilise `searchUsers` et l’utilisateur connecté via `useAuth`.
- [x] Recherche différée après la saisie, gestion des réponses obsolètes, chargement, erreur et absence de résultat.
- [x] Le compte courant est exclu des résultats.
- [x] `searchUsers` interroge les profils Firestore avec une limite de 20 résultats et un préfixe de username.
- [x] Vérifier dans la console Firebase que les règles Firestore autorisent la recherche attendue.
- [x] Vérifier manuellement dans le navigateur avec au moins deux comptes réels : résultat trouvé, aucun résultat, compte courant exclu et cas d’erreur.

### Évolution éventuelle

- [ ] Si une recherche par nom affiché ou par sous-chaîne devient nécessaire, choisir une solution adaptée (index de recherche ou service dédié) plutôt que de charger tous les utilisateurs dans le client.
- [ ] Conserver une limite de résultats et éviter de télécharger la collection complète des profils.

## 3. Section Profile

### Objectif de la première version

Commencer par le **profil du compte connecté**, puis réutiliser la page pour afficher un profil public identifié par son username. Cette progression permet de remplacer les données fictives et de valider la lecture du profil avant d’ajouter l’édition ou les relations sociales.

La page `app/src/views/ProfilePage.vue` contient actuellement un profil fictif (Alex Martin), des statistiques statiques, un bouton « Suivre » et des expériences d’exemple. Ces éléments doivent être remplacés ou masqués tant que les données correspondantes n’existent pas dans Firestore.

### Pages et navigation

- Les profils publics utilisent la route `'/profile/:username'` définie dans `app/src/router/index.ts`.
- Le lien actuel dans `BottomNavigation.vue` mène à `'/profile'`, qui ne correspond pas à cette route. Le bouton de profil personnel devra naviguer vers le username Firestore de `currentUser` (après chargement de la session et du profil).
- La page de profil doit distinguer le propriétaire du profil consulté des autres visiteurs : le propriétaire peut voir « Modifier le profil », un visiteur voit le profil public. Le bouton « Suivre » reste à reporter jusqu’à la mise en place réelle des abonnements.

### Données à afficher

Pour la première version, charger le profil avec `getUserProfileByUsername(username)` et afficher les champs existants : `displayName`, `username` et `avatarUrl`. Prévoir les états chargement, profil introuvable et erreur de lecture.

- Ne pas afficher de fausses statistiques. Retirer les compteurs ou afficher zéro uniquement si ces données sont réellement calculées et stockées.
- Ne pas afficher d’expériences fictives. Afficher un état vide clair, par exemple « Aucune expérience publiée », jusqu’à ce que les expériences soient persistées.
- Utiliser un avatar de remplacement local ou une initiale lorsque `avatarUrl` vaut `null` ou que l’image ne peut pas être chargée.

### TODO — profil MVP

- [x] Corriger la navigation « Profil » pour ouvrir `/profile/:username` avec le username du profil Firestore du compte courant.
- [x] Gérer les états d’authentification/chargement avant de construire cette URL ; si aucun compte n’est connecté, renvoyer vers `/login`.
- [x] Dans `ProfilePage.vue`, lire le paramètre `username` de la route et charger le profil avec `getUserProfileByUsername`.
- [x] Afficher `displayName`, `@username` et `avatarUrl` réels ; ajouter un avatar de remplacement avec initiale si l’image manque ou échoue.
- [x] Ajouter les états de chargement, profil introuvable, erreur Firestore et profil sans avatar.
- [x] Supprimer les données de démonstration « Alex Martin », les statistiques inventées et les cartes d’expérience statiques.
- [x] Ajouter un état vide « Aucune expérience publiée » en attendant le stockage réel des expériences.
- [x] Vérifier manuellement le profil du compte connecté et le profil d’un autre compte, ainsi que les routes avec username inconnu.

### Modification du profil

- [x] Permettre au propriétaire de modifier `displayName` et `avatarUrl` ; ne pas exposer le formulaire d’édition sur le profil d’un autre utilisateur.
- [x] Ajouter dans `userService.ts` une fonction de mise à jour limitée aux champs autorisés et appliquer les mêmes restrictions dans les règles Firestore.
- [x] Décider de l’architecture avatar : Supabase Storage privé pour les images, Firestore pour la référence, Firebase Authentication pour l’identité. Ne jamais stocker l’image brute dans Firestore.
- [ ] Mettre à jour `app/firestore.rules` pour autoriser `avatarUrl` comme référence Supabase, plutôt que d’exiger une URL HTTPS saisie librement.
- [ ] Tester dans le navigateur : propriétaire peut modifier son profil, visiteur ne voit pas le formulaire, nom vide refusé, avatar ajoutable/remplaçable/supprimable.
- [x] Ajouter `bio` au modèle et au document Firestore seulement lorsque le formulaire et l’affichage de la bio sont implémentés.
- [ ] Décider plus tard si le changement de username est pris en charge ; il doit mettre à jour de façon atomique `usernames` et `users` et gérer les collisions.

**Décision avatar pour le MVP :** l’utilisateur choisit, ajoute, remplace ou supprime une photo depuis son appareil. Supabase Storage stocke les images dans un bucket privé `avatars`, organisé par UID utilisateur ; Firestore ne stocke que la référence (`avatarUrl` selon le schéma actuel) ou `null`, jamais les données binaires. Firebase Authentication reste la source d’identité. Les membres connectés peuvent afficher les avatars, tandis que les utilisateurs extérieurs ne peuvent pas y accéder. Seul le propriétaire peut écrire ou supprimer ses fichiers. L’accès sera protégé par les politiques de stockage Supabase et l’intégration Firebase Auth, avec validation du type MIME et de la taille. Les URLs signées étant temporaires, l’application doit pouvoir les renouveler. La raison du choix est d’éviter l’obligation du forfait Blaze de Firebase Storage pour ce projet.

### TODO — avatars Supabase Storage

- [x] Créer/configurer un projet Supabase et le bucket privé `avatars`.
- [x] Configurer et vérifier l’intégration Firebase Authentication dans Supabase afin de valider les jetons Firebase.
- [x] Définir les formats image acceptés et la taille maximale autorisée.
- [x] Configurer les politiques RLS Storage : lecture aux membres MovieBlog authentifiés, écriture/suppression uniquement dans `avatars/{uid}/...` par le propriétaire, validation du type et de la taille.
- [x] Installer et configurer le SDK Supabase dans l’application Vue/Ionic sans exposer de clé privilégiée côté client.
- [ ] Créer un service avatar dédié pour téléverser, générer/renouveler les URLs signées, remplacer et supprimer les fichiers.
- [ ] Remplacer la saisie d’URL actuelle par le sélecteur de photo local, avec aperçu et états de progression et d’erreur.
- [ ] À l’ajout, téléverser d’abord l’image puis enregistrer sa référence dans `users/{uid}.avatarUrl`.
- [ ] À l’affichage, générer des URLs signées pour les chemins stockés et renouveler les URLs expirées ; ne pas traiter une URL signée comme une référence permanente.
- [ ] Au remplacement, téléverser avec un nom unique, mettre à jour la référence Firestore, puis supprimer l’ancien fichier.
- [ ] À la suppression, supprimer le fichier Supabase puis mettre `avatarUrl` à `null` dans Firestore ; gérer les échecs afin d’éviter les références orphelines.
- [ ] Vérifier les scénarios ajout/remplacement/suppression, les accès entre deux comptes, le refus des membres non connectés, des mauvais formats et des fichiers trop volumineux, ainsi que le renouvellement des URLs signées.

### TODO — expériences et relations sociales (après le MVP)

- [ ] Définir le modèle Firestore des expériences, avec un champ `authorUid` égal à l’UID Firebase de l’auteur.
- [ ] Charger sur le profil uniquement les expériences dont `authorUid` correspond au profil consulté, avec pagination si nécessaire.
- [ ] Concevoir les abonnements et abonnés dans des documents dédiés avant d’afficher des compteurs ou d’activer « Suivre ».
- [ ] Calculer les statistiques à partir de données réelles ; ne pas accepter de compteurs client arbitraires.

## 4. Ordre de réalisation suggéré

1. Configurer et vérifier les règles Firestore.
2. Relier la navigation au profil du compte connecté.
3. Remplacer les données statiques du profil et vérifier ses états d’interface.
4. Ajouter l’édition du nom affiché et implémenter les avatars avec Supabase Storage.
5. Persister les expériences, puis les afficher sur le profil.
6. Ajouter les abonnements et statistiques uniquement après avoir défini leur modèle de données.

