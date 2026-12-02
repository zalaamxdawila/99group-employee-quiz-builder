import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { sanitizeQuizRequestMiddleware } from '../middleware/sanitize.js';
import {
  generateQuizWithGemini,
  QuizGenerationError,
} from '../services/geminiQuizService.js';

const quizLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many quiz generation requests. Please wait a minute and try again.',
    },
  },
});

export function createQuizRouter({ quizGenerator = generateQuizWithGemini, enableRateLimit = true } = {}) {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: '99group-employee-quiz-builder',
      model: env.geminiModel,
      apiKeyConfigured: Boolean(env.geminiApiKey),
      timestamp: new Date().toISOString(),
    });
  });

  const middlewares = [
    ...(enableRateLimit ? [quizLimiter] : []),
    sanitizeQuizRequestMiddleware,
  ];

  router.post('/generate-quiz', ...middlewares, async (req, res, next) => {
    try {
      const result = await quizGenerator(req.sanitizedQuizInput);
      return res.status(200).json({
        ...result.quiz,
        _meta: result.meta,
      });
    } catch (err) {
      if (err instanceof QuizGenerationError) {
        return res.status(err.statusCode).json({
          error: {
            code: err.code,
            message: err.message,
            attempts: err.attempts,
          },
        });
      }
      return next(err);
    }
  });

  return router;
}
