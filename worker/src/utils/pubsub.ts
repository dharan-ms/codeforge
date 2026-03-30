import IORedis from 'ioredis';

const pub = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

let lastPubErrorLog = 0;
pub.on('error', (err) => {
  const now = Date.now();
  if (now - lastPubErrorLog < 15000) return;
  lastPubErrorLog = now;
  console.error('[Worker] Redis pub/sub not reachable. Run: docker compose up -d redis');
  if (err.message) console.error(`[Worker] PubSub Redis error: ${err.message}`);
});

export async function publishRunUpdate(runId: string, data: object) {
  await pub.publish('run:updates', JSON.stringify({ runId, ...data }));
}
