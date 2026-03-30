"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.executionQueue = exports.EXECUTION_QUEUE = void 0;
const bullmq_1 = require("bullmq");
const redis_1 = require("./redis");
exports.EXECUTION_QUEUE = 'code-execution';
exports.executionQueue = new bullmq_1.Queue(exports.EXECUTION_QUEUE, {
    connection: redis_1.redis,
    defaultJobOptions: { attempts: 1, removeOnComplete: { count: 100 }, removeOnFail: { count: 50 } },
});
