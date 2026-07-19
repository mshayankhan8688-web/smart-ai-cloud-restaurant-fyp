# Deploy Guide — Vercel (frontend) + Railway (API)

Yeh project **2 services** chahta hai:

| Part | Kahan |
|------|--------|
| Website UI | **Vercel** |
| Backend API | **Railway** |

---

## Railway pe API (build fail fix)

Logs agar `No start command detected` / **Railpack** dikhayein, matlab Docker use nahi ho raha.

### Option A (recommended) — Root Directory empty / repo root

1. Railway → Settings → **Root Directory** = blank / `.`
2. Repo root pe `Dockerfile` + `railway.toml` already hain (force Docker)
3. Variables:

```
USE_MEMORY_DB=true
JWT_SECRET=change-this-long-secret
CORS_ORIGIN=https://YOUR-VERCEL-APP.vercel.app
```

4. Settings → Builder confirm / Redeploy latest commit

### Option B — Root Directory = `restaurant-pos`

1. Root Directory: `restaurant-pos`
2. Same variables as above
3. Redeploy (uses `restaurant-pos/Dockerfile`)

### Success check

```
https://YOUR-RAILWAY-URL.up.railway.app/api/health
```

---

## Vercel pe Website

1. Root Directory: `restaurant-pos`
2. Framework: Vite
3. Env var:

```
VITE_API_URL=https://YOUR-RAILWAY-URL.up.railway.app/api
```

4. Deploy → Railway pe `CORS_ORIGIN` = Vercel URL → Railway Redeploy

---

## Login

- Email: `admin@restaurant.com`
- Password: `1234`

---

## Agar phir fail ho

1. Logs mein **Dockerfile** / `docker build` dikhna chahiye — agar phir bhi **Railpack** dikhe to Settings → remove custom build command, ensure Dockerfile builder
2. Screenshot bhejo
