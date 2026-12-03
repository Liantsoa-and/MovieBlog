# Documentation — Gestion des avatars avec Supabase Storage

## 1. Présentation

Dans **MovieBlog**, Firebase Authentication gère les comptes et Cloud Firestore conserve les profils. **Supabase Storage** héberge les fichiers image des avatars.

Cette séparation évite de stocker des images binaires dans Firestore : Firestore conserve seulement l’URL de l’image, ou `null` si l’utilisateur n’a pas d’avatar.

| Service | Responsabilité |
|---|---|
| Firebase Authentication | Authentifier les membres et fournir leur UID et leur jeton Firebase |
| Cloud Firestore | Stocker le profil public, dont `avatarUrl` |
| Supabase Storage | Stocker les fichiers photo dans le bucket `avatars` |
| Vue / Ionic | Sélectionner, prévisualiser, téléverser et afficher les photos |

Le projet utilise Supabase Storage pour éviter l’obligation du forfait Blaze de Firebase Storage. Le bucket `avatars` est **public** : toute personne qui possède l’URL peut afficher la photo. Les opérations d’écriture et de suppression doivent rester contrôlées par les politiques Storage.

## 2. Structure des fichiers

Chaque fichier est rangé sous le dossier correspondant à l’UID Firebase de son propriétaire. Un nom aléatoire est créé à chaque téléversement :

```text
avatars/
  └── UID_FIREBASE/
        ├── 1c2f...a91.webp
        └── 9b6d...f03.jpg
```

Le nom unique évite que le cache du navigateur conserve l’ancienne image après un remplacement. Il permet aussi de garder l’ancienne photo jusqu’à ce que le nouvel upload et la mise à jour Firestore aient réussi.

Le document Firestore `users/{uid}` contient une URL comme :

```text
avatarUrl: "https://<projet>.supabase.co/storage/v1/object/public/avatars/<uid>/<fichier>.webp"
```

Si le propriétaire retire sa photo :

```text
avatarUrl: null
```

Le bucket public utilise des URLs permanentes. Les URLs signées et leur renouvellement ne sont donc pas nécessaires dans cette architecture.

## 3. Configuration et variables

Le client Supabase est créé dans `app/src/services/supabase.ts`. Il utilise les variables d’environnement du frontend :

```env
VITE_SUPABASE_URL=https://<projet>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<clé publique>
```

La clé publishable est destinée à l’application cliente ; elle ne remplace pas les politiques d’accès. Une clé `service_role` ou toute clé privilégiée ne doit jamais être intégrée au frontend.

Le client demande le jeton Firebase courant et le transmet à Supabase :

```typescript
accessToken: async () => {
  const user = auth.currentUser;
  return user ? user.getIdToken() : null;
}
```

La configuration du projet Supabase doit accepter Firebase Authentication comme fournisseur JWT. Les politiques doivent examiner le jeton reçu et son UID pour déterminer qui effectue l’opération.

## 4. Règles de fichier

Le service avatar de l’application accepte :

| Propriété | Limite MVP |
|---|---|
| Formats | JPEG (`image/jpeg`), PNG (`image/png`) et WebP (`image/webp`) |
| Taille | Au plus 5 Mo ; les fichiers vides sont refusés |
| Dossier | UID Firebase du propriétaire |
| Nom | UUID aléatoire avec extension selon le type MIME |

La validation côté client améliore les messages d’erreur, mais ne constitue pas une barrière de sécurité. Le bucket et les politiques Supabase doivent eux aussi appliquer la taille et les types MIME autorisés.

## 5. Logique d’ajout et de remplacement

Le flux de sauvegarde du profil dans `ProfilePage.vue` suit cet ordre :

1. Le propriétaire choisit un fichier. Le navigateur crée un aperçu local avec `URL.createObjectURL` ; il est révoqué lorsque la sélection est remplacée ou le formulaire fermé.
2. `avatarService.ts` vérifie le type MIME et la taille, construit un chemin `${uid}/${uuid}.${extension}`, puis téléverse l’image sans `upsert`.
3. Le service obtient l’URL publique avec `getPublicUrl()`.
4. `userService.ts` vérifie le profil et écrit la nouvelle URL dans `users/{uid}.avatarUrl`.
5. L’interface met à jour le profil visible immédiatement.
6. Si une ancienne URL existait, le fichier correspondant est supprimé de Storage après la confirmation Firestore.

Cette séquence protège l’ancien avatar :

- Si l’upload échoue, Firestore et l’ancien fichier ne changent pas.
- Si la mise à jour Firestore échoue après l’upload, l’ancien fichier reste utilisé ; le nouvel upload est nettoyé si possible.
- Si la mise à jour Firestore réussit mais que la suppression de l’ancien fichier échoue, le profil pointe vers le nouvel avatar et l’interface indique que l’ancien fichier reste à nettoyer.

## 6. Logique de suppression

Le bouton **Retirer la photo** marque la suppression dans le formulaire. La suppression effective se produit à l’enregistrement :

1. Le service met d’abord `avatarUrl` à `null` dans Firestore.
2. L’interface affiche l’initiale du nom comme avatar de remplacement.
3. Le service supprime l’ancien objet dans Supabase.
4. Une erreur de suppression est signalée ; le profil reste sans avatar et le fichier Storage peut nécessiter un nettoyage ultérieur.

Si l’écriture Firestore échoue, le fichier existant n’est pas supprimé. Cela évite qu’un profil continue de référencer une image qui n’existe plus.

## 7. Vérification du propriétaire

Le service construit les chemins avec l’UID connecté et, avant une suppression, vérifie que l’URL appartient au bucket et que le premier segment du chemin est cet UID. Cela évite les erreurs de manipulation normales dans l’application.

Cette vérification cliente ne suffit pas à sécuriser Storage : un utilisateur peut appeler l’API sans passer par l’interface. Les politiques Supabase restent la vraie frontière de sécurité. Elles doivent notamment :

- Accepter et vérifier les jetons Firebase.
- Permettre la lecture publique nécessaire à l’affichage des avatars, puisque le bucket est public.
- Limiter l’insertion, la mise à jour et la suppression au dossier `avatars/{uid}` correspondant à l’UID du jeton.
- Refuser les types MIME et les tailles qui dépassent les limites du MVP.

Les fichiers de configuration des politiques du tableau de bord ne sont pas conservés dans le dépôt actuel. Il faut donc vérifier leur définition et leur déploiement dans Supabase Studio. Le fait que le code fournisse un jeton Firebase ne prouve pas, à lui seul, que les politiques utilisent correctement ce jeton.

## 8. Validation dans Firestore

Les règles du document Firestore sont dans `app/firestore.rules`. Elles autorisent au propriétaire la modification de `displayName`, `avatarUrl` et `bio`. Le champ `avatarUrl` accepte `null` ou une URL HTTPS correspondant au chemin public du bucket Supabase `avatars`, avec une limite de 2048 caractères.

Le service `app/src/services/userService.ts` applique une validation similaire avant d’envoyer la mise à jour. Cette validation garantit que l’application n’enregistre pas accidentellement une URL externe saisie comme avatar ; elle ne remplace pas non plus les règles Firestore.

Après toute modification de `app/firestore.rules`, déployer les règles sur le projet Firebase utilisé par l’application depuis `app/` :

```bash
firebase use <PROJECT_ID>
firebase deploy --only firestore:rules
```

## 9. Fichiers concernés

| Fichier | Rôle |
|---|---|
| `app/src/services/supabase.ts` | Création du client Supabase et transmission du jeton Firebase |
| `app/src/services/avatarService.ts` | Validation, upload, obtention de l’URL publique et suppression |
| `app/src/services/userService.ts` | Validation et sauvegarde de `avatarUrl` dans Firestore |
| `app/src/types/user.ts` | Types `UserProfile` et `UserProfileUpdate` |
| `app/src/views/ProfilePage.vue` | Sélection, aperçu, sauvegarde, remplacement et retrait |
| `app/src/views/SearchPage.vue` | Passage de l’avatar au composant de résultat |
| `app/src/components/UserResultCard.vue` | Affichage des avatars dans les résultats de recherche |
| `app/firestore.rules` | Contrôle des champs de profil écrits dans Firestore |

## 10. Vérifications fonctionnelles recommandées

- Ajouter une photo JPEG, une PNG et une WebP.
- Refuser un format non pris en charge et un fichier supérieur à 5 Mo.
- Recharger la page et vérifier la persistance de l’avatar.
- Ouvrir le profil depuis un autre compte et vérifier l’image publique.
- Remplacer une photo et confirmer que l’ancienne n’est supprimée qu’après la mise à jour Firestore.
- Simuler un échec d’upload ou d’écriture Firestore et vérifier que l’ancien avatar reste visible.
- Retirer une photo et vérifier `avatarUrl: null` ainsi que l’affichage de l’initiale.
- Tester les politiques Storage avec des comptes différents : le propriétaire peut gérer son chemin ; un autre utilisateur ne peut ni le remplacer ni le supprimer.
- Vérifier que le bucket autorise la lecture publique, conformément à la décision MVP, et que cette exposition est comprise.

---

**Principe de l’architecture :** Supabase Storage héberge les fichiers image ; Firestore conserve leur URL publique ; Firebase Authentication identifie le membre. Les politiques Supabase contrôlent les opérations sur les fichiers, tandis que les règles Firestore protègent la référence stockée dans le profil.
