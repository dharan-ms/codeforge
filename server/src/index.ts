import './config/loadEnv';
import net from 'net';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app';
import { prisma } from './config/database';
import { redis } from './config/redis';
import { ensureLanguagesSeeded } from './bootstrap/ensureLanguages';
import { setDatabaseReady } from './config/runtime';

const PORT = process.env.PORT || 4000;
const httpServer = createServer(app);

export const io = new SocketIOServer(httpServer, {
  cors: { origin: process.env.CORS_ORIGIN || 'http://localhost:3000', methods: ['GET', 'POST'] },
});

io.on('connection', (socket) => {
  socket.on('watch:run', (runId: string) => socket.join(`run:${runId}`));
  socket.on('unwatch:run', (runId: string) => socket.leave(`run:${runId}`));
});

redis.on('message', (_channel: string, message: string) => {
  try {
    const data = JSON.parse(message);
    io.to(`run:${data.runId}`).emit('run:update', data);
  } catch {
    // ignore malformed pub/sub payloads
  }
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function isRedisReachable(): Promise<boolean> {
  const redisUrl = new URL(process.env.REDIS_URL || 'redis://localhost:6380');
  const host = redisUrl.hostname;
  const port = Number(redisUrl.port || 6379);
  return new Promise((resolve) => {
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
}

async function initRedisSubscription() {
  let warned = false;
  while (true) {
    const reachable = await isRedisReachable();
    if (!reachable) {
      if (!warned) {
        console.error('[Server] Redis subscription unavailable; retrying in 5s');
        warned = true;
      }
      await sleep(5000);
      continue;
    }
    try {
      await redis.connect();
    } catch {
      // ignore if already connected/connecting
    }
    try {
      await redis.subscribe('run:updates');
      console.log('✓ Subscribed to Redis run updates');
      return;
    } catch {
      await sleep(5000);
    }
  }
}

async function start() {
  if (!process.env.DATABASE_URL) {
    console.error('[Server] DATABASE_URL missing. Running in degraded mode.');
    setDatabaseReady(false);
  } else {
    try {
      await prisma.$connect();
      setDatabaseReady(true);
      console.log('✓ Database connected');
      await ensureLanguagesSeeded();
    } catch (e: any) {
      const code = e?.errorCode;
      setDatabaseReady(false);
      if (code === 'P1000') {
        console.error('[Server] Database credentials are invalid for DATABASE_URL.');
      } else if (code === 'P1001') {
        console.error('[Server] Cannot reach Postgres.');
      } else {
        console.error('[Server] Database startup failed; running in degraded mode.');
      }
      console.error('[Server] Quick fix: docker compose up -d postgres redis');
      console.error('[Server] Then run: cd server && npx prisma db push && npm run db:seed');
    }
  }

  void initRedisSubscription();
  httpServer.listen(PORT, () => console.log(`✓ Server on http://localhost:${PORT}`));
}

start().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
