# Deploy Guide — Vercel + Render

Yeh project **3 parts** ka hai:

| Part | Technology | Deploy kahan |
|------|------------|--------------|
| Website (UI) | React + Vite | **Vercel** |
| API (login, orders, POS) | Express | **Render** (ya Railway) |
| AI Chat / Forecast | Django (optional) | Render (baad mein) |

> Vercel pe sirf frontend perfectly chalta hai. Pora website (login, POS, dashboard) ke liye API bhi online hona zaroori hai.

---

## Step 1 — API pehle deploy karo (Render)

1. Open [https://render.com](https://render.com) → Sign up with GitHub  
2. **New → Web Service** → select repo `smart-ai-cloud-restaurant-fyp`  
3. Settings:

| Setting | Value |
|---------|--------|
| Root Directory | `restaurant-pos/backend` |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm run start` |
| Instance | Free |

4. **Environment Variables** add karo:

```
USE_MEMORY_DB=true
PORT=10000
CORS_ORIGIN=https://YOUR-VERCEL-URL.vercel.app
JWT_SECRET=change-this-to-a-long-random-secret
```

5. Deploy → copy API URL, e.g.  
   `https://smart-ai-restaurant-api.onrender.com`

Health check: `https://YOUR-API.onrender.com/api/health`

---

## Step 2 — Website Vercel pe deploy

1. Open [https://vercel.com](https://vercel.com) → **Add New Project**  
2. Import GitHub repo: `mshayankhan8688-web/smart-ai-cloud-restaurant-fyp`  
3. Configure:

| Setting | Value |
|---------|--------|
| Framework Preset | Vite |
| Root Directory | `restaurant-pos` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

4. **Environment Variables**:

```
VITE_API_URL=https://YOUR-API.onrender.com/api
```

> `/api` end pe zaroori hai.

5. **Deploy**

6. Vercel URL milne ke baad Render pe `CORS_ORIGIN` update karo usi URL se, phir Render redeploy.

---

## Step 3 — Test

1. Vercel URL kholo  
2. Staff Login: `admin@restaurant.com` / `1234`  
3. POS se order try karo  

---

## Common issues

| Problem | Fix |
|---------|-----|
| Login fail / Cannot reach API | `VITE_API_URL` wrong — must end with `/api` |
| CORS error | Render `CORS_ORIGIN` = exact Vercel URL (no trailing slash) |
| Render sleep (free) | Pehli request 30–60s slow ho sakti hai |
| AI Chat / Forecast offline | Optional Django service baad mein; core POS uske bina chalta hai |

---

## Local vs Production

- Local: `npm run dev` → http://localhost:3000  
- Production: Vercel (UI) + Render (API)
