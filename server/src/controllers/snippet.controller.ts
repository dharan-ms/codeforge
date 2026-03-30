// server/src/controllers/snippet.controller.ts
import { Request, Response } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { prisma } from '../config/database';

const snippetSchema = z.object({
  title: z.string().min(1).max(200).default('Untitled'),
  code: z.string().min(1).max(100_000),
  languageKey: z.string().min(1),
  stdin: z.string().max(10_000).optional().default(''),
  isPublic: z.boolean().optional().default(false),
});

export const createSnippet = async (req: Request, res: Response) => {
  const r = snippetSchema.safeParse(req.body);
  if (!r.success) return res.status(400).json({ message: r.error.errors[0].message });
  const lang = await prisma.language.findUnique({ where: { key: r.data.languageKey } });
  if (!lang) return res.status(400).json({ message: 'Invalid language' });
  const snippet = await prisma.snippet.create({ data: { ...r.data, userId: req.user!.id } });
  res.status(201).json(snippet);
};

export const getSnippets = async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 20);
  const where: any = { userId: req.user!.id };
  if (req.query.search) where.title = { contains: req.query.search as string, mode: 'insensitive' };
  if (req.query.language) where.languageKey = req.query.language as string;
  const [snippets, total] = await Promise.all([
    prisma.snippet.findMany({
      where, orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
      skip: (page - 1) * limit, take: limit,
      select: { id:true, title:true, languageKey:true, isPublic:true, isPinned:true, shareSlug:true, createdAt:true, updatedAt:true, code:true, stdin:true },
    }),
    prisma.snippet.count({ where }),
  ]);
  res.json({ snippets, total, page, limit });
};

export const getSnippetById = async (req: Request, res: Response) => {
  const s = await prisma.snippet.findUnique({ where: { id: req.params.id } });
  if (!s) return res.status(404).json({ message: 'Snippet not found' });
  if (s.userId !== req.user!.id && !s.isPublic) return res.status(403).json({ message: 'Forbidden' });
  res.json(s);
};

export const updateSnippet = async (req: Request, res: Response) => {
  const s = await prisma.snippet.findUnique({ where: { id: req.params.id } });
  if (!s) return res.status(404).json({ message: 'Not found' });
  if (s.userId !== req.user!.id) return res.status(403).json({ message: 'Forbidden' });
  const r = snippetSchema.partial().safeParse(req.body);
  if (!r.success) return res.status(400).json({ message: r.error.errors[0].message });
  res.json(await prisma.snippet.update({ where: { id: req.params.id }, data: r.data }));
};

export const deleteSnippet = async (req: Request, res: Response) => {
  const s = await prisma.snippet.findUnique({ where: { id: req.params.id } });
  if (!s) return res.status(404).json({ message: 'Not found' });
  if (s.userId !== req.user!.id) return res.status(403).json({ message: 'Forbidden' });
  await prisma.snippet.delete({ where: { id: req.params.id } });
  res.status(204).send();
};

export const shareSnippet = async (req: Request, res: Response) => {
  const s = await prisma.snippet.findUnique({ where: { id: req.params.id } });
  if (!s) return res.status(404).json({ message: 'Not found' });
  if (s.userId !== req.user!.id) return res.status(403).json({ message: 'Forbidden' });
  const shareSlug = s.shareSlug || nanoid(10);
  const updated = await prisma.snippet.update({ where: { id: req.params.id }, data: { isPublic: true, shareSlug } });
  res.json({ shareSlug: updated.shareSlug, url: `/share/${updated.shareSlug}` });
};

export const getSharedSnippet = async (req: Request, res: Response) => {
  const s = await prisma.snippet.findUnique({
    where: { shareSlug: req.params.slug },
    select: { id:true, title:true, code:true, languageKey:true, stdin:true, isPublic:true, shareSlug:true, createdAt:true, user: { select: { name:true } } },
  });
  if (!s || !s.isPublic) return res.status(404).json({ message: 'Shared snippet not found' });
  res.json(s);
};

export const togglePin = async (req: Request, res: Response) => {
  const s = await prisma.snippet.findUnique({ where: { id: req.params.id } });
  if (!s) return res.status(404).json({ message: 'Not found' });
  if (s.userId !== req.user!.id) return res.status(403).json({ message: 'Forbidden' });
  res.json(await prisma.snippet.update({ where: { id: req.params.id }, data: { isPinned: !s.isPinned } }));
};
