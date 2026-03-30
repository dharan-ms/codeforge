// server/src/controllers/execute.controller.ts
import { Request, Response } from 'express';
import { z } from 'zod';
import { rateLimit } from 'express-rate-limit';
import { prisma } from '../config/database';
import { executionQueue } from '../config/queue';
import { isDatabaseReady } from '../config/runtime';

const schema = z.object({
  language: z.string().min(1),
  code: z.string().min(1).max(100_000),
  stdin: z.string().max(10_000).optional().default(''),
  timeout: z.number().min(1000).max(15000).optional().default(10000),
});

export const executeLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  keyGenerator: (req: any) => req.user?.id || req.ip || 'anon',
  message: { message: 'Too many execution requests. Please wait a minute.' },
});

export const execute = async (req: Request, res: Response) => {
  if (!isDatabaseReady()) {
    return res.status(503).json({
      message: 'Execution backend unavailable. Start Postgres + Redis, then restart server and worker.',
    });
  }

  const r = schema.safeParse(req.body);
  if (!r.success) return res.status(400).json({ message: r.error.errors[0].message });
  const { language, code, stdin, timeout } = r.data;

  const lang = await prisma.language.findUnique({ where: { key: language, isActive: true } });
  if (!lang) return res.status(400).json({ message: `Unsupported language: ${language}` });

  const run = await prisma.run.create({
    data: { code, languageKey: language, stdin, status: 'QUEUED', userId: req.user?.id },
  });

  let job;
  try {
    job = await executionQueue.add('execute', {
      runId: run.id, language, code, stdin, timeout,
      fileName: lang.fileName, compileCommand: lang.compileCommand,
      runCommand: lang.runCommand, dockerImage: lang.dockerImage,
    });
  } catch {
    await prisma.run.update({ where: { id: run.id }, data: { status: 'FAILED', stderr: 'Execution queue unavailable' } });
    return res.status(503).json({ message: 'Execution queue unavailable. Make sure Redis + worker are running.' });
  }

  await prisma.run.update({ where: { id: run.id }, data: { jobId: job.id } });
  res.status(202).json({ runId: run.id, jobId: job.id, status: 'QUEUED' });
};

export const getRunById = async (req: Request, res: Response) => {
  if (!isDatabaseReady()) {
    return res.status(503).json({ message: 'Database unavailable. Start Postgres and retry.' });
  }
  const run = await prisma.run.findUnique({
    where: { id: req.params.id },
    select: { id:true, status:true, stdout:true, stderr:true, compileOutput:true, runtimeMs:true, memoryKb:true, exitCode:true, languageKey:true, createdAt:true, updatedAt:true },
  });
  if (!run) return res.status(404).json({ message: 'Run not found' });
  res.json(run);
};

export const getRunHistory = async (req: Request, res: Response) => {
  if (!isDatabaseReady()) {
    return res.status(503).json({ message: 'Database unavailable. Start Postgres and retry.' });
  }
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 20);
  const [runs, total] = await Promise.all([
    prisma.run.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit, take: limit,
      select: { id:true, status:true, languageKey:true, runtimeMs:true, exitCode:true, createdAt:true, code:true },
    }),
    prisma.run.count({ where: { userId: req.user.id } }),
  ]);
  res.json({ runs, total, page, limit });
};
