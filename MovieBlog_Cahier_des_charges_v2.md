# Cahier des charges --- MovieBlog

**Version :** 2.0\
**Date :** 2 décembre 2026\
**Plateforme cible :** Android\
**Livrable principal :** `MovieBlog.apk`

------------------------------------------------------------------------

## 1. Présentation du projet

MovieBlog est une application mobile Android permettant aux utilisateurs
de partager leurs expériences personnelles après avoir regardé des
films.

Chaque membre peut publier une expérience composée d'un film, d'une
description personnelle, d'une note sur cinq étoiles et,
facultativement, d'une image. Les autres utilisateurs peuvent consulter
les publications et découvrir les expériences de la communauté.

Le projet sera réalisé avec une architecture basée sur Firebase. Les
fonctions métier côté serveur seront développées explicitement par
l'équipe avec **Firebase Cloud Functions**, et non remplacées uniquement
par des appels directs depuis l'application.

## 2. Objectifs

-   Développer une application Android dédiée au partage d'expériences
    cinématographiques.
-   Mettre en œuvre l'authentification avec Firebase Authentication.
-   Afficher une liste d'expériences et une fiche détaillée.
-   Permettre la publication d'une expérience avec téléversement
    d'image.
-   Développer des fonctions backend personnalisées avec Firebase Cloud
    Functions.
-   Mettre en place des notifications push avec Firebase Cloud
    Messaging.
-   Produire un fichier APK installable sur un appareil Android.

## 3. Périmètre fonctionnel

### 3.1 Fonctionnalités principales exigées

1.  Connexion et authentification avec Firebase.
2.  Liste des expériences et consultation d'une fiche détaillée.
3.  Formulaire de publication avec téléversement d'image.
4.  Notifications et backend développé sur Firebase.

### 3.2 Fonctionnalités complémentaires prévues

-   Inscription et vérification de l'adresse email.
-   Profil public et modification de son propre profil.
-   Recherche d'utilisateurs.
-   Abonnements entre utilisateurs.
-   Fil d'actualité chronologique.
-   Gestion des expériences personnelles.
-   Préférences de notifications.
-   Recherche de films avec TMDB et ajout manuel si un film est
    introuvable.

Les fonctionnalités complémentaires seront développées après validation
des quatre fonctionnalités principales.

## 4. Utilisateurs et droits d'accès

L'application distingue les visiteurs et les membres.

-   **Visiteur non connecté :** peut consulter les expériences et les
    profils publics.
-   **Membre connecté mais non vérifié :** peut consulter les contenus,
    mais ne peut pas publier ni suivre d'autres utilisateurs.
-   **Membre connecté et vérifié :** peut publier, modifier et supprimer
    ses propres expériences, suivre des utilisateurs et gérer ses
    préférences.

Les opérations sensibles doivent être contrôlées côté serveur par les
Cloud Functions et protégées par les règles de sécurité Firebase.

## 5. Authentification et gestion des comptes

L'authentification est assurée par **Firebase Authentication**.

### 5.1 Inscription

Les informations requises sont : - Nom d'utilisateur obligatoire et
unique. - Adresse email obligatoire. - Mot de passe obligatoire. -
Confirmation du mot de passe. - Photo de profil facultative.

### 5.2 Connexion

-   Connexion avec email et mot de passe.
-   Déconnexion.
-   Réinitialisation du mot de passe par email.
-   Vérification de l'adresse email.

La vérification de l'email est obligatoire avant toute publication ou
tout abonnement.

### 5.3 Profil

Le profil public affiche : - Nom d'utilisateur. - Photo de profil
facultative. - Nombre d'abonnés. - Nombre d'abonnements. - Liste des
expériences publiées.

Un utilisateur ne peut modifier que son propre profil.

## 6. Gestion des films

Un film peut être ajouté de deux façons :

1.  Recherche dans l'API TMDB.
2.  Ajout manuel si le film est introuvable.

Les informations d'un film peuvent comprendre : - Titre obligatoire. -
Identifiant TMDB, si disponible. - Année ou date de sortie, si
disponible. - Affiche ou couverture facultative. - Source : TMDB ou
ajout manuel.

L'expérience personnelle et la note sont toujours saisies par le membre
MovieBlog, et non fournies par TMDB.

Une image par défaut est affichée lorsqu'aucune couverture n'est
disponible. L'utilisation de TMDB doit respecter ses conditions
d'utilisation et ses exigences d'attribution.

## 7. Gestion des expériences

Une expérience est une publication personnelle liée à un film.

### 7.1 Informations d'une expérience

-   Film obligatoire.
-   Description personnelle obligatoire.
-   Note obligatoire de 1 à 5 étoiles.
-   Image facultative.
-   Auteur déterminé à partir de l'utilisateur authentifié.
-   Date de publication générée côté serveur.

### 7.2 Opérations

Un membre vérifié peut : - Créer une expérience. - Consulter une
expérience. - Modifier ses propres expériences. - Supprimer ses propres
expériences.

Un utilisateur ne peut pas modifier ou supprimer l'expérience d'un autre
membre.

Les publications supprimées ne doivent plus apparaître dans le fil
d'actualité.

### 7.3 Téléversement d'image

-   L'utilisateur choisit une image depuis son appareil Android.
-   L'application vérifie le type et la taille du fichier.
-   L'image est envoyée vers Firebase Storage.
-   La référence ou l'URL de l'image est enregistrée dans Firestore avec
    l'expérience.
-   L'image reste facultative.

Les limites précises de taille et les formats autorisés seront définis
lors de l'implémentation.

## 8. Liste, fil d'actualité et fiche détaillée

### 8.1 Liste des expériences

La liste affiche les expériences publiques de tous les utilisateurs, et
pas uniquement celles des comptes suivis.

Les expériences sont classées par date de publication décroissante : les
plus récentes apparaissent en premier.

Le chargement doit être progressif afin d'éviter de récupérer toutes les
publications en une seule fois.

### 8.2 Fiche détaillée

La fiche d'une expérience présente : - Le film concerné. - La
description personnelle. - La note. - L'image éventuelle. - Le nom et le
profil de l'auteur. - La date de publication.

Depuis cette fiche, l'utilisateur peut accéder au profil de l'auteur.

## 9. Recherche et profils

-   Rechercher un utilisateur par son nom d'utilisateur.
-   Consulter les profils publics.
-   Consulter les expériences publiées par un utilisateur.
-   Modifier uniquement son propre profil.

## 10. Abonnements

Un membre connecté et vérifié peut suivre un autre membre.

Règles : - Il est impossible de se suivre soi-même. - Une même relation
ne peut être créée deux fois. - Un membre peut se désabonner. - Les
listes d'abonnés et d'abonnements sont consultables. - Les abonnements
ne limitent pas l'accès aux expériences publiques.

## 11. Notifications

Les notifications push sont assurées par **Firebase Cloud Messaging
(FCM)**.

Pour la première version, une notification est envoyée lorsqu'un
utilisateur suivi publie une nouvelle expérience, si le destinataire a
activé les notifications pour cet utilisateur.

L'utilisateur peut : - Activer ou désactiver les notifications. -
Choisir les utilisateurs suivis pour lesquels il souhaite recevoir des
notifications.

Une notification doit ouvrir l'expérience concernée.

Les notifications doivent fonctionner lorsque l'application est en
arrière-plan ou fermée, sous réserve des autorisations et réglages
Android.

Les événements de notification et leur déclenchement seront gérés côté
serveur par Firebase Cloud Functions. Les tokens FCM des appareils
seront enregistrés et associés aux comptes concernés.

## 12. Backend Firebase --- fonctions développées par l'équipe

Le backend métier sera développé avec **Firebase Cloud Functions**, en
TypeScript.

Les fonctions ne seront pas limitées à de simples appels directs à
Firestore depuis l'application. Les opérations métier sensibles
passeront par des fonctions serveur.

### 12.1 Fonctions backend prévues

Exemples de fonctions à développer : - `publierExperience` : vérifier
l'identité et les droits de l'utilisateur, valider les données et
enregistrer une expérience. - `modifierExperience` : vérifier que
l'utilisateur est propriétaire de l'expérience avant modification. -
`supprimerExperience` : vérifier les droits avant suppression. -
`suivreUtilisateur` : vérifier les règles d'abonnement et créer la
relation. - `ne plusSuivreUtilisateur` : supprimer la relation
d'abonnement. - `envoyerNotificationsNouvelleExperience` : identifier
les abonnés concernés et déclencher les notifications FCM. - Fonctions
complémentaires nécessaires à la gestion des appareils et des
préférences de notification.

Les fonctions exactes, leurs paramètres, leurs retours et leurs
validations seront définis pendant la conception technique.

### 12.2 Sécurité du backend

-   Vérifier l'authentification de l'appelant.
-   Vérifier l'adresse email lorsque l'opération exige un compte
    vérifié.
-   Ne jamais faire confiance à l'identifiant d'auteur fourni par le
    téléphone : l'auteur doit être déterminé à partir de l'identité
    authentifiée.
-   Valider les données reçues.
-   Vérifier les droits de propriété avant toute modification ou
    suppression.
-   Protéger Firestore et Storage avec des règles de sécurité adaptées.
-   Ne jamais intégrer de clé privée ou de secret serveur dans
    l'application Android.

## 13. Stockage des données et des images

### 13.1 Base de données

La base de données sera **Cloud Firestore**, base NoSQL de Firebase.

Elle stockera notamment : - Les profils utilisateurs et leurs
informations publiques. - Les références aux films. - Les expériences. -
Les relations d'abonnement. - Les préférences de notification. - Les
informations nécessaires à l'historique des notifications et aux
appareils.

La structure détaillée des collections et documents sera définie pendant
la conception technique.

### 13.2 Images

**Firebase Storage** sera utilisé pour stocker : - Les photos de
profil. - Les images associées aux expériences. - Les couvertures
ajoutées manuellement, si nécessaire.

Firestore conservera les références des fichiers, et non les fichiers
image eux-mêmes.

## 14. Architecture technique

  Élément                 Technologie
  ----------------------- -------------------------------
  Application mobile      Vue.js 3
  Langage                 TypeScript
  Interface               Ionic Vue
  Intégration Android     Capacitor
  IDE frontend            Visual Studio Code
  IDE et outils Android   Android Studio et Android SDK
  Authentification        Firebase Authentication
  Base de données         Cloud Firestore
  Backend personnalisé    Firebase Cloud Functions
  Langage backend         TypeScript
  Stockage des images     Firebase Storage
  Notifications push      Firebase Cloud Messaging
  Catalogue de films      API TMDB

Android Studio sera utilisé pour ouvrir et configurer le projet Android
généré par Capacitor, tester l'application sur émulateur ou appareil
physique et générer l'APK. Le développement quotidien de l'interface
peut être réalisé dans VS Code et testé dans un navigateur.

## 15. Fonctionnalités hors périmètre de la première version

Les fonctionnalités suivantes ne sont pas prévues dans la V1 : - Likes
et réactions. - Commentaires. - Messagerie privée. - Groupes de
discussion. - Classements des films. - Recommandations personnalisées. -
Système complet d'administration et de modération.

Le signalement des utilisateurs et des expériences est reporté à une
version ultérieure.

## 16. Livrable

Le livrable final est un fichier Android installable :

`MovieBlog.apk`

Le projet devra également disposer de son code source frontend et de ses
fonctions Cloud Functions afin de permettre la maintenance et le
déploiement du backend.

## 17. Critères de validation

Le projet sera considéré comme fonctionnel lorsque les points suivants
seront vérifiés :

1.  Un utilisateur peut créer un compte, vérifier son email et se
    connecter.
2.  L'application affiche une liste d'expériences.
3.  L'utilisateur peut ouvrir la fiche détaillée d'une expérience.
4.  Un utilisateur vérifié peut publier une expérience avec une note et
    une description.
5.  Une image facultative peut être téléversée dans Firebase Storage.
6.  Les données de publication sont validées et enregistrées par une
    Cloud Function dans Firestore.
7.  Un utilisateur peut modifier ou supprimer uniquement ses propres
    expériences.
8.  Les utilisateurs peuvent se suivre et se désabonner.
9.  Une notification est envoyée aux abonnés concernés lorsqu'une
    nouvelle expérience est publiée, selon leurs préférences.
10. L'APK peut être installé et exécuté sur un appareil Android
    compatible.

------------------------------------------------------------------------

**Fin du cahier des charges --- MovieBlog**
