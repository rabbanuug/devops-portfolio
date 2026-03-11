-- P-002: Add missing indexes for high-traffic queries

-- Index for blog and runbook listing queries:
-- SELECT ... FROM posts WHERE type = $1 AND visibility = 'public' ORDER BY created_at DESC
CREATE INDEX IF NOT EXISTS idx_posts_type_visibility ON posts (type, visibility);

-- Index for timeline ordering of experience:
-- SELECT * FROM experience ORDER BY sort_order ASC
CREATE INDEX IF NOT EXISTS idx_experience_sort_order ON experience (sort_order);
