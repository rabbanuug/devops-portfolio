import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../db/client';
import { redis, CACHE_TTL, invalidatePostsCache, setCacheWithJitter } from '../utils/redis';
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

// Calculate read time (words / 200 wpm)
function calcReadTime(body: string) {
  return Math.max(1, Math.ceil(body.split(/\s+/).length / 200));
}

// GET /api/posts?type=blog|runbook&visibility=public (public only without auth)
router.get('/', async (req: Request, res: Response) => {
  const type = req.query.type as string || 'blog';
  const cacheKey = `posts:list:${type}`;

  const cached = await redis.get(cacheKey);
  if (cached) return res.json(JSON.parse(cached));

  const { rows } = await pool.query(
    `SELECT id, title, slug, excerpt, cover_image, tags, type, visibility, read_time, created_at, updated_at
     FROM posts WHERE type = $1 AND visibility = 'public'
     ORDER BY created_at DESC`,
    [type]
  );

  await setCacheWithJitter(cacheKey, CACHE_TTL.POSTS_LIST, JSON.stringify(rows));
  res.json(rows);
});

// GET /api/posts/all (admin: all posts including hidden)
router.get('/all', requireAuth, async (req: Request, res: Response) => {
  const type = req.query.type as string || 'blog';
  const { rows } = await pool.query(
    `SELECT id, title, slug, excerpt, cover_image, tags, type, visibility, read_time, created_at, updated_at
     FROM posts WHERE type = $1 ORDER BY created_at DESC`,
    [type]
  );
  res.json(rows);
});

// GET /api/posts/:slug (single post by slug)
router.get('/:slug', async (req: Request, res: Response) => {
  const { slug } = req.params;
  const cacheKey = `posts:slug:${slug}`;

  const cached = await redis.get(cacheKey);
  if (cached) return res.json(JSON.parse(cached));

  const { rows } = await pool.query(
    `SELECT * FROM posts WHERE slug = $1 AND visibility = 'public'`,
    [slug]
  );

  if (!rows.length) return res.status(404).json({ error: 'Post not found' });

  await setCacheWithJitter(cacheKey, CACHE_TTL.POST_DETAIL, JSON.stringify(rows[0]));
  res.json(rows[0]);
});

// POST /api/posts/preview (admin preview, structurally mirrors full object)
router.post('/preview', requireAuth, async (req: Request, res: Response) => {
  const { title, body, type } = req.body;

  if (!body) {
    return res.status(400).json({ error: 'body is required' });
  }

  // Return structured preview data
  res.json({
    title: title || 'Untitled',
    body,
    type,
    preview: true,
  });
});

// POST /api/posts (admin: create post)
router.post('/', requireAuth, upload.single('cover_image'), async (req: Request, res: Response) => {
  const { title, slug, excerpt, body, tags, type = 'blog', visibility = 'public' } = req.body;
  let cover_image = req.file?.filename || null;
  if (cover_image) {
    cover_image = await optimizeImage(cover_image);
  }

  const read_time = calcReadTime(body || '');
  const tagsArr = typeof tags === 'string' ? JSON.parse(tags) : (tags || []);

  const { rows } = await pool.query(
    `INSERT INTO posts (title, slug, excerpt, body, cover_image, tags, type, visibility, read_time)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [title, slug, excerpt, body, cover_image, tagsArr, type, visibility, read_time]
  );

  await invalidatePostsCache();
  res.status(201).json(rows[0]);
});

// PUT /api/posts/:id (admin: update post)
router.put('/:id', requireAuth, upload.single('cover_image'), async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, slug, excerpt, body, tags, type, visibility } = req.body;
  const tagsArr = typeof tags === 'string' ? JSON.parse(tags) : (tags || []);
  const read_time = body ? calcReadTime(body) : undefined;

  const existing = await pool.query('SELECT * FROM posts WHERE id = $1', [id]);
  if (!existing.rows.length) return res.status(404).json({ error: 'Post not found' });

  let cover_image = req.file?.filename || existing.rows[0].cover_image;
  if (req.file) {
    cover_image = await optimizeImage(req.file.filename);
  }

  const { rows } = await pool.query(
    `UPDATE posts SET
       title=$1, slug=$2, excerpt=$3, body=$4, cover_image=$5,
       tags=$6, type=$7, visibility=$8, read_time=$9
     WHERE id=$10 RETURNING *`,
    [
      title ?? existing.rows[0].title,
      slug ?? existing.rows[0].slug,
      excerpt ?? existing.rows[0].excerpt,
      body ?? existing.rows[0].body,
      cover_image,
      tagsArr.length ? tagsArr : existing.rows[0].tags,
      type ?? existing.rows[0].type,
      visibility ?? existing.rows[0].visibility,
      read_time ?? existing.rows[0].read_time,
      id,
    ]
  );

  await invalidatePostsCache();
  res.json(rows[0]);
});

// DELETE /api/posts/:id (admin)
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  await pool.query('DELETE FROM posts WHERE id = $1', [id]);
  await invalidatePostsCache();
  res.json({ success: true });
});

export default router;
