-- Migration: 002_indexes.sql
-- PERF: Add missing indexes for high-traffic fast queries

-- Index for main public blog/runbook list query
CREATE INDEX IF NOT EXISTS idx_posts_type_visibility_created_at
ON posts (type, visibility, created_at DESC);

-- Index for experience ordering
CREATE INDEX IF NOT EXISTS idx_experience_sort_order
ON experience (sort_order ASC);

-- Index for certifications ordering
CREATE INDEX IF NOT EXISTS idx_certifications_sort_order
ON certifications (sort_order ASC);
