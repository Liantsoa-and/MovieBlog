# Documentation – Gestion des utilisateurs avec Cloud Firestore

## 1. Présentation

Dans le projet **MovieBlog**, nous utilisons **Firebase Authentication** pour gérer l'authentification des utilisateurs et **Cloud Firestore** pour stocker leurs profils publics.

Contrairement à MySQL ou MariaDB, Firestore est une base de données NoSQL qui organise les données en collections et en documents.

## 2. Structure de la base de données

Nous utilisons deux collections :

### Collection `users`

Elle contient les profils publics des utilisateurs.

Chaque document est identifié par l'UID fourni par Firebase Authentication.

Exemple :

```text
users/
  └── UID_FIREBASE/
        ├── username: "exemple_username"
        ├── displayName: "exemple_username"
        ├── avatarUrl: null
        ├── bio: "Passionné de cinéma..."
        └── createdAt: Timestamp
```

| Champ | Type | Description |
|---|---|---|
| `username` | String | Nom d'utilisateur unique |
| `displayName` | String | Nom affiché sur le profil |
| `avatarUrl` | String ou null | URL HTTPS de la photo de profil, ou `null` |
| `bio` | String | Présentation publique facultative (500 caractères maximum) |
| `createdAt` | Timestamp | Date de création du profil |

L'adresse e-mail et le mot de passe ne sont pas stockés dans ce profil public. Ils sont gérés par Firebase Authentication.

### Collection `usernames`

Elle permet de garantir l'unicité des noms d'utilisateur.

Chaque document porte comme identifiant le username normalisé (en minuscules).

Exemple :

```text
usernames/
  └── exemple_username/
        └── uid: "UID_FIREBASE"
```

| Champ | Type | Description |
|---|---|---|
| `uid` | String | UID de l'utilisateur associé au username |

Cette collection permet de vérifier rapidement si un username est déjà utilisé et de retrouver le profil correspondant.

## 3. Création automatique des collections

Les collections ne sont pas créées manuellement dans Firebase Console.

Elles sont créées automatiquement lors de la première écriture de données.

Dans le fichier :

`src/services/userService.ts`

Nous préparons les références des documents :

```typescript
const usernameRef = doc(db, 'usernames', normalizedUsername);
const userRef = doc(db, 'users', uid);
```

Puis nous enregistrons les données dans une transaction Firestore :

```typescript
transaction.set(usernameRef, {
  uid,
});

transaction.set(userRef, {
  username: normalizedUsername,
  displayName: displayName.trim(),
  avatarUrl,
  bio,
  createdAt: serverTimestamp(),
});
```

La transaction permet de réserver le username et de créer le profil de manière atomique : les deux opérations réussissent ensemble ou échouent ensemble.

## 4. Fonctionnement de l'inscription

Lorsqu'un utilisateur crée un compte :

1. Firebase Authentication crée son compte avec son adresse e-mail et son mot de passe.
2. Firebase fournit un UID unique.
3. Le username est normalisé en minuscules.
4. Le système vérifie que ce username n'est pas déjà réservé.
5. Une transaction crée simultanément :
   - Le document dans `usernames`.
   - Le document dans `users`.
6. L'utilisateur est redirigé vers la page d'accueil.

Si la création du profil échoue, le code tente de supprimer le compte Authentication créé afin d'éviter de conserver un compte incomplet.

## 5. Recherche des utilisateurs

La recherche est effectuée dans la collection `users`.

Elle utilise une recherche par préfixe grâce aux fonctions Firestore :

- `orderBy('username')`
- `startAt()`
- `endAt()`
- `limit()`

Exemple :

Si l'utilisateur saisit `exemple`, Firestore peut retourner :

- `exemple_username`
- `exemple123`
- `exemple.movie`

En revanche, une recherche de `username` ne retourne pas `exemple_username`, car il ne s'agit pas d'une recherche par sous-chaîne.

L'utilisateur connecté est exclu des résultats grâce à son UID.

## 6. Sécurité

Les règles de sécurité sont définies dans `app/firestore.rules` et reliées à Firebase CLI par `app/firebase.json`. Elles appliquent les règles suivantes :

- Les profils publics de `users` sont lisibles par tous.
- Un utilisateur ne peut créer que son propre profil.
- Le username et la date de création ne peuvent pas être modifiés.
- Un utilisateur ne peut modifier que son nom affiché et sa photo de profil.
- Une URL d’avatar doit utiliser HTTPS et ne peut pas dépasser 2048 caractères.
- Les usernames sont accessibles individuellement, mais leur liste complète n'est pas publiquement consultable.
- La création et la réservation du username doivent être effectuées ensemble.

La lecture des profils est publique pour permettre la recherche et les profils publics. Les usernames peuvent être lus individuellement, mais la collection ne peut pas être énumérée. Seul le propriétaire peut modifier `displayName` et `avatarUrl`. Les nouvelles propriétés (par exemple `bio`) devront être ajoutées explicitement aux règles avant d'être enregistrées.

Pour publier les règles, depuis le dossier `app`, sélectionner le projet Firebase voulu dans la CLI puis déployer uniquement les règles Firestore :

```bash
firebase use <PROJECT_ID>
firebase deploy --only firestore:rules
```

Le projet Firebase doit déjà avoir Cloud Firestore initialisé. Après le déploiement, vérifier dans Firebase Console que les règles publiées correspondent au fichier `firestore.rules`, puis essayer l'inscription et la recherche avec de vrais comptes.

## 7. Fichiers concernés dans MovieBlog

| Fichier | Rôle |
|---|---|
| `src/services/firebase.ts` | Initialisation de Firebase et Firestore |
| `src/types/user.ts` | Définition des types des utilisateurs |
| `src/services/userService.ts` | Création, recherche et récupération des profils |
| `src/composables/useAuth.ts` | Inscription, connexion et déconnexion |
| `src/views/RegisterPage.vue` | Formulaire d'inscription |
| `src/views/SearchPage.vue` | Recherche des utilisateurs |
| `src/components/UserResultCard.vue` | Affichage d'un résultat de recherche |

---

**Conclusion :** Cloud Firestore permet de gérer les profils utilisateurs sans créer préalablement des tables. Dans MovieBlog, les collections `users` et `usernames` sont générées automatiquement lors de la première inscription réussie. Firebase Authentication reste responsable de l'authentification, tandis que Firestore stocke les informations publiques des profils.
