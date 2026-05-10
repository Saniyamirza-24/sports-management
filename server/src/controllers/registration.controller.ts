import { Response, NextFunction } from 'express';
import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/authenticate';
import { registrationSchema } from '../schemas/event.schemas';
import { sendRegistrationConfirmEmail } from '../services/emailService';

export async function registerForEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { eventId } = req.params;
    const { teamName, collegeName, contactPhone, contactEmail, players, notes } = registrationSchema.parse(req.body);
    const userId = req.user!.id;

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { sport: true },
    });
    if (!event) return next(new AppError(404, 'Event not found'));
    if (event.status !== 'UPCOMING') return next(new AppError(400, 'Event is not open for registration'));
    if (new Date() > event.registrationDeadline) return next(new AppError(400, 'Registration deadline has passed'));

    if (event.eventType === 'TEAM' && !teamName) {
      return next(new AppError(400, 'Team name is required for this event'));
    }

    const playerCount = (players ?? []).filter((p: { name: string }) => p.name.trim()).length;
    if (event.minPlayersPerTeam && playerCount < event.minPlayersPerTeam) {
      return next(new AppError(400, `Minimum ${event.minPlayersPerTeam} players required for this event`));
    }
    if (event.maxPlayersPerTeam && playerCount > event.maxPlayersPerTeam) {
      return next(new AppError(400, `Maximum ${event.maxPlayersPerTeam} players allowed for this event`));
    }

    const existing = await prisma.registration.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    if (existing && existing.status !== 'CANCELLED') {
      return next(new AppError(409, 'Already registered for this event'));
    }

    let status: 'CONFIRMED' | 'WAITLISTED' = 'CONFIRMED';
    if (event.maxParticipants) {
      const count = await prisma.registration.count({
        where: { eventId, status: { in: ['CONFIRMED', 'PENDING'] } },
      });
      if (count >= event.maxParticipants) status = 'WAITLISTED';
    }

    const registration = await prisma.registration.upsert({
      where: { eventId_userId: { eventId, userId } },
      update: { status, teamName, collegeName, contactPhone, contactEmail, players, notes, registeredAt: new Date() },
      create: { eventId, userId, status, teamName, collegeName, contactPhone, contactEmail, players, notes },
    });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user) {
      sendRegistrationConfirmEmail(
        user.email, user.name, userId, eventId,
        event.title, event.sport.name, event.venue,
        event.startDate, registration.id, event.sport.slug,
      ).catch(console.error);
    }

    res.status(201).json({
      registration: { id: registration.id, status, eventTitle: event.title },
    });
  } catch (err) {
    next(err);
  }
}

export async function cancelRegistration(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { eventId } = req.params;
    const userId = req.user!.id;

    const reg = await prisma.registration.findUnique({
      where: { eventId_userId: { eventId, userId } },
      include: { event: true },
    });
    if (!reg) return next(new AppError(404, 'Registration not found'));
    if (reg.event.status !== 'UPCOMING') return next(new AppError(400, 'Cannot cancel after event has started'));

    await prisma.registration.update({
      where: { eventId_userId: { eventId, userId } },
      data: { status: 'CANCELLED' },
    });
    res.json({ message: 'Registration cancelled' });
  } catch (err) {
    next(err);
  }
}

export async function myRegistrations(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const registrations = await prisma.registration.findMany({
      where: { userId: req.user!.id },
      orderBy: { registeredAt: 'desc' },
      include: {
        event: {
          select: {
            id: true, title: true, startDate: true, endDate: true,
            venue: true, status: true,
            sport: { select: { name: true, slug: true } },
          },
        },
      },
    });
    res.json(registrations);
  } catch (err) {
    next(err);
  }
}

export async function eventRegistrations(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const registrations = await prisma.registration.findMany({
      where: { eventId: req.params.eventId },
      orderBy: { registeredAt: 'asc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });
    res.json(registrations);
  } catch (err) {
    next(err);
  }
}
