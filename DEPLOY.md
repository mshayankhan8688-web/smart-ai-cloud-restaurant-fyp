# Deploy Guide — Vercel (frontend) + Railway (API)

Yeh project **2 services** chahta hai:

| Part | Kahan |
|------|--------|
| Website UI | **Vercel** |
| Backend API | **Railway** |

---

## Railway pe API (build fail fix)

### Settings (bahut zaroori)

1. Railway project → apni **service** → **Settings**
2. **Root Directory** set karo:
   ```
   restaurant-pos
   ```
   (sirf `backend` mat rakho — seed data parent folder se aati hai)
3. Builder: **Dockerfile** (`railway.toml` already set hai)
4. **Variables** tab mein add karo:

```
USE_MEMORY_DB=true
JWT_SECRET=change-this-long-secret
CORS_ORIGIN=https://YOUR-VERCEL-APP.vercel.app
```

5. **Redeploy** / **Deploy**

### Success check

Public URL open karo:
```
https://YOUR-RAILWAY-URL.up.railway.app/api/health
```

Response mein `"status":"ok"` / memory database dikhna chahiye.

---

## Vercel pe Website

1. Root Directory: `restaurant-pos`
2. Framework: Vite
3. Env var:

```
VITE_API_URL=https://YOUR-RAILWAY-URL.up.railway.app/api
```

4. Deploy → phir Railway pe `CORS_ORIGIN` = Vercel URL update → Railway Redeploy

---

## Login

- Email: `admin@restaurant.com`
- Password: `1234`

---

## Agar phir fail ho

1. Railway → Deployments → **View logs**
2. Screenshot / last 30 lines bhejo
3. Confirm Root Directory = `restaurant-pos` (not repo root `./`)
