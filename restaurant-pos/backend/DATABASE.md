# MongoDB Database — Savory Bites POS

Complete MongoDB setup for the Restaurant POS application.

## Collections

| Collection | Description | Documents (seeded) |
|---|---|---|
| `menucategories` | Menu category definitions | 10 |
| `menuitems` | Food & beverage items | ~35 |
| `orders` | Customer orders with line items | 38 |
| `staff` | Staff members (PINs hashed) | 10 |
| `tables` | Restaurant tables | 15 |
| `inventoryitems` | Inventory stock | 22 |
| `salesrecords` | Daily sales analytics | 30 |
| `revenuebycategories` | Revenue breakdown by category | 9 |
| `topsellingitems` | Top selling menu items | 8 |
| `ordersbyhours` | Order volume by hour | 13 |
| `notifications` | System notifications | 5 |

## Quick Start

### 1. Start MongoDB (Docker)

```bash
cd restaurant-pos
docker compose up -d
```

### 2. Configure environment

```bash
cd backend
cp .env.example .env
```

### 3. Install dependencies & seed

```bash
npm install
npm run seed
```

### 4. Verify

```bash
npm run db:status
```

## Commands

| Command | Description |
|---|---|
| `npm run seed` | Seed database (skips if data exists) |
| `npm run seed:reset` | Clear all collections and re-seed |
| `npm run db:status` | Show collection counts and indexes |

## Connection String

```
mongodb://admin:savorybites123@localhost:27017/savory_bites?authSource=admin
```

## Default Login (after seed)

| Role | Email | PIN |
|---|---|---|
| Admin | admin@restaurant.com | 1234 |
| Manager | sarah@restaurant.com | 2345 |
| Server | mohamed@restaurant.com | 3456 |

> PINs are bcrypt-hashed in the database. Use the original PIN values for frontend mock login until the API is connected.

## Schema Location

Mongoose models: `backend/src/models/`

Frontend TypeScript types: `src/types/index.ts`

Seed data source: `src/data/*.ts`
