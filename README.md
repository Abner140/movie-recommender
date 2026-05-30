# movie-recommender

Projet de recommandation de films avec backend Express et frontend React/Vite.

## Structure du projet

- `backend/` : serveur Node.js/Express, routes API, services de recommandation
- `frontend/` : application React + Vite
- `backend/data/` : fichiers de données utilisés par le système de recommandation

## Installation

Installe les dépendances pour chaque partie :

```bash
cd backend
npm install
cd ../frontend
npm install
```

## Lancer le projet

### Backend

```bash
cd backend
npm start
```

### Frontend

```bash
cd frontend
npm run dev
```

## API principale

- `POST /api/signup` : création de compte
- `POST /api/login` : connexion
- `GET /api/fetch-user` : récupérer les informations utilisateur
- `POST /api/logout` : déconnexion
- `GET /api/recommendations/similar/:tmdbId` : obtenir des films similaires

## Services

- `backend/services/recommendationData.js` : chargement et accès aux données de recommandation
- `backend/services/recommendationService.js` : logique de calcul des similarités

## Licence

Ce projet est sous licence MIT.
