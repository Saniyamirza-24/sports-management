import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { listUsers, updateUserRole, deactivateUser } from '../controllers/user.controller';

export const userRouter = Router();

userRouter.get('/', authenticate, authorize(['ADMIN']), listUsers);
userRouter.patch('/:id/role', authenticate, authorize(['ADMIN']), updateUserRole);
userRouter.delete('/:id', authenticate, authorize(['ADMIN']), deactivateUser);
