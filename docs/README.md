# Medical Appointment — Documentation

Plateforme de gestion de rendez-vous médicaux composée de trois parties indépendantes : une base de données PostgreSQL, une API REST FastAPI et une interface React/TypeScript.

---

## Architecture

```
TEST_TECHNIQUE/
├── db/          # PostgreSQL 15 + migrations SQL
├── backend/     # API REST FastAPI (Python 3.12)
├── frontend/    # Interface React 19 + TypeScript + Vite
└── docs/        # Documentation (ERD, diagrammes de flux)
```

Chaque partie dispose de son propre `compose.yml`. Elles communiquent via un réseau Docker partagé nommé `medical_network`.

---

## Prérequis

- Docker & Docker Compose
- Node.js 20+ et npm (pour le frontend en mode développement local)
- Python 3.12+ (pour le backend en mode développement local)

---

## Démarrage rapide (tout en Docker)

### 1. Créer le réseau Docker partagé

```bash
docker network create medical_network
```

### 2. Base de données

```bash
cd db
cp .env.example .env   # ajuster les variables si besoin
docker compose up -d
```

Accès Adminer (interface web DB) : [http://localhost:8080](http://localhost:8080)

### 3. Backend

```bash
cd backend
cp .env.example .env   # renseigner SECRET_KEY, DATABASE_URL, etc.
docker compose up -d
```

API disponible sur : [http://localhost:8000](http://localhost:8000)
Documentation interactive : [http://localhost:8000/docs](http://localhost:8000/docs)

### 4. Frontend

```bash
cd frontend
cp .env.example .env   # VITE_API_BASE_URL=http://localhost:8000
docker compose up -d
```

Interface disponible sur : [http://localhost:5173](http://localhost:5173)

---

## Développement local (sans Docker)

### Base de données

```bash
cd db
cp .env.example .env
docker compose up -d   # seul le service DB reste conteneurisé
```

### Backend

```bash
cd backend
cp .env.example .env
# Adapter POSTGRES_HOST=localhost dans .env

python -m venv .venv
source .venv/bin/activate        # Windows : .venv\Scripts\activate
pip install -r requirements.txt

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend
cp .env.example .env   # VITE_API_BASE_URL=http://localhost:8000

npm install
npm run dev
```

---

## Variables d'environnement

### `db/.env`

| Variable            | Valeur par défaut | Description              |
|---------------------|-------------------|--------------------------|
| `POSTGRES_DB`       | `medical_app`     | Nom de la base           |
| `POSTGRES_USER`     | `medical_user`    | Utilisateur PostgreSQL   |
| `POSTGRES_PASSWORD` | `medical_pass`    | Mot de passe             |

### `backend/.env`

| Variable                      | Valeur par défaut                        | Description                     |
|-------------------------------|------------------------------------------|---------------------------------|
| `DATABASE_URL`                | `postgresql+asyncpg://...@db:5432/...`   | URL de connexion asyncpg        |
| `SECRET_KEY`                  | *(à changer)*                            | Clé de signature JWT            |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60`                                     | Durée de vie du token           |
| `CORS_ORIGINS`                | `http://localhost:5173`                  | Origines autorisées             |
| `ENVIRONMENT`                 | `development`                            | Environnement d'exécution       |

### `frontend/.env`

| Variable             | Valeur par défaut         | Description           |
|----------------------|---------------------------|-----------------------|
| `VITE_API_BASE_URL`  | `http://localhost:8000`   | URL de l'API backend  |

---

## Tests

### Backend

```bash
cd backend
source .venv/bin/activate
pytest test/ -v
```

---

## Commandes utiles

```bash
# Arrêter tous les services
docker compose -f db/compose.yml down
docker compose -f backend/compose.yml down
docker compose -f frontend/compose.yml down

# Voir les logs d'un service
docker logs medical_backend -f
docker logs medical_db -f
docker logs medical_frontend -f

# Supprimer les données de la base (volume)
docker compose -f db/compose.yml down -v
```

---

## Ressources

- [ERD (schéma de la base)](medical_appointment_erd_dark.html)
- [Diagramme de flux des requêtes](request_flow_swimlanes_dark.html)
- API Swagger UI : [http://localhost:8000/docs](http://localhost:8000/docs)
- API ReDoc : [http://localhost:8000/redoc](http://localhost:8000/redoc)
