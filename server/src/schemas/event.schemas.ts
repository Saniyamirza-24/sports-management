import { z } from 'zod';

export const createEventSchema = z.object({
  sportId: z.string().cuid(),
  title: z.string().min(3).max(200),
  description: z.string().min(10),
  venue: z.string().min(3).max(200),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  registrationDeadline: z.string().datetime(),
  maxParticipants: z.number().int().positive().optional(),
  eventType: z.enum(['SOLO', 'TEAM']).default('SOLO'),
  minPlayersPerTeam: z.number().int().min(1).optional(),
  maxPlayersPerTeam: z.number().int().min(1).optional(),
});

export const updateEventSchema = createEventSchema.partial().extend({
  status: z.enum(['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED']).optional(),
});

export const postResultsSchema = z.object({
  resultsNotes: z.string().min(1),
  resultImageUrl: z.string().url().optional(),
});

const playerSchema = z.object({
  name: z.string().min(1, 'Player name required'),
  email: z.string().email('Invalid player email').optional().or(z.literal('')),
});

export const registrationSchema = z.object({
  teamName: z.string().min(2).max(100).optional(),
  collegeName: z.string().min(2).max(200).optional(),
  contactPhone: z.string().regex(/^[0-9+\-\s()]{7,15}$/, 'Invalid phone number').optional().or(z.literal('')),
  contactEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  players: z.array(playerSchema).max(20).optional(),
  notes: z.string().max(500).optional(),
});
