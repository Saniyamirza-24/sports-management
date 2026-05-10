import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import {
  registerForEvent, cancelRegistration,
  myRegistrations, eventRegistrations,
} from '../controllers/registration.controller';

export const registrationRouter = Router();

registrationRouter.post('/events/:eventId', authenticate, authorize(['STUDENT']), registerForEvent);
registrationRouter.delete('/events/:eventId', authenticate, authorize(['STUDENT']), cancelRegistration);
registrationRouter.get('/my', authenticate, myRegistrations);
registrationRouter.get('/events/:eventId', authenticate, authorize(['ADMIN', 'MAINTAINER']), eventRegistrations);
