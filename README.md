
# Framework Node.js

## Présentation

Projet de création d'un framework HTTP Node.js
développé en TypeScript, sans framework externe.

Le framework est utilisé par une API métier
de carnet de voyage partagé.

## Architecture

- packages/framework : framework HTTP réutilisable.
- apps/api : application métier.

## Technologies

- Node.js
- TypeScript
- PostgreSQL
- Vitest
- Rolldown
- tsx
- Docker

## Installation

npm install

## Développement

npm run dev

## Vérification TypeScript

npm run typecheck

## Tests

npm run test

## Répartition du travail

### Développeur 1

- Configuration et Kernel
- Routage
- Versionnement
- Moteur de middlewares
- Gestion des carnets

### Développeur 2

- Validation
- Query Builder
- Sécurité et authentification
- Middlewares obligatoires
- Upload et service de fichiers
- Gestion des utilisateurs
- Gestion des étapes et commentaires
- Déploiement

## État du projet

Projet en cours de développement.
