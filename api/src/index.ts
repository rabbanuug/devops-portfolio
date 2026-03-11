import express from 'express';
import cors from 'cors';
import path from 'path';
import { runMigrations } from './db/client';
import { redis } from './utils/redis';
import authRouter from './routes/auth';
import postsRouter from './routes/posts';
import experienceRouter from './routes/experience';
import certificationsRouter from './routes/certifications';

const app = express();
const PORT = parseInt(process.env.PORT || '3000');

app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// Serve uploaded blog cover images as static files
app.use('/uploads', express.static('/app/uploads'));

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

// Routes
app.use('/api/auth', authRouter);
app.use('/api/posts', postsRouter);
app.use('/api/experience', experienceRouter);
app.use('/api/certifications', certificationsRouter);

// 404
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

async function start() {
  try {
    await redis.connect();
    await runMigrations();
    app.listen(PORT, () => console.log(`[API] Listening on port ${PORT}`));
  } catch (err) {
    console.error('[API] Startup failed:', err);
    process.exit(1);
  }
}

start();
