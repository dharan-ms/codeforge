import './config/loadEnv';
import net from 'net';
import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { prisma } from './config/database';
import { executeProcessor } from './processors/execute.processor';
import { publishRunUpdate } from './utils/pubsub';

const redisUrl = new URL(process.env.REDIS_URL || 'redis://localhost:6379');

const waitForRedis = async () => {
  const host = redisUrl.hostname;
  const port = Number(redisUrl.port || 6379);
  let logged = false;

  while (true) {
    const ok = await new Promise<boolean>((resolve) => {
      const socket = net.createConnection({ host, port });
      socket.setTimeout(1200);
      socket.on('connect', () => {
        socket.end();
        resolve(true);
      });
      socket.on('timeout', () => {
        socket.destroy();
        resolve(false);
      });
      socket.on('error', () => resolve(false));
    });

    if (ok) return;
    if (!logged) {
      console.error('[Worker] Waiting for Redis... Start it with: docker compose up -d redis');
      logged = true;
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
};

let worker: Worker | null = null;

async function start() {
  await waitForRedis();

  const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });

  worker = new Worker('code-execution', async (job) => {
    console.log(`[Worker] Job ${job.id} — lang: ${job.data.language}`);
    return executeProcessor(job);
  }, { connection, concurrency: 3 });

  worker.on('completed', async (_job, result) => {
    console.log(`[Worker] Completed ${result.runId} — ${result.status}`);
    await publishRunUpdate(result.runId, result);
  });

  worker.on('failed', async (job, err) => {
    console.error(`[Worker] Failed ${job?.id}:`, err.message);
    if (job?.data?.runId) {
      await prisma.run.update({ where: { id: job.data.runId }, data: { status: 'FAILED', stderr: err.message } });
      await publishRunUpdate(job.data.runId, { status: 'FAILED', stderr: err.message });
    }
  });

  worker.on('error', (err) => {
    const msg = err?.message || String(err);
    if (msg.includes('ECONNREFUSED')) return;
    console.error('[Worker] Error:', err);
  });

  console.log('✓ Worker started on queue: code-execution');
}

void start();

process.on('SIGTERM', async () => {
  if (worker) await worker.close();
  await prisma.$disconnect();
  process.exit(0);
});
