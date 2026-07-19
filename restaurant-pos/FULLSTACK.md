# Savory Bites — Full Stack Setup

Restaurant POS with **React frontend** + **Express API** + **MongoDB**.

## Architecture

```
React (Vite :5173)  →  /api proxy  →  Express (:5000)  →  MongoDB (:27017)
```

## Quick Start

### 1. Start MongoDB
```powershell
cd restaurant-pos
docker compose up -d
```

### 2. Install & seed database
```powershell
npm run db:install
npm run seed
```

### 3. Run full stack
```powershell
npm run dev:full
```

Open http://localhost:5173

**Login:** `admin@restaurant.com` / `1234` (PIN is used as password)

## Commands

| Command | Description |
|---|---|
| `npm run dev:full` | Start API + frontend together |
| `npm run api` | Backend only (port 5000) |
| `npm run dev` | Frontend only (port 5173) |
| `npm run seed` | Seed MongoDB |
| `npm run seed:reset` | Clear & re-seed |
| `npm run db:status` | Check DB collections |

## API Endpoints

| Group | Routes |
|---|---|
| Auth | `POST /api/auth/login`, `POST /api/auth/login/pin`, `GET /api/auth/me` |
| Menu | `GET/POST/PATCH/DELETE /api/menu/items`, `GET /api/menu/categories` |
| Orders | `GET/POST/PATCH /api/orders`, payment, cancel, item status |
| Tables | `GET/PATCH /api/tables` |
| Staff | `GET /api/staff` |
| Inventory | `GET /api/inventory`, `GET /api/inventory/low-stock` |
| Analytics | Dashboard, sales, revenue, top items, reports |
| Notifications | `GET /api/notifications`, mark read |

## Project Structure

```
restaurant-pos/
├── src/                 # React frontend
│   ├── api/             # API client
│   ├── pages/           # All pages (fetch from API)
│   └── store/           # Zustand (auth + orders)
├── backend/
│   ├── src/
│   │   ├── models/      # Mongoose schemas
│   │   ├── routes/      # Express routes
│   │   └── server.ts    # API entry point
│   └── mongo-init/      # DB init script
└── docker-compose.yml   # MongoDB container
```
