"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("./config/loadEnv");
const net_1 = __importDefault(require("net"));
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
const database_1 = require("./config/database");
const execute_processor_1 = require("./processors/execute.processor");
const pubsub_1 = require("./utils/pubsub");
const redisUrl = new URL(process.env.REDIS_URL || 'redis://localhost:6379');
const waitForRedis = async () => {
    const host = redisUrl.hostname;
    const port = Number(redisUrl.port || 6379);
    let logged = false;
    while (true) {
        const ok = await new Promise((resolve) => {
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
        if (ok)
            return;
        if (!logged) {
            console.error('[Worker] Waiting for Redis... Start it with: docker compose up -d redis');
            logged = true;
        }
        await new Promise((r) => setTimeout(r, 5000));
    }
};
let worker = null;
async function start() {
    await waitForRedis();
    const connection = new ioredis_1.default(process.env.REDIS_URL || 'redis://localhost:6379', {
        maxRetriesPerRequest: null,
        enableReadyCheck: false,
    });
    worker = new bullmq_1.Worker('code-execution', async (job) => {
        console.log(`[Worker] Job ${job.id} — lang: ${job.data.language}`);
        return (0, execute_processor_1.executeProcessor)(job);
    }, { connection, concurrency: 3 });
    worker.on('completed', async (_job, result) => {
        console.log(`[Worker] Completed ${result.runId} — ${result.status}`);
        await (0, pubsub_1.publishRunUpdate)(result.runId, result);
    });
    worker.on('failed', async (job, err) => {
        console.error(`[Worker] Failed ${job?.id}:`, err.message);
        if (job?.data?.runId) {
            await database_1.prisma.run.update({ where: { id: job.data.runId }, data: { status: 'FAILED', stderr: err.message } });
            await (0, pubsub_1.publishRunUpdate)(job.data.runId, { status: 'FAILED', stderr: err.message });
        }
    });
    worker.on('error', (err) => {
        const msg = err?.message || String(err);
        if (msg.includes('ECONNREFUSED'))
            return;
        console.error('[Worker] Error:', err);
    });
    console.log('✓ Worker started on queue: code-execution');
}
void start();
process.on('SIGTERM', async () => {
    if (worker)
        await worker.close();
    await database_1.prisma.$disconnect();
    process.exit(0);
});
