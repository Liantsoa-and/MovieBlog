# Module Search — utilisateurs réels

## Objectif

Remplacer les utilisateurs de démonstration de `app/src/views/SearchPage.vue` par les profils des personnes inscrites dans l’application. Chaque profil doit être associé à un compte Firebase Authentication sans exposer de données sensibles.

## Architecture recommandée

- **Firebase Authentication** gère la création de compte, la connexion et l’identité. Firebase fournit un identifiant stable `uid` pour chaque compte.
- **Cloud Firestore** conserve les informations de profil nécessaires à l’application. Le document d’un profil est rangé sous `users/{uid}` : son identifiant de document est le même `uid` que celui du compte Auth.
- L’adresse e-mail et le mot de passe restent gérés par Firebase Auth. Ne jamais enregistrer le mot de passe dans Firestore ni rendre l’e-mail consultable.
- Décision produit : les profils sont publics et consultables même sans connexion. `users/{uid}` ne contient donc que des champs publics; les éventuelles données privées doivent être stockées séparément. Les règles Firestore autorisent la lecture publique des profils et limitent les écritures au propriétaire.
- Une lecture publique de Firestore permet de parcourir les profils exposés. Ne jamais y placer de donnée privée; si la prévention du moissonnage devient nécessaire, faire passer la recherche par un service serveur contrôlé.

### Profil minimal proposé

Collection : `users`  
Document : `users/{uid}`

```text
uid: string                 // facultatif dans le document, car déjà présent dans son chemin
username: string            // identifiant public, unique, normalisé en minuscules; sert aussi à la recherche par préfixe
displayName: string         // nom affiché
avatarUrl: string | null    // URL d’image ou null pour un avatar par défaut
createdAt: timestamp       // date de création côté serveur
```

Ne stocker que les champs utiles à l’interface publique. Le profil pourra évoluer plus tard (bio, préférences, etc.) sans changer le rôle d’Auth.

## Parcours des données

### Inscription

1. Demander à la personne son e-mail, son mot de passe et le nom d’utilisateur.
2. Valider les champs côté interface : champs requis, format et longueur du nom d’utilisateur. Reproduire sa syntaxe Instagram, sans prétendre reproduire les règles internes de réservation ou de modération d’Instagram.
3. Vérifier que le nom d’utilisateur est disponible. Pour garantir l’unicité sans collision, utiliser une collection de réservation, par exemple `usernames/{usernameNormalise}` contenant le `uid`, créée de façon atomique avec le profil (transaction/batch). Une simple requête préalable ne garantit pas l’unicité en cas d’inscriptions simultanées.
4. Créer le compte avec Firebase Auth et récupérer son `uid`.
5. Créer `users/{uid}` et la réservation du nom d’utilisateur. Gérer le cas où la création du profil échoue après celle du compte Auth : afficher un message utile et prévoir une reprise ou une réparation du profil.

### Recherche

1. Ne pas charger tous les profils à l’ouverture. Rechercher par préfixe sur `username` (stocké en minuscules), puis afficher tous les résultats correspondants sans pagination.
2. Exclure du résultat le `uid` de la personne connectée.
3. Afficher les résultats dans `UserResultCard` avec `displayName`, `username` et `avatarUrl` (image de remplacement si l’avatar est absent), et rendre chaque résultat ouvrable sur `/profile/:username`.
4. Ajouter les états de chargement, erreur, recherche vide et aucun résultat.
5. Firestore ne fournit pas de recherche texte complète sur des sous-chaînes : la première version recherche les usernames par préfixe. Si une recherche par nom affiché, sous-chaîne ou une protection anti-moissonnage devient nécessaire, passer par un service serveur ou un moteur de recherche adapté.

## Sécurité et qualité des données

- Activer Cloud Firestore dans le projet Firebase et configurer les règles avant de publier.
- Autoriser un utilisateur authentifié à créer son propre profil uniquement avec `request.auth.uid == uid`.
- Interdire les écritures sur les profils d’autres personnes et empêcher la modification des champs réservés (par exemple `createdAt`).
- Autoriser explicitement la lecture publique des seuls profils publics. Ne jamais utiliser de règle ouverte du type `allow read, write: if true` : les écritures restent restreintes et validées.
- Si les noms d’utilisateur doivent être uniques, protéger aussi les documents `usernames` par des règles adaptées et utiliser une transaction ou une fonction serveur pour éviter les collisions et les changements incohérents.
- Les règles Firestore ne remplacent pas la validation de l’interface : vérifier aussi les types, formats et longueurs à l’écriture.
- Prévoir suppression/renommage de compte : supprimer ou mettre à jour le profil et la réservation du nom d’utilisateur, idéalement via un traitement serveur fiable.

## Todo — ordre de réalisation

### 1. Décisions produit

- [x] Demander l’e-mail, le mot de passe et le `username` à l’inscription; au départ, `displayName` peut être dérivé du `username`.
- [x] Reprendre la syntaxe Instagram pour la première version : 1 à 30 caractères, lettres, chiffres, points et underscores uniquement; pas d’espaces. Normaliser en minuscules pour la recherche et garantir l’unicité sans distinction de casse. Les règles internes de réservation/modération d’Instagram ne sont pas reproduites.
- [x] Garder le username non modifiable dans la première version; un renommage pourra être ajouté plus tard avec mise à jour atomique de la réservation.
- [x] Rendre les profils publics, consultables par toute personne, y compris sans connexion; garder l’e-mail dans Firebase Auth et exclure toute donnée privée du profil public.
- [x] Exclure le profil connecté des résultats et ne pas paginer. Pour éviter le chargement complet de l’annuaire à l’ouverture, lancer une recherche par préfixe et afficher tous les résultats correspondants.

### 2. Firebase et modèle

- [ ] Activer Cloud Firestore dans le projet Firebase correspondant aux identifiants utilisés par `app/src/services/firebase.ts`.
- [ ] Ajouter l’initialisation/export Firestore dans `app/src/services/firebase.ts`.
- [ ] Définir les types TypeScript du profil et les fonctions d’accès aux profils dans un service dédié (par exemple `app/src/services/userService.ts`).
- [ ] Définir le schéma `users/{uid}` et, si l’unicité est requise, `usernames/{usernameNormalise}`.
- [ ] Écrire et vérifier les règles Firestore pour lecture, création, mise à jour et suppression.

### 3. Création des profils

- [ ] Ajouter le champ `username` au formulaire d’inscription et sa validation.
- [ ] Après `createUserWithEmailAndPassword`, utiliser le `uid` du compte créé pour créer `users/{uid}`.
- [ ] Garantir l’unicité du nom d’utilisateur de façon atomique si elle est retenue.
- [ ] Gérer clairement l’échec partiel : compte Auth créé, mais profil Firestore non créé.
- [ ] Ajouter un avatar par défaut lorsqu’aucune image n’a été choisie.

### 4. Remplacement des données statiques dans Search

- [ ] Retirer le tableau `users` de démonstration dans `app/src/views/SearchPage.vue`.
- [ ] Rechercher les profils via le service Firestore par préfixe, sans pagination, et afficher un indicateur `loading`.
- [ ] Connecter les profils chargés à `UserResultCard` et fournir un avatar de remplacement.
- [ ] Rendre chaque carte de résultat ouvrable vers le profil correspondant; remplacer les données de démonstration de `ProfilePage.vue` par le profil public Firestore demandé par `:username`.
- [ ] Rechercher par préfixe sur `username`; afficher un message d’invite avant la saisie et ne pas charger tout l’annuaire à l’ouverture.
- [ ] Ajouter les états de chargement, erreur, aucun profil et aucun résultat.
- [ ] Vérifier que le `uid` connecté est exclu des résultats et qu’un visiteur non connecté peut consulter les profils publics.

### 5. Validation manuelle

- [ ] Créer deux comptes de test et vérifier qu’ils ont chacun un profil `users/{uid}` correspondant dans Firestore.
- [ ] Vérifier qu’un nouveau compte apparaît dans Search et que les champs affichés sont corrects.
- [ ] Tester une recherche correspondante, une recherche sans résultat et un profil sans avatar.
- [ ] Vérifier qu’un compte ne peut pas modifier le profil d’un autre ni lire les champs privés.
- [ ] Vérifier les erreurs réseau et l’échec de création du profil après la création Auth.

## État actuel du projet

- `SearchPage.vue` utilise une liste locale de cinq utilisateurs de démonstration et filtre seulement sur `username`.
- `UserResultCard.vue` attend `name`, `username` et `avatar`.
- Firebase Auth est déjà configuré via `app/src/services/firebase.ts` et `app/src/composables/useAuth.ts`.
- La configuration trouvée importe Firebase Auth, mais pas encore Cloud Firestore.
- `RegisterPage.vue` doit être étendu pour demander le nom d’utilisateur à l’inscription.
- `ProfilePage.vue` correspond à la route `/profile/:username`, mais son contenu est encore statique et doit être relié au profil demandé.

## Décisions validées et recommandation de première version

Demander un `username` à l’inscription, créer `users/{uid}` après la création Auth, garder l’e-mail uniquement dans Auth, et autoriser la lecture publique des seuls champs du profil. Normaliser le username en minuscules et réserver son nom de façon atomique. Search exclut le `uid` connecté, effectue une recherche par préfixe et affiche tous les résultats sans pagination. Une recherche par préfixe ne couvre pas les sous-chaînes; une recherche plus complète ou une protection contre le moissonnage nécessitera un service serveur ou un moteur dédié.
