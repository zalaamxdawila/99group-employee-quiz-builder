import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { loadPromptTemplates, renderUserPrompt } from '../prompts/promptLoader.js';
import { quizResponseSchema } from '../schemas/quizSchema.js';
import { validateQuizPayload } from '../utils/validation.js';

export class QuizGenerationError extends Error {
  constructor(message, { statusCode = 502, code = 'GENERATION_FAILED', attempts = 1, cause } = {}) {
    super(message, { cause });
    this.name = 'QuizGenerationError';
    this.statusCode = statusCode;
    this.code = code;
    this.attempts = attempts;
  }
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Parses model text into JSON, stripping accidental markdown fences if present.
 */
export function parseModelJson(rawText) {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    throw new Error('Model returned an empty response body.');
  }

  let cleaned = rawText.trim();
  const fenceMatch = cleaned.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim();
  }

  return JSON.parse(cleaned);
}

function isNonRetryableApiError(err) {
  const status = err?.status ?? err?.statusCode ?? err?.code;
  return status === 400 || status === 401 || status === 403 || status === 'PERMISSION_DENIED';
}

/**
 * Generates a validated quiz JSON object via Gemini 2.5 Flash Structured Outputs,
 * automatically retrying if JSON parsing or semantic schema validation fails.
 */
export async function generateQuizWithGemini(
  params,
  {
    aiClient,
    maxRetries = 2,
    retryDelayMs = 450,
    sleep = defaultSleep,
    model = env.geminiModel,
  } = {}
) {
  const client =
    aiClient ||
    (() => {
      if (!env.geminiApiKey) {
        throw new QuizGenerationError(
          'GEMINI_API_KEY is not configured on the server.',
          { statusCode: 503, code: 'API_KEY_MISSING', attempts: 0 }
        );
      }
      return new GoogleGenAI({ apiKey: env.geminiApiKey });
    })();

  const { systemPrompt, userPromptTemplate } = await loadPromptTemplates();
  const baseUserPrompt = renderUserPrompt(userPromptTemplate, params);

  let lastError = null;
  const totalAttempts = maxRetries + 1;

  for (let attempt = 1; attempt <= totalAttempts; attempt += 1) {
    const retryNote =
      attempt > 1 && lastError
        ? `\n\n[RETRY NOTICE: Previous attempt failed validation (${lastError.message}). Return ONLY valid raw JSON matching the exact schema with ${params.num_questions} questions, 4 options per question, and correct_index in 0..3.]`
        : '';

    try {
      const response = await client.models.generateContent({
        model,
        contents: `${baseUserPrompt}${retryNote}`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          responseSchema: quizResponseSchema,
          temperature: attempt === 1 ? 0.4 : 0.2,
        },
      });

      const rawText = typeof response?.text === 'function' ? response.text() : response?.text;
      const parsed = parseModelJson(rawText);
      const validatedQuiz = validateQuizPayload(parsed, params.num_questions);

      // Ensure canonical metadata mirrors validated request parameters
      return {
        quiz: {
          ...validatedQuiz,
          target_role: params.target_role,
          difficulty: params.difficulty,
        },
        meta: {
          model,
          attempts: attempt,
          language: params.language,
        },
      };
    } catch (err) {
      lastError = err;

      if (err instanceof QuizGenerationError && err.code === 'API_KEY_MISSING') {
        throw err;
      }

      if (isNonRetryableApiError(err)) {
        throw new QuizGenerationError(
          'Gemini API rejected the request. Check GEMINI_API_KEY and model permissions.',
          { statusCode: 502, code: 'UPSTREAM_AUTH_ERROR', attempts: attempt, cause: err }
        );
      }

      if (attempt < totalAttempts) {
        await sleep(retryDelayMs * attempt);
      }
    }
  }

  throw new QuizGenerationError(
    `Failed to generate a valid quiz after ${totalAttempts} attempts: ${lastError?.message || 'Unknown error'}`,
    {
      statusCode: 502,
      code: 'QUIZ_PARSE_OR_SCHEMA_FAILURE',
      attempts: totalAttempts,
      cause: lastError,
    }
  );
}
