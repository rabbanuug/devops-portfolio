import { Router, Request, Response } from 'express';
import { pool } from '../db/client';
import { requireAuth } from '../middleware/auth';
import { redis, CACHE_TTL, setCacheWithJitter } from '../utils/redis';

const router = Router();

// GET /api/certifications (public)
router.get('/', async (_req: Request, res: Response) => {
  const cacheKey = 'certifications:list';
  const cached = await redis.get(cacheKey);
  if (cached) return res.json(JSON.parse(cached));

  const { rows } = await pool.query(
    'SELECT * FROM certifications ORDER BY sort_order ASC'
  );

  await setCacheWithJitter(cacheKey, CACHE_TTL.CERTIFICATIONS, JSON.stringify(rows));
  res.json(rows);
});

// POST /api/certifications (admin)
router.post('/', requireAuth, async (req: Request, res: Response) => {
  const { name, issuer, year, badge_key, sort_order } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO certifications (name, issuer, year, badge_key, sort_order)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [name, issuer, year, badge_key, sort_order ?? 0]
  );
  await redis.del('certifications:list');
  res.status(201).json(rows[0]);
});

// PUT /api/certifications/:id (admin)
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  const { name, issuer, year, badge_key, sort_order } = req.body;
  const { rows } = await pool.query(
    `UPDATE certifications SET name=$1, issuer=$2, year=$3, badge_key=$4, sort_order=$5
     WHERE id=$6 RETURNING *`,
    [name, issuer, year, badge_key, sort_order, req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  await redis.del('certifications:list');
  res.json(rows[0]);
});

// DELETE /api/certifications/:id (admin)
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  await pool.query('DELETE FROM certifications WHERE id = $1', [req.params.id]);
  await redis.del('certifications:list');
  res.json({ success: true });
});

export default router;
