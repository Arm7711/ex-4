import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import morgan from 'morgan';
import createError from 'http-errors';

import authRouter from './routes/auth.js';
import eventsRouter from './routes/events.js';
import registrationsRouter from './routes/registrations.js';
import usersRouter from './routes/users.js';
import chatRouter from './routes/chat.js';

import errorHandler from './middlewares/errorHandler.js';

import './migrate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.set('env', process.env.NODE_ENV || 'development');
app.use(morgan('dev'));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use('/uploads', express.static(
  path.join(__dirname, '..', 'public', 'uploads')
));

app.use('/api/auth', authRouter);
app.use('/api/events', eventsRouter);
app.use('/api/registrations', registrationsRouter);
app.use('/api/users', usersRouter);
app.use('/api/chat', chatRouter);


app.use((req, res, next) => {
  next(createError(404, 'Route not found'));
});

app.use(errorHandler);

app.use((err, req, res, next) => {
  const isDev = req.app.get('env') === 'development';

  res.status(err.status || 500).json({
    status: 'error',
    message: err.message,
    ...(isDev && { stack: err.stack })
  });
});

export default app;