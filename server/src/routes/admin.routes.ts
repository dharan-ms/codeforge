// server/src/routes/admin.routes.ts
import { Router, Request, Response } from 'express';
import { prisma } from '../config/database';
import { executionQueue } from '../config/queue';
const router = Router();
router.get('/stats', async (_req: Request, res: Response) => {
  const [totalRuns, totalUsers, totalSnippets, langStats, statusStats] = await Promise.all([
    prisma.run.count(),
    prisma.user.count(),
    prisma.snippet.count(),
    prisma.run.groupBy({ by: ['languageKey'], _count: { _all: true }, orderBy: { _count: { languageKey: 'desc' } }, take: 10 }),
    prisma.run.groupBy({ by: ['status'], _count: { _all: true } }),
  ]);
  const queueStats = await executionQueue.getJobCounts('waiting', 'active', 'completed', 'failed');
  res.json({ totalRuns, totalUsers, totalSnippets, langStats, statusStats, queueStats });
});
export default router;
