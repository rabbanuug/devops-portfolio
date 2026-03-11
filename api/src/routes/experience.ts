import { Router, Request, Response } from 'express';
import { pool } from '../db/client';
import { redis, CACHE_TTL, setCacheWithJitter } from '../utils/redis';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET /api/experience (public + cached)
router.get('/', async (_req: Request, res: Response) => {
  const cacheKey = 'experience:list';
  const cached = await redis.get(cacheKey);
  if (cached) return res.json(JSON.parse(cached));

  const { rows } = await pool.query(
    'SELECT * FROM experience ORDER BY sort_order ASC'
  );
  await setCacheWithJitter(cacheKey, CACHE_TTL.EXPERIENCE, JSON.stringify(rows));
  res.json(rows);
});

// PUT /api/experience/:id (admin: update one entry)
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { company, role, period, description, achievements, technologies, sort_order } = req.body;

  const { rows } = await pool.query(
    `UPDATE experience SET
       company=$1, role=$2, period=$3, description=$4,
       achievements=$5, technologies=$6, sort_order=$7
     WHERE id=$8 RETURNING *`,
    [company, role, period, description, achievements, technologies, sort_order ?? 0, id]
  );
  if (!rows.length) return res.status(404).json({ error: 'Not found' });

  await redis.del('experience:list');
  res.json(rows[0]);
});

// POST /api/experience (admin: add entry)
router.post('/', requireAuth, async (req: Request, res: Response) => {
  const { company, role, period, description, achievements, technologies, sort_order } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO experience (company, role, period, description, achievements, technologies, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (company, role, period) DO NOTHING
     RETURNING *`,
    [company, role, period, description, achievements || [], technologies || [], sort_order ?? 0]
  );
  
  if (!rows.length) {
    return res.status(409).json({ error: 'Experience entry already exists' });
  }
  
  await redis.del('experience:list');
  res.status(201).json(rows[0]);
});

// DELETE /api/experience/:id (admin)
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  await pool.query('DELETE FROM experience WHERE id = $1', [req.params.id]);
  await redis.del('experience:list');
  res.json({ success: true });
});

export default router;
