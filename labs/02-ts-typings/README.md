# Lab 02 — Typage TypeScript

Objectif : modéliser le domaine MovieBlog avec des types précis, puis vérifier
le comportement à l'exécution.

## Consignes

1. Lis et complète les `TODO` de `index.ts`.
2. Lance `npm run labs:02` (Node 22+ : suppression des types à la volée).
3. Vérifie les types avec `npm run types` une fois le projet frontend installé.

## Notions

- `interface` vs `type`
- unions discriminées (`status`)
- génériques (`Paginated<T>`)
- garde de type (`isFilm`)
- utilitaires `Pick`, `Omit`, `Readonly`

> Remarque : Node supprime les types sans les vérifier. C'est `tsc` / `vue-tsc`
> qui valide réellement la sûreté du typage.
