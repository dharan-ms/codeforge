"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redis = void 0;
const ioredis_1 = __importDefault(require("ioredis"));
exports.redis = new ioredis_1.default(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    lazyConnect: true,
    retryStrategy: (times) => Math.min(times * 250, 4000),
});
let lastRedisErrorLog = 0;
exports.redis.on('error', () => {
    const now = Date.now();
    if (now - lastRedisErrorLog < 15000)
        return;
    lastRedisErrorLog = now;
    console.error('[Server] Redis not reachable. Run: docker compose up -d redis');
});
