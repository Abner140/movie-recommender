 # MOVIEHUB — Moteur de recommandation scalable (Big Data)

## Description

Moteur de recommandation scalable conçu pour traiter de larges jeux de données et fournir des recommandations de films via une API REST. Le projet combine un pipeline Big Data (Hadoop + PySpark MLlib) pour entraîner un modèle ALS distribué et une application web (frontend React/Vite + backend Node.js/Express) pour exposer et consommer les recommandations.

**Type :** Recommandation + Spark ML

**Dataset :** https://grouplens.org/datasets/movielens/

**Technos :** PySpark (MLlib), Hadoop, Node.js, Express, MongoDB, React, Vite, Docker, Nginx

**Application :** Web app (Netflix-like)

**Attendu :**

- ALS distribué entraîné avec PySpark MLlib
- API de recommandation REST (`/api/recommendations/...`)
- Interface utilisateur moderne pour consulter les recommandations

---

## Structure du dépôt

- `backend/` : serveur Node.js/Express, routes API, services de recommandation
- `backend/data/` : ressources statiques utilisées par le service de recommandation (factors, mappings)
- `frontend/` : application React + Vite (UI)
- `docker/` : définitions `docker-compose.yml` pour le déploiement local (backend, frontend, mongodb, hadoop, spark)

---

## Installation

Prérequis : `git`, `Docker` (ou Node.js + npm si exécution sans Docker), accès Internet pour télécharger les images et les dépendances.

1. Cloner le dépôt :

```bash
git clone <repo-url>
cd <repo-folder>
```

2. (Optionnel, sans Docker) installer les dépendances :

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

## Exécution

### Avec Docker (recommandé pour reproduire l'environnement Big Data)

Depuis le dossier `docker` du projet :

```bash
cd docker
docker compose up --build
```

Services exposés par défaut :

- Frontend : `http://localhost:5173`
- Backend API : `http://localhost:5000` (ex. `GET /api/recommendations/similar/:tmdbId`)
- MongoDB : `mongodb://localhost:27017`
- Hadoop NameNode UI : `http://localhost:9870`
- YARN ResourceManager UI : `http://localhost:8088`
- Spark UI : `http://localhost:4040`

Conseil : la première construction télécharge les images et peut prendre du temps.

### Sans Docker (développement)

Ouvrir deux shells :

Backend :

```bash
cd backend
npm start
```

Frontend :

```bash
cd frontend
npm run dev
```

---

## Architecture

1. Pipeline Big Data (offline)

- Données brutes MovieLens ingérées sur HDFS
- Prétraitement et construction des matrices utilisateur/item avec PySpark
- Entraînement ALS distribué via `pyspark.ml.recommendation.ALS`
- Export des vecteurs de facteurs (`item_factors_final.csv`) et mapping MovieLens↔TMDB

2. Service de recommandation (online)

- Le backend Node.js charge les vecteurs de facteurs en mémoire au démarrage
- `recommendationService` calcule similarités (cosine) entre vecteurs pour produire des recommandations
- Route API : `GET /api/recommendations/similar/:tmdbId` retourne les TMDB IDs recommandés

3. Interface utilisateur

- Frontend React consomme l'API et affiche les recommandations
- Comportement : priorité aux recommandations issues du modèle ALS, fallback sur recommandations TMDB si absence de données

Diagramme simplifié :

- MovieLens data -> HDFS -> PySpark (ALS) -> item_factors.csv -> Backend -> Frontend

```mermaid
flowchart LR
	subgraph Offline[Pipeline offline]
		ML[MovieLens data] --> HDFS[HDFS]
		HDFS --> PySpark[PySpark (ALS training)]
		PySpark --> Items[item_factors_final.csv]
	end

	subgraph Online[Service online]
		Items --> Backend[Backend Node.js / Express]
		Backend --> Mongo[MongoDB (users, sessions, metadata)]
		Backend --> TMDB[TMDB API (metadata & fallback)]
		Backend --> Frontend[Frontend React / Vite]
		Frontend --> User[Utilisateur]
	end

	style Offline fill:#f9f,stroke:#333,stroke-width:1px
	style Online fill:#9f9,stroke:#333,stroke-width:1px

	%%  fallback lorsque le modèle n'a pas la donnée
	Backend -.->|fallback| TMDB
```

---

## Déploiement (externe)

L'application peut être déployée sur n'importe quel fournisseur supportant Docker. Exemple de déploiement public utilisé : https://movie-recommender-2-bh4w.onrender.com

---

## API clés et configuration

- TMDB API key : utilisée par le frontend/backend pour récupérer métadonnées (mettre la clé dans les variables d'environnement ou `.env` du frontend)
- Backend : variables dans `backend/.env` (`MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`)
- Frontend : `VITE_API_URL` pour pointer vers l'API backend

Exemples :

```env
# backend/.env
MONGO_URI=mongodb://mongodb:27017/moviehub
JWT_SECRET=ma_super_secret
CLIENT_URL=http://localhost:5173

# frontend/.env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_GENAI_API_KEY=...
```

---

## Tests rapides

- Vérifier backend ouvert : `curl http://localhost:5000/api/recommendations/similar/862?limit=5`
- Vérifier frontend : ouvrir `http://localhost:5173` et naviguer vers une page film

---

## Contribution & Licence

- Contribuer : fork → branch → PR. Ajouter tests et documentation pour tout changement majeur.
- Licence : MIT

---


