import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';

export const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'db',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  database: process.env.POSTGRES_DB || 'portfolio',
  user: process.env.POSTGRES_USER || 'portfolio',
  password: process.env.POSTGRES_PASSWORD || 'changeme',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export async function runMigrations() {
  const migrations = ['001_init.sql', '002_indexes.sql', '003_experience_idempotency.sql', '004_projects.sql'];
  
  for (const file of migrations) {
    const migrationPath = path.join(__dirname, 'migrations', file);
    const sql = fs.readFileSync(migrationPath, 'utf8');
    await pool.query(sql);
  }
  console.log('[DB] Migrations applied');
}
