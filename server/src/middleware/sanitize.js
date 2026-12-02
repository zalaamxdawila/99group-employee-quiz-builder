import { validateAndSanitizeQuizRequest } from '../utils/validation.js';

/**
 * Validates and sanitizes POST /api/generate-quiz request bodies at the API boundary.
 */
export function sanitizeQuizRequestMiddleware(req, res, next) {
  const result = validateAndSanitizeQuizRequest(req.body);

  if (!result.valid) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid quiz generation parameters.',
        details: result.errors,
      },
    });
  }

  req.sanitizedQuizInput = result.data;
  return next();
}
