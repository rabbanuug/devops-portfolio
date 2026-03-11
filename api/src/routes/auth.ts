import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { redis } from '../utils/redis';

const router = Router();

// Rate limiting via Redis — max 5 attempts per IP per minute
async function checkRateLimit(ip: string): Promise<boolean> {
  const key = `ratelimit:login:${ip}`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, 60);
  return count <= 5;
}

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const ip = req.ip || 'unknown';

  const allowed = await checkRateLimit(ip);
  if (!allowed) {
    return res.status(429).json({ error: 'Too many login attempts. Try again in a minute.' });
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'changeme';

  if (email !== adminEmail || password !== adminPassword) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { admin: true },
    process.env.JWT_SECRET || 'change-this-secret',
    { expiresIn: '24h' }
  );

  res.json({ token, expiresIn: '24h' });
});

export default router;
