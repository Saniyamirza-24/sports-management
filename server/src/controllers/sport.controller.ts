import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';

const sportSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().min(10),
  imageUrl: z.string().url(),
  rules: z.object({
    sections: z.array(z.object({ title: z.string(), content: z.string() })),
  }),
  displayOrder: z.number().int().default(0),
});

export async function listSports(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sports = await prisma.sport.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      select: { id: true, name: true, slug: true, description: true, imageUrl: true, displayOrder: true },
    });
    res.json(sports);
  } catch (err) {
    next(err);
  }
}

export async function getSport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sport = await prisma.sport.findUnique({
      where: { slug: req.params.slug, isActive: true },
    });
    if (!sport) return next(new AppError(404, 'Sport not found'));
    res.json(sport);
  } catch (err) {
    next(err);
  }
}

export async function getSportById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sport = await prisma.sport.findUnique({ where: { id: req.params.id } });
    if (!sport) return next(new AppError(404, 'Sport not found'));
    res.json(sport);
  } catch (err) {
    next(err);
  }
}

export async function createSport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = sportSchema.parse(req.body);
    const sport = await prisma.sport.create({ data });
    res.status(201).json(sport);
  } catch (err) {
    next(err);
  }
}

export async function updateSport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = sportSchema.partial().parse(req.body);
    const sport = await prisma.sport.update({ where: { id: req.params.id }, data });
    res.json(sport);
  } catch (err) {
    next(err);
  }
}
