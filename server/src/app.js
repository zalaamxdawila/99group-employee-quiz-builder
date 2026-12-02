import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import helmet from 'helmet';
import { env } from './config/env.js';
import { createQuizRouter } from './routes/quizRoutes.js';

export function createApp({ quizGenerator, enableRateLimit = true } = {}) {
  const app = express();

  // Trust proxy headers when deployed behind Vercel or Render load balancers
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );

  const corsOrigins =
    env.corsOrigin === '*'
      ? '*'
      : env.corsOrigin.split(',').map((origin) => origin.trim()).filter(Boolean);

  app.use(
    cors({
      origin: corsOrigins,
      methods: ['GET', 'POST', 'OPTIONS'],
    })
  );

  app.use(express.json({ limit: '16kb' }));

  // Handle malformed JSON request bodies cleanly
  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({
        error: {
          code: 'INVALID_JSON',
          message: 'Request body contains malformed JSON.',
        },
      });
    }
    return next(err);
  });

  app.use('/api', createQuizRouter({ quizGenerator, enableRateLimit }));

  // Serve built React frontend in non-Vercel production environments (e.g. Render)
  const clientDistDir = path.join(env.rootDir, 'client', 'dist');
  if (!env.isVercel && env.nodeEnv === 'production' && fs.existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  }

  // Fallback 404 for unknown API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'API endpoint not found.',
      },
    });
  });

  // Global error handler (never leak stack traces in production)
  app.use((err, _req, res, _next) => {
    console.error('[server-error]', err);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected server error occurred while generating the quiz.',
      },
    });
  });

  return app;
}

const app = createApp();
export default app;
