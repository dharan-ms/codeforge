"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.publishRunUpdate = publishRunUpdate;
const ioredis_1 = __importDefault(require("ioredis"));
const pub = new ioredis_1.default(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
});
let lastPubErrorLog = 0;
pub.on('error', (err) => {
    const now = Date.now();
    if (now - lastPubErrorLog < 15000)
        return;
    lastPubErrorLog = now;
    console.error('[Worker] Redis pub/sub not reachable. Run: docker compose up -d redis');
    if (err.message)
        console.error(`[Worker] PubSub Redis error: ${err.message}`);
});
async function publishRunUpdate(runId, data) {
    await pub.publish('run:updates', JSON.stringify({ runId, ...data }));
}
