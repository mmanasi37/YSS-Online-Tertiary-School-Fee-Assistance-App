# YSS District — Tertiary Fee Assistance Portal

## Running with Docker (recommended)

```bash
# 1. Copy backend env (edit JWT_SECRET before production!)
cp backend/.env.example backend/.env

# 2. Build and start both containers
docker compose up --build -d

# 3. Seed the database (first run only — creates admin + LLGs)
docker compose exec backend node src/database/seed.js

# 4. Open the app
#    http://localhost
#    Admin login:  admin@yss.pg  /  Admin@2025!
```

## Running locally (development)

```bash
# Backend
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev        # http://localhost:5000

# Frontend (new terminal)
cd frontend
npm install
npm run dev        # http://localhost:5173
```

## User Roles

| Role            | Default access              |
|-----------------|-----------------------------|
| `student`       | Register/apply/track        |
| `llg_president` | Endorse/reject for their LLG |
| `admin`         | Full DDA dashboard          |

LLG President accounts are created by the admin via **Admin → LLG Accounts** tab.

## Tech Stack
- **Frontend**: React 18 + Vite + Tailwind CSS (dark/light-blue gradient)
- **Backend**: Node.js / Express
- **Database**: SQLite via better-sqlite3 (lightweight, zero config)
- **Container**: Docker + nginx (multi-stage build)
