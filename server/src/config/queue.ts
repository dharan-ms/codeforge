import { Queue } from 'bullmq';
import { redis } from './redis';

export const EXECUTION_QUEUE = 'code-execution';
export const executionQueue = new Queue(EXECUTION_QUEUE, {
  connection: redis,
  defaultJobOptions: { attempts: 1, removeOnComplete: { count: 100 }, removeOnFail: { count: 50 } },
});
