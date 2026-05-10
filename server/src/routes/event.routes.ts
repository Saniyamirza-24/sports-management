import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import {
  listEvents, getEvent, createEvent, updateEvent,
  postResults, deleteEvent, getStats, getParticipants,
  requestCancellation, withdrawCancellation, rejectCancellation,
} from '../controllers/event.controller';

export const eventRouter = Router();

eventRouter.get('/stats', getStats);
eventRouter.get('/', listEvents);
eventRouter.get('/:id/participants', getParticipants);
eventRouter.get('/:id', getEvent);
eventRouter.post('/', authenticate, authorize(['ADMIN', 'MAINTAINER']), createEvent);
eventRouter.put('/:id', authenticate, authorize(['ADMIN', 'MAINTAINER']), updateEvent);
eventRouter.patch('/:id/results', authenticate, authorize(['ADMIN', 'MAINTAINER']), postResults);
eventRouter.patch('/:id/request-cancel', authenticate, authorize(['MAINTAINER']), requestCancellation);
eventRouter.patch('/:id/withdraw-cancel', authenticate, authorize(['MAINTAINER']), withdrawCancellation);
eventRouter.patch('/:id/reject-cancel', authenticate, authorize(['ADMIN']), rejectCancellation);
eventRouter.delete('/:id', authenticate, authorize(['ADMIN']), deleteEvent);
