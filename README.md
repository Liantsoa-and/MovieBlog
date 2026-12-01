# MovieBlog

Projet hybride `mon-projet-hybride` : application Ionic + Vue 3 + TypeScript +
Capacitor, adossée à une API Node.js minimaliste (sans dépendance) et à des
fiches d'exercices progressifs.

## Arborescence

```text
.
├── app/                      # Frontend Ionic + Vue 3 + TypeScript + Capacitor
│   ├── android/              # Projet natif Android (à générer avec Capacitor)
│   ├── ios/                  # Projet natif iOS (à générer avec Capacitor)
│   ├── public/               # Assets statiques servis tels quels
│   ├── src/
│   │   ├── composables/      # État partagé réactif
│   │   ├── router/           # Routes + chargement paresseux
│   │   ├── services/         # Accès HTTP / stockage / adaptateurs
│   │   ├── theme/            # Variables Ionic, thèmes, mode sombre
│   │   ├── types/            # Contrats TypeScript
│   │   ├── utils/            # Fonctions pures
│   │   ├── views/            # Écrans de l'application
│   │   ├── App.vue
│   │   └── main.ts
│   ├── capacitor.config.json
│   ├── index.html
│   ├── tsconfig.json
│   └── vite.config.ts
├── api/                      # Backend Node.js natif (http, aucune dépendance)
│   ├── data/                 # Données mockées en mémoire
│   ├── routes/               # Handlers /items et /orders
│   ├── middleware/           # CORS, latence simulée, versionnage
│   └── server.mjs            # Point d'entrée (+ flag --v2)
├── labs/                     # Exercices progressifs
│   ├── 01-js-bases/
│   └── 02-ts-typings/
├── .env.example
├── .gitignore
└── package.json
```

## Démarrage

```bash
npm install
cp .env.example .env   # facultatif : des valeurs par défaut sont prévues

# Terminal 1 — API sur http://localhost:3000
npm run dev:api

# Terminal 2 — front sur http://localhost:5173
npm run dev
```

## Scripts

| Script              | Rôle                                             |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Serveur Vite (frontend Ionic/Vue)                |
| `npm run dev:api`   | API Node en mode watch                           |
| `npm run api:v2`    | API forcée en version 2                          |
| `npm run build`     | Vérification des types + build de production     |
| `npm run types`     | `vue-tsc --noEmit`                               |
| `npm run labs:01`   | Exercices JavaScript                             |
| `npm run labs:02`   | Exercices TypeScript (via `tsx`)                 |

## API

- `GET /items` et `GET /items/:id`
- `GET /orders` et `GET /orders/:id`
- `GET /health`

Chaque réponse a la forme `{ data, meta }`. La version se choisit avec
`--v2`, l'en-tête `X-API-Version: 2` ou `?version=2`. La latence est pilotée par
`LATENCE_MS`.

## Capacitor

Le `webDir` vaut `dist` (relatif à `app/`). Après un build :

```bash
cd app
npx cap add android   # une seule fois
npx cap sync
npx cap open android
```
