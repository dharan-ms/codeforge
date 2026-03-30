"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
require("./config/loadEnv");
const net_1 = __importDefault(require("net"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const app_1 = __importDefault(require("./app"));
const database_1 = require("./config/database");
const redis_1 = require("./config/redis");
const ensureLanguages_1 = require("./bootstrap/ensureLanguages");
const runtime_1 = require("./config/runtime");
const PORT = process.env.PORT || 4000;
const httpServer = (0, http_1.createServer)(app_1.default);
exports.io = new socket_io_1.Server(httpServer, {
    cors: { origin: process.env.CORS_ORIGIN || 'http://localhost:3000', methods: ['GET', 'POST'] },
});
exports.io.on('connection', (socket) => {
    socket.on('watch:run', (runId) => socket.join(`run:${runId}`));
    socket.on('unwatch:run', (runId) => socket.leave(`run:${runId}`));
});
redis_1.redis.on('message', (_channel, message) => {
    try {
        const data = JSON.parse(message);
        exports.io.to(`run:${data.runId}`).emit('run:update', data);
    }
    catch {
        // ignore malformed pub/sub payloads
    }
});
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function isRedisReachable() {
    const redisUrl = new URL(process.env.REDIS_URL || 'redis://localhost:6380');
    const host = redisUrl.hostname;
    const port = Number(redisUrl.port || 6379);
    return new Promise((resolve) => {
        const socket = net_1.default.createConnection({ host, port });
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
            await redis_1.redis.connect();
        }
        catch {
            // ignore if already connected/connecting
        }
        try {
            await redis_1.redis.subscribe('run:updates');
            console.log('✓ Subscribed to Redis run updates');
            return;
        }
        catch {
            await sleep(5000);
        }
    }
}
async function start() {
    if (!process.env.DATABASE_URL) {
        console.error('[Server] DATABASE_URL missing. Running in degraded mode.');
        (0, runtime_1.setDatabaseReady)(false);
    }
    else {
        try {
            await database_1.prisma.$connect();
            (0, runtime_1.setDatabaseReady)(true);
            console.log('✓ Database connected');
            await (0, ensureLanguages_1.ensureLanguagesSeeded)();
        }
        catch (e) {
            const code = e?.errorCode;
            (0, runtime_1.setDatabaseReady)(false);
            if (code === 'P1000') {
                console.error('[Server] Database credentials are invalid for DATABASE_URL.');
            }
            else if (code === 'P1001') {
                console.error('[Server] Cannot reach Postgres.');
            }
            else {
                console.error('[Server] Database startup failed; running in degraded mode.');
            }
            console.error('[Server] Quick fix: docker compose up -d postgres redis');
            console.error('[Server] Then run: cd server && npx prisma db push && npm run db:seed');
        }
    }
    void initRedisSubscription();
    httpServer.listen(PORT, () => console.log(`✓ Server on http://localhost:${PORT}`));
}
start().catch((e) => {
    console.error(e);
    process.exit(1);
});
