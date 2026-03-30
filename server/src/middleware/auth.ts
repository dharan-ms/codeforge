import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { isDatabaseReady } from '../config/runtime';

export interface AuthUser { id: string; email: string; }
declare global { namespace Express { interface Request { user?: AuthUser; } } }

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  if (!isDatabaseReady()) {
    return res.status(503).json({ message: 'Database unavailable. Start Postgres and retry.' });
  }
  const token = req.headers.authorization?.slice(7);
  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    const user = await prisma.user.findUnique({ where: { id: payload.userId }, select: { id: true, email: true } });
    if (!user) return res.status(401).json({ message: 'Invalid token' });
    req.user = user;
    next();
  } catch { return res.status(401).json({ message: 'Invalid or expired token' }); }
};

export const optionalAuth = async (req: Request, _res: Response, next: NextFunction) => {
  if (!isDatabaseReady()) return next();
  const token = req.headers.authorization?.slice(7);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    const user = await prisma.user.findUnique({ where: { id: payload.userId }, select: { id: true, email: true } });
    if (user) req.user = user;
  } catch {}
  next();
};
