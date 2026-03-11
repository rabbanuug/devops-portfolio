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

  // FIX: SEC-004 — embed tokenVersion to invalidate active sessions if needed
  const tokenVersion = parseInt(process.env.TOKEN_VERSION || '1', 10);
  const token = jwt.sign(
    { admin: true, tokenVersion },
    process.env.JWT_SECRET || 'change-this-secret',
    { expiresIn: '8h' } // FIX: SEC-003 — Enforce 8 hour expiry
  );

  // FIX: SEC-001 — issue httpOnly cookie instead of returning raw token (XSS protection)
  res.cookie('admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
    path: '/',
  });

  res.json({ success: true, expiresIn: '8h' });
});

// FIX: SEC-001 — logout route to clear the cookie
router.post('/logout', (req: Request, res: Response) => {
  res.clearCookie('admin_token', { path: '/' });
  res.json({ success: true });
});

export default router;
