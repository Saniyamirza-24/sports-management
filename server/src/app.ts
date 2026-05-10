import 'dotenv/config';
import { env } from './env';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { authRouter } from './routes/auth.routes';
import { sportRouter } from './routes/sport.routes';
import { eventRouter } from './routes/event.routes';
import { registrationRouter } from './routes/registration.routes';
import { userRouter } from './routes/user.routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(helmet());
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRouter);
app.use('/api/sports', sportRouter);
app.use('/api/events', eventRouter);
app.use('/api/registrations', registrationRouter);
app.use('/api/users', userRouter);

app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});

export default app;
