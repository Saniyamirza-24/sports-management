import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { listSports, getSport, getSportById, createSport, updateSport } from '../controllers/sport.controller';

export const sportRouter = Router();

sportRouter.get('/', listSports);
sportRouter.get('/id/:id', getSportById);
sportRouter.get('/:slug', getSport);
sportRouter.post('/', authenticate, authorize(['ADMIN', 'MAINTAINER']), createSport);
sportRouter.put('/:id', authenticate, authorize(['ADMIN', 'MAINTAINER']), updateSport);
