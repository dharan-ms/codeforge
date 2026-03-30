"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRunHistory = exports.getRunById = exports.execute = exports.executeLimiter = void 0;
const zod_1 = require("zod");
const express_rate_limit_1 = require("express-rate-limit");
const database_1 = require("../config/database");
const queue_1 = require("../config/queue");
const runtime_1 = require("../config/runtime");
const schema = zod_1.z.object({
    language: zod_1.z.string().min(1),
    code: zod_1.z.string().min(1).max(100_000),
    stdin: zod_1.z.string().max(10_000).optional().default(''),
    timeout: zod_1.z.number().min(1000).max(15000).optional().default(10000),
});
exports.executeLimiter = (0, express_rate_limit_1.rateLimit)({
    windowMs: 60_000,
    max: 10,
    keyGenerator: (req) => req.user?.id || req.ip || 'anon',
    message: { message: 'Too many execution requests. Please wait a minute.' },
});
const execute = async (req, res) => {
    if (!(0, runtime_1.isDatabaseReady)()) {
        return res.status(503).json({
            message: 'Execution backend unavailable. Start Postgres + Redis, then restart server and worker.',
        });
    }
    const r = schema.safeParse(req.body);
    if (!r.success)
        return res.status(400).json({ message: r.error.errors[0].message });
    const { language, code, stdin, timeout } = r.data;
    const lang = await database_1.prisma.language.findUnique({ where: { key: language, isActive: true } });
    if (!lang)
        return res.status(400).json({ message: `Unsupported language: ${language}` });
    const run = await database_1.prisma.run.create({
        data: { code, languageKey: language, stdin, status: 'QUEUED', userId: req.user?.id },
    });
    let job;
    try {
        job = await queue_1.executionQueue.add('execute', {
            runId: run.id, language, code, stdin, timeout,
            fileName: lang.fileName, compileCommand: lang.compileCommand,
            runCommand: lang.runCommand, dockerImage: lang.dockerImage,
        });
    }
    catch {
        await database_1.prisma.run.update({ where: { id: run.id }, data: { status: 'FAILED', stderr: 'Execution queue unavailable' } });
        return res.status(503).json({ message: 'Execution queue unavailable. Make sure Redis + worker are running.' });
    }
    await database_1.prisma.run.update({ where: { id: run.id }, data: { jobId: job.id } });
    res.status(202).json({ runId: run.id, jobId: job.id, status: 'QUEUED' });
};
exports.execute = execute;
const getRunById = async (req, res) => {
    if (!(0, runtime_1.isDatabaseReady)()) {
        return res.status(503).json({ message: 'Database unavailable. Start Postgres and retry.' });
    }
    const run = await database_1.prisma.run.findUnique({
        where: { id: req.params.id },
        select: { id: true, status: true, stdout: true, stderr: true, compileOutput: true, runtimeMs: true, memoryKb: true, exitCode: true, languageKey: true, createdAt: true, updatedAt: true },
    });
    if (!run)
        return res.status(404).json({ message: 'Run not found' });
    res.json(run);
};
exports.getRunById = getRunById;
const getRunHistory = async (req, res) => {
    if (!(0, runtime_1.isDatabaseReady)()) {
        return res.status(503).json({ message: 'Database unavailable. Start Postgres and retry.' });
    }
    if (!req.user)
        return res.status(401).json({ message: 'Unauthorized' });
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const [runs, total] = await Promise.all([
        database_1.prisma.run.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * limit, take: limit,
            select: { id: true, status: true, languageKey: true, runtimeMs: true, exitCode: true, createdAt: true, code: true },
        }),
        database_1.prisma.run.count({ where: { userId: req.user.id } }),
    ]);
    res.json({ runs, total, page, limit });
};
exports.getRunHistory = getRunHistory;
