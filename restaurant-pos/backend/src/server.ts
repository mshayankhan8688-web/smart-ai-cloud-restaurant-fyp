import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { isDatabaseConnected, connectDatabase } from './config/database.js';
import { ensureSeeded } from './scripts/seed.js';
import { isDevStoreMode, resetDevStoreStaff } from './store/devStore.js';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT ?? 5000);

const FRONTEND_URL = process.env.CORS_ORIGIN ?? 'http://localhost:3000';
const allowedOrigins = FRONTEND_URL.split(',').map((o) => o.trim()).filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        callback(null, true);
        return;
      }
      callback(null, allowedOrigins[0] ?? true);
    },
    credentials: true,
  })
);
app.use(express.json());

app.get('/', (_req, res) => {
  res.redirect(FRONTEND_URL);
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: isDatabaseConnected() ? 'ok' : 'starting',
    database: isDevStoreMode() ? 'memory' : isDatabaseConnected() ? 'connected' : 'disconnected',
  });
});

app.use('/api', apiRoutes);
app.use(errorHandler);

async function start() {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`API server running on 0.0.0.0:${PORT}`);
  });

  if (!isDevStoreMode()) {
    try {
      await connectDatabase();
      await ensureSeeded();
    } catch (err) {
      console.error('MongoDB failed — set USE_MEMORY_DB=true in backend/.env to run without MongoDB');
      console.error(err);
    }
  } else {
    await connectDatabase();
    resetDevStoreStaff();
    console.log('Dev store ready — default staff PINs loaded');
  }
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
