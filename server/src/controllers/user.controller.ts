import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';

const updateRoleSchema = z.object({
  role: z.enum(['GUEST', 'STUDENT', 'MAINTAINER', 'ADMIN']),
});

export async function listUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, name: true, email: true, role: true,
        emailVerified: true, createdAt: true,
        _count: { select: { registrations: true } },
      },
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
}

export async function updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { role } = updateRoleSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function deactivateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await prisma.user.update({
      where: { id: req.params.id },
      data: { role: 'GUEST' },
    });
    res.json({ message: 'User deactivated' });
  } catch (err) {
    next(err);
  }
}
