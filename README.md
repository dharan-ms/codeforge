# CodeForge — Online Compiler Platform

A production-ready full-stack online compiler supporting 14 languages with Docker-sandboxed execution, real-time output via Socket.IO, snippet saving, and shareable links.

## Features
- 14 Languages: Python, JS, TS, C, C++, Java, Go, Rust, C#, PHP, Ruby, Kotlin, Swift, Bash
- Docker-isolated execution (network off, memory/CPU/time limited)
- Real-time job status via Socket.IO
- JWT auth + guest mode
- Save, share, pin snippets
- Monaco Editor with syntax highlighting
- BullMQ + Redis job queue
- Full run history

## Quick Start (Local Development)

### Prerequisites
- Docker + Docker Compose v2
- Node.js 20+
- npm

### 1) Configure env
```bash
cp .env.example .env
# set JWT_SECRET to a strong value
```

### 2) Start infrastructure
```bash
npm run infra:up
```

This project maps container ports to host `5433` (Postgres) and `6380` (Redis) to avoid clashing with existing local services.

Then initialize DB in one shot:
```bash
npm run bootstrap
```

If Docker is not installed, `npm run infra:up` will print a clear message and stop.

### 3) Install dependencies
```bash
cd server && npm install
cd ../worker && npm install
cd ../client && npm install
```

Or from project root:
```bash
npm run setup
```

### 4) Initialize database schema
```bash
cd server
npx prisma db push
npm run db:seed
```

> Note: the API also auto-seeds languages on startup if the `Language` table is empty.

### 5) Build language runtime images (first time only)
```bash
bash docker/build-images.sh
```

### 6) Run services
```bash
# Terminal 1 — API server
cd server && npm run dev

# Terminal 2 — Worker
cd worker && npm run dev

# Terminal 3 — Frontend
cd client && npm run dev
```

Or from project root, run all three together:
```bash
npm run dev:all
```

App: http://localhost:3000  
API: http://localhost:4000

## Full Docker (containerized app)
```bash
docker compose up --build
```

## Tech Stack
| Layer | Tech |
|-------|------|
| Frontend | React 18, TypeScript, Vite, Tailwind, Monaco Editor |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Queue | Redis + BullMQ |
| Sandbox | Docker containers |
| Realtime | Socket.IO |

## Security
- Code runs inside isolated Docker containers
- `--network none` — no internet access
- `--memory 128m` — memory cap
- `--cpus 0.5` — CPU cap
- 10 second timeout enforced
- stdout/stderr capped at 100KB
- Runs as `nobody` user (non-root)
- Rate limited: 10 executions/minute per IP
