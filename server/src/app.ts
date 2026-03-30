import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { rateLimit } from 'express-rate-limit';
import authRoutes from './routes/auth.routes';
import languageRoutes from './routes/language.routes';
import executeRoutes from './routes/execute.routes';
import snippetRoutes from './routes/snippet.routes';
import shareRoutes from './routes/share.routes';
import adminRoutes from './routes/admin.routes';

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const localhostPattern = /^https?:\/\/localhost(?::\d+)?$/;

app.use(helmet());
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    const isLocalDevOrigin = process.env.NODE_ENV !== 'production' && !!origin && localhostPattern.test(origin);
    if (!origin || allowedOrigins.includes(origin) || isLocalDevOrigin) {
      callback(null, true);
      return;
    }
    callback(new Error('CORS origin not allowed'));
  },
}));
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));

app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));
app.use('/auth', authRoutes);
app.use('/languages', languageRoutes);
app.use('/execute', executeRoutes);
app.use('/snippets', snippetRoutes);
app.use('/share', shareRoutes);
app.use('/admin', adminRoutes);

app.use((req, res) => res.status(404).json({ message: `${req.method} ${req.path} not found` }));
app.use((err: Error & { statusCode?: number }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack || err.message);
  res.status(err.statusCode || 500).json({ message: err.message || 'Internal server error' });
});

export default app;
