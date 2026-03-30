// server/src/controllers/language.controller.ts
import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { isDatabaseReady } from '../config/runtime';
import { LANGUAGE_SEED_DATA } from '../data/languageSeed';

const fallbackLanguages = LANGUAGE_SEED_DATA.map((l) => ({
  id: `fallback-${l.key}`,
  name: l.name,
  key: l.key,
  fileName: l.fileName,
  template: l.template,
  version: l.version ?? undefined,
  sortOrder: l.sortOrder,
}));

export const getLanguages = async (_req: Request, res: Response) => {
  if (!isDatabaseReady()) {
    res.json(fallbackLanguages);
    return;
  }
  try {
    const languages = await prisma.language.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: { id:true, name:true, key:true, fileName:true, template:true, version:true, sortOrder:true },
    });
    res.json(languages.length ? languages : fallbackLanguages);
  } catch {
    res.json(fallbackLanguages);
  }
};

export const getLanguageTemplate = async (req: Request, res: Response) => {
  if (!isDatabaseReady()) {
    const lang = fallbackLanguages.find((l) => l.key === req.params.key);
    if (!lang) return res.status(404).json({ message: 'Language not found' });
    return res.json({ template: lang.template, name: lang.name, key: lang.key });
  }
  const lang = await prisma.language.findUnique({
    where: { key: req.params.key },
    select: { template:true, name:true, key:true },
  });
  if (!lang) return res.status(404).json({ message: 'Language not found' });
  res.json(lang);
};
