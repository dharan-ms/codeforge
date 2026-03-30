// server/src/controllers/auth.controller.ts
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/database';

const signToken = (id: string) => jwt.sign({ userId: id }, process.env.JWT_SECRET!, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as any);

export const signup = async (req: Request, res: Response) => {
  const r = z.object({ email: z.string().email(), password: z.string().min(6), name: z.string().optional() }).safeParse(req.body);
  if (!r.success) return res.status(400).json({ message: r.error.errors[0].message });
  if (await prisma.user.findUnique({ where: { email: r.data.email } }))
    return res.status(409).json({ message: 'Email already registered' });
  const user = await prisma.user.create({
    data: { ...r.data, password: await bcrypt.hash(r.data.password, 12) },
    select: { id: true, email: true, name: true, createdAt: true },
  });
  res.status(201).json({ token: signToken(user.id), user });
};

export const login = async (req: Request, res: Response) => {
  const r = z.object({ email: z.string().email(), password: z.string() }).safeParse(req.body);
  if (!r.success) return res.status(400).json({ message: r.error.errors[0].message });
  const user = await prisma.user.findUnique({ where: { email: r.data.email } });
  if (!user || !(await bcrypt.compare(r.data.password, user.password)))
    return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ token: signToken(user.id), user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt } });
};

export const me = async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id }, select: { id: true, email: true, name: true, createdAt: true } });
  res.json(user);
};
