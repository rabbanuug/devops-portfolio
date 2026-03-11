import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../db/client';
import { redis, CACHE_TTL, setCacheWithJitter } from '../utils/redis';
import { requireAuth } from '../middleware/auth';
import { optimizeImage } from '../utils/image';

const router = Router();

// Multer: UUID-named uploads stored in /app/uploads
const storage = multer.diskStorage({
  destination: '/app/uploads',
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  },
});

// GET /api/projects (public + cached)
router.get('/', async (_req: Request, res: Response) => {
  const cacheKey = 'projects:list';
  const cached = await redis.get(cacheKey);
  if (cached) return res.json(JSON.parse(cached));

  const { rows } = await pool.query(
    'SELECT * FROM projects ORDER BY sort_order ASC'
  );
  await setCacheWithJitter(cacheKey, CACHE_TTL.EXPERIENCE, JSON.stringify(rows));
  res.json(rows);
});

// POST /api/projects (admin: add project)
router.post('/', requireAuth, upload.single('cover_image'), async (req: Request, res: Response) => {
  const { title, description, github_url, demo_url, tags, sort_order } = req.body;
  let cover_image = req.file?.filename || null;
  if (cover_image) {
    cover_image = await optimizeImage(cover_image);
  }

  const tagsArr = typeof tags === 'string' ? JSON.parse(tags) : (tags || []);

  const { rows } = await pool.query(
    `INSERT INTO projects (title, description, cover_image, github_url, demo_url, tags, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [title, description, cover_image, github_url, demo_url, tagsArr, sort_order ?? 0]
  );
  
  await redis.del('projects:list');
  res.status(201).json(rows[0]);
});

// PUT /api/projects/:id (admin: update project)
router.put('/:id', requireAuth, upload.single('cover_image'), async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, description, github_url, demo_url, tags, sort_order } = req.body;
  const tagsArr = typeof tags === 'string' ? JSON.parse(tags) : (tags || []);

  const existing = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);
  if (!existing.rows.length) return res.status(404).json({ error: 'Project not found' });

  let cover_image = req.file?.filename || existing.rows[0].cover_image;
  if (req.file) {
    cover_image = await optimizeImage(req.file.filename);
  }

  const { rows } = await pool.query(
    `UPDATE projects SET
       title=$1, description=$2, cover_image=$3, github_url=$4,
       demo_url=$5, tags=$6, sort_order=$7
     WHERE id=$8 RETURNING *`,
    [title, description, cover_image, github_url, demo_url, tagsArr, sort_order ?? 0, id]
  );

  await redis.del('projects:list');
  res.json(rows[0]);
});

// DELETE /api/projects/:id (admin)
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  await pool.query('DELETE FROM projects WHERE id = $1', [id]);
  await redis.del('projects:list');
  res.json({ success: true });
});

export default router;
