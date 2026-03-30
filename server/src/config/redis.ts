import IORedis from 'ioredis';

export const redis = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
  retryStrategy: (times) => Math.min(times * 250, 4000),
});

let lastRedisErrorLog = 0;
redis.on('error', () => {
  const now = Date.now();
  if (now - lastRedisErrorLog < 15000) return;
  lastRedisErrorLog = now;
  console.error('[Server] Redis not reachable. Run: docker compose up -d redis');
});
