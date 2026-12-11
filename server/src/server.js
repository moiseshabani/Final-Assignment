import 'dotenv/config';
import process from 'node:process';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { pool } from './db.js';
import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';
import contactRoutes from './routes/contact.js';
import opportunityRoutes from './routes/opportunities.js';
import trainingSignupRoutes from './routes/trainingSignups.js';
import { isAllowedFrontendOrigin, requireSameOrigin } from './middleware/auth.js';

const app = express();
const port = Number(process.env.PORT || 5000);
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.warn('WARNING: set a JWT_SECRET of at least 32 characters in server/.env');
}
if (process.env.NODE_ENV === 'production') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('A JWT_SECRET of at least 32 characters is required in production.');
  }
  if (process.env.COOKIE_SECURE !== 'true') {
    throw new Error('COOKIE_SECURE=true is required in production.');
  }
  if (!clientUrl.startsWith('https://')) {
    throw new Error('CLIENT_URL must use HTTPS in production.');
  }
}

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => callback(null, isAllowedFrontendOrigin(origin) ? origin : false),
  credentials: true,
}));
app.use(requireSameOrigin);
app.use('/api/posts', express.json({ limit: '3mb' }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.use(
  '/api/auth',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false }),
  authRoutes,
);
app.use('/api/posts', postRoutes);
app.use(
  '/api/contact',
  rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }),
  contactRoutes,
);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/training-signups', trainingSignupRoutes);
app.use((_req, res) => res.status(404).json({ message: 'API endpoint not found.' }));
app.use((err, _req, res, _next) => {
  void _next;
  console.error(err);
  if (err.code === '42P01') {
    return res.status(503).json({
      message: 'Required database tables are missing. Verify the configured database, then run npm run db:init from the server directory.',
    });
  }
  res.status(500).json({
    message: process.env.NODE_ENV === 'production'
      ? 'An unexpected server error occurred.'
      : 'Server error. Check the backend terminal for details.',
  });
});

const server = app.listen(port, () => console.log(`Skills for Hope API running at http://localhost:${port}`));
async function shutdown() {
  server.close();
  await pool.end();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
