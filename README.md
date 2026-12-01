# MovieBlog

Application mobile hybride construite avec **Ionic Vue**, **Vue 3**, **TypeScript** et **Capacitor**, dans le cadre d'un projet pédagogique.

> Phase actuelle : **initialisation de l'architecture**. Aucune fonctionnalité métier ni intégration Firebase n'est encore développée.

## Prérequis

- Node.js ≥ 22.12
- npm
- Git
- Android Studio / SDK Android (uniquement pour compiler l'application native)

## Structure

```text
MovieBlog/
├── app/                     # Application Ionic Vue + Capacitor
│   ├── android/             # Projet Android généré par Capacitor
│   ├── public/
│   ├── src/
│   │   ├── assets/          # Ressources statiques
│   │   ├── components/      # Composants réutilisables
│   │   ├── views/           # Pages de l'application
│   │   ├── router/          # Configuration Vue Router
│   │   ├── services/        # Firebase, API REST, stockage
│   │   ├── composables/     # États partagés (Composition API)
│   │   ├── types/           # Interfaces et types TypeScript
│   │   ├── utils/           # Fonctions utilitaires
│   │   ├── theme/           # Variables CSS du thème Ionic
│   │   ├── App.vue
│   │   └── main.ts
│   ├── .env.example
│   ├── .gitignore
│   ├── capacitor.config.json
│   ├── index.html
│   ├── ionic.config.json
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── api/                     # Mini-backend Node.js natif (vide pour l'instant)
├── exercices/
├── .gitignore
└── README.md
```

Les dossiers métier vides ne contiennent pas de `.gitkeep` : ils seront ajoutés au dépôt lorsqu'ils recevront leur premier fichier.

## Installation

```bash
cd app
npm install
```

## Commandes utiles

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Vérification TypeScript + build de production dans `dist/` |
| `npm run preview` | Prévisualisation du build de production |
| `npx cap sync android` | Copie `dist/` et synchronise les plugins natifs |
| `npx cap open android` | Ouvre le projet Android dans Android Studio |

Après une modification du code web destinée au natif :

```bash
npm run build
npx cap sync android
```

## Versions

| Technologie | Version |
|---|---|
| Vue | 3.5.43 |
| Ionic Vue | 9.0.7 |
| Ionic Vue Router | 9.0.7 |
| Vue Router | 5.4.0 |
| TypeScript | 6.0.3 |
| Vite | 8.3.4 |
| vue-tsc | 3.3.13 |
| Ionicons | 8.1.0 |
| Capacitor | 8.5.3 |

> `@ionic/vue-router` est aligné sur Ionic 9.0.7 ; la version 5.4.0 du cahier des charges correspond à `vue-router`, qui est bien installé en 5.4.0.

## Alias `@/`

L'alias pointe vers `app/src/` et est configuré à deux endroits :

- `vite.config.ts` pour la résolution à l'exécution ;
- `tsconfig.json` (`paths`) pour la résolution TypeScript.

Exemple :

```ts
import HomePage from '@/views/HomePage.vue';
```

## Capacitor / Android

- `appId` : `com.movieblog.app`
- Nom affiché : `MovieBlog`
- Dossier web compilé : `dist`
- `app/android/app/google-services.json` est présent localement mais **ignoré par Git** (il contient des clés Firebase).
- Le `package_name` du fichier Firebase correspond à l'`applicationId` Android.

## Firebase

L'intégration du SDK Firebase sera réalisée dans une étape ultérieure :

- aucune clé n'est présente dans le code ;
- `.env.example` liste uniquement les noms de variables à renseigner ;
- une seule instance Firebase sera créée ;
- l'authentification e-mail / mot de passe sera gérée depuis l'application.

## Backend

Le dossier `api/` accueillera un mini-backend Node.js natif (modules `http` et `url`, sans dépendance externe). Il reste vide tant que ses routes ne sont pas définies.

## Prochaines étapes

1. Intégration Firebase Authentication.
2. Définition des types et services métier.
3. Création des vues et composants MovieBlog.
4. Mise en place progressive du mini-backend si nécessaire.
