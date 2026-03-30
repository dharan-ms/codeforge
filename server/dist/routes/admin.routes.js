"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// server/src/routes/admin.routes.ts
const express_1 = require("express");
const database_1 = require("../config/database");
const queue_1 = require("../config/queue");
const router = (0, express_1.Router)();
router.get('/stats', async (_req, res) => {
    const [totalRuns, totalUsers, totalSnippets, langStats, statusStats] = await Promise.all([
        database_1.prisma.run.count(),
        database_1.prisma.user.count(),
        database_1.prisma.snippet.count(),
        database_1.prisma.run.groupBy({ by: ['languageKey'], _count: { _all: true }, orderBy: { _count: { languageKey: 'desc' } }, take: 10 }),
        database_1.prisma.run.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    const queueStats = await queue_1.executionQueue.getJobCounts('waiting', 'active', 'completed', 'failed');
    res.json({ totalRuns, totalUsers, totalSnippets, langStats, statusStats, queueStats });
});
exports.default = router;
