import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/authenticate';
import { createEventSchema, updateEventSchema, postResultsSchema } from '../schemas/event.schemas';

const eventSelect = {
  id: true, title: true, description: true, venue: true,
  startDate: true, endDate: true, registrationDeadline: true,
  maxParticipants: true, eventType: true, minPlayersPerTeam: true, maxPlayersPerTeam: true,
  status: true, cancellationRequested: true,
  resultsNotes: true, resultImageUrl: true, createdAt: true,
  sport: { select: { id: true, name: true, slug: true, imageUrl: true } },
  _count: { select: { registrations: true } },
};

export async function listEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status, sportId } = req.query;
    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (sportId) where.sportId = sportId as string;

    const events = await prisma.event.findMany({
      where,
      orderBy: { startDate: 'asc' },
      select: eventSelect,
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

export async function getEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const event = await prisma.event.findUnique({
      where: { id: req.params.id },
      select: eventSelect,
    });
    if (!event) return next(new AppError(404, 'Event not found'));
    res.json(event);
  } catch (err) {
    next(err);
  }
}

export async function createEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = createEventSchema.parse(req.body);
    const event = await prisma.event.create({
      data: { ...data, createdBy: req.user!.id },
      select: eventSelect,
    });
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = updateEventSchema.parse(req.body);
    const event = await prisma.event.update({
      where: { id: req.params.id },
      data,
      select: eventSelect,
    });
    res.json(event);
  } catch (err) {
    next(err);
  }
}

export async function postResults(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = postResultsSchema.parse(req.body);
    const event = await prisma.event.update({
      where: { id: req.params.id },
      data: { ...data, status: 'COMPLETED' },
      select: eventSelect,
    });
    res.json(event);
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await prisma.event.update({
      where: { id: req.params.id },
      data: { status: 'CANCELLED', cancellationRequested: false },
    });
    res.json({ message: 'Event cancelled' });
  } catch (err) {
    next(err);
  }
}

export async function requestCancellation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const event = await prisma.event.findUnique({ where: { id: req.params.id } });
    if (!event) return next(new AppError(404, 'Event not found'));
    if (event.status === 'CANCELLED') return next(new AppError(400, 'Event already cancelled'));
    if (event.cancellationRequested) return next(new AppError(409, 'Cancellation already requested'));

    await prisma.event.update({
      where: { id: req.params.id },
      data: { cancellationRequested: true },
    });
    res.json({ message: 'Cancellation request sent to admin' });
  } catch (err) {
    next(err);
  }
}

export async function withdrawCancellation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const event = await prisma.event.findUnique({ where: { id: req.params.id } });
    if (!event) return next(new AppError(404, 'Event not found'));
    if (!event.cancellationRequested) return next(new AppError(400, 'No cancellation request to withdraw'));

    await prisma.event.update({
      where: { id: req.params.id },
      data: { cancellationRequested: false },
    });
    res.json({ message: 'Cancellation request withdrawn' });
  } catch (err) {
    next(err);
  }
}

export async function rejectCancellation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const event = await prisma.event.findUnique({ where: { id: req.params.id } });
    if (!event) return next(new AppError(404, 'Event not found'));
    if (!event.cancellationRequested) return next(new AppError(400, 'No cancellation request to reject'));

    await prisma.event.update({
      where: { id: req.params.id },
      data: { cancellationRequested: false },
    });
    res.json({ message: 'Cancellation request rejected' });
  } catch (err) {
    next(err);
  }
}

export async function getParticipants(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const event = await prisma.event.findUnique({
      where: { id: req.params.id },
      select: { id: true, status: true, eventType: true },
    });
    if (!event) return next(new AppError(404, 'Event not found'));
    if (event.status !== 'ONGOING') return next(new AppError(400, 'Participants only visible for ongoing events'));

    const registrations = await prisma.registration.findMany({
      where: { eventId: event.id, status: { in: ['CONFIRMED', 'PENDING'] } },
      orderBy: { registeredAt: 'asc' },
      select: {
        id: true,
        teamName: true,
        players: true,
        user: { select: { name: true } },
      },
    });
    res.json(registrations);
  } catch (err) {
    next(err);
  }
}

export async function getStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [sports, events, registrations] = await Promise.all([
      prisma.sport.count({ where: { isActive: true } }),
      prisma.event.count({ where: { status: 'COMPLETED' } }),
      prisma.registration.count({ where: { status: { not: 'CANCELLED' } } }),
    ]);
    res.json({ sports, eventsHeld: events, participants: registrations });
  } catch (err) {
    next(err);
  }
}
