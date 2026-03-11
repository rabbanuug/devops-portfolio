import Redis from 'ioredis';

export const redis = new Redis({
  host: process.env.REDIS_HOST || 'redis',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  lazyConnect: true,
  retryStrategy: (times) => Math.min(times * 100, 3000),
});

redis.on('connect', () => console.log('[Redis] Connected'));
redis.on('error', (err) => console.error('[Redis] Error:', err));

export const CACHE_TTL = {
  POSTS_LIST: 300,    // 5 minutes
  POST_DETAIL: 300,
  EXPERIENCE: 600,    // 10 minutes
  CERTIFICATIONS: 600, // 10 minutes
} as const;

// PERF: Prevent cache stampedes by adding randomized jitter to TTLs
export async function setCacheWithJitter(key: string, baseTtl: number, value: string) {
  const jitter = Math.floor(Math.random() * (baseTtl * 0.1));
  await redis.setex(key, baseTtl + jitter, value);
}

export async function invalidatePostsCache() {
  const keys = await redis.keys('posts:*');
  if (keys.length) await redis.del(...keys);
}
