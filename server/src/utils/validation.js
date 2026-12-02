export const ALLOWED_TARGET_ROLES = [
  'All Staff',
  'Sales/Agent',
  'Marketing',
  'Product/Tech',
];

export const ALLOWED_DIFFICULTIES = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const ALLOWED_LANGUAGES = [
  'English',
  'Bahasa Indonesia',
];

export const MIN_QUESTIONS = 3;
export const MAX_QUESTIONS = 10;
export const MIN_TOPIC_LENGTH = 3;
export const MAX_TOPIC_LENGTH = 200;

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/gi,
  /disregard\s+(all\s+)?(previous|prior|above)\s+instructions?/gi,
  /system\s*prompt/gi,
  /<\s*\/?\s*(system|assistant|user|quiz_parameters|topic)[^>]*>/gi,
];

/**
 * Strips control characters, HTML tags, and common prompt-injection directives
 * from user-supplied text while preserving legitimate PropTech terms.
 */
export function sanitizeText(value) {
  if (typeof value !== 'string') {
    return '';
  }

  let cleaned = value
    // Remove ASCII control characters (except spaces)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    // Strip HTML/XML angle-bracket tags
    .replace(/<[^>]*>/g, ' ')
    // Remove markdown code fences that could confuse prompt boundaries
    .replace(/```+/g, ' ');

  for (const pattern of INJECTION_PATTERNS) {
    cleaned = cleaned.replace(pattern, ' ');
  }

  return cleaned.replace(/\s+/g, ' ').trim();
}

/**
 * Validates and normalizes incoming quiz generation parameters.
 * Returns { valid: true, data } or { valid: false, errors }.
 */
export function validateAndSanitizeQuizRequest(body) {
  const errors = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      valid: false,
      errors: [{ field: 'body', message: 'Request body must be a JSON object.' }],
    };
  }

  const topic = sanitizeText(body.topic);
  if (topic.length < MIN_TOPIC_LENGTH || topic.length > MAX_TOPIC_LENGTH) {
    errors.push({
      field: 'topic',
      message: `Topic must be between ${MIN_TOPIC_LENGTH} and ${MAX_TOPIC_LENGTH} characters after sanitization.`,
    });
  }

  const targetRole = typeof body.target_role === 'string' ? body.target_role.trim() : '';
  if (!ALLOWED_TARGET_ROLES.includes(targetRole)) {
    errors.push({
      field: 'target_role',
      message: `target_role must be one of: ${ALLOWED_TARGET_ROLES.join(', ')}.`,
    });
  }

  const difficulty = typeof body.difficulty === 'string' ? body.difficulty.trim() : '';
  if (!ALLOWED_DIFFICULTIES.includes(difficulty)) {
    errors.push({
      field: 'difficulty',
      message: `difficulty must be one of: ${ALLOWED_DIFFICULTIES.join(', ')}.`,
    });
  }

  const language = typeof body.language === 'string' ? body.language.trim() : 'English';
  if (!ALLOWED_LANGUAGES.includes(language)) {
    errors.push({
      field: 'language',
      message: `language must be one of: ${ALLOWED_LANGUAGES.join(', ')}.`,
    });
  }

  const parsedNum = Number(body.num_questions);
  if (
    !Number.isInteger(parsedNum) ||
    parsedNum < MIN_QUESTIONS ||
    parsedNum > MAX_QUESTIONS
  ) {
    errors.push({
      field: 'num_questions',
      message: `num_questions must be an integer between ${MIN_QUESTIONS} and ${MAX_QUESTIONS}.`,
    });
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      topic,
      target_role: targetRole,
      difficulty,
      language,
      num_questions: parsedNum,
    },
  };
}

/**
 * Validates parsed LLM JSON output against all required quiz contract invariants.
 * Throws a descriptive Error if any field fails structural or semantic checks.
 */
export function validateQuizPayload(payload, expectedQuestionCount) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Quiz payload must be a JSON object.');
  }

  const requiredTopLevelStrings = ['quiz_title', 'topic', 'target_role', 'difficulty'];
  for (const key of requiredTopLevelStrings) {
    if (typeof payload[key] !== 'string' || payload[key].trim().length === 0) {
      throw new Error(`Missing or empty string field: "${key}".`);
    }
  }

  if (!Array.isArray(payload.questions) || payload.questions.length === 0) {
    throw new Error('Field "questions" must be a non-empty array.');
  }

  if (
    typeof expectedQuestionCount === 'number' &&
    payload.questions.length !== expectedQuestionCount
  ) {
    throw new Error(
      `Expected ${expectedQuestionCount} questions, received ${payload.questions.length}.`
    );
  }

  const normalizedQuestions = payload.questions.map((item, idx) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error(`Question at index ${idx} must be an object.`);
    }

    if (typeof item.question !== 'string' || item.question.trim().length === 0) {
      throw new Error(`Question ${idx + 1} is missing question text.`);
    }

    if (!Array.isArray(item.options) || item.options.length !== 4) {
      throw new Error(`Question ${idx + 1} must have exactly 4 options.`);
    }

    const cleanedOptions = item.options.map((opt, optIdx) => {
      if (typeof opt !== 'string' || opt.trim().length === 0) {
        throw new Error(`Question ${idx + 1} option ${optIdx + 1} must be a non-empty string.`);
      }
      return opt.trim();
    });

    if (
      !Number.isInteger(item.correct_index) ||
      item.correct_index < 0 ||
      item.correct_index > 3
    ) {
      throw new Error(`Question ${idx + 1} has invalid correct_index (must be 0-3).`);
    }

    if (typeof item.explanation !== 'string' || item.explanation.trim().length === 0) {
      throw new Error(`Question ${idx + 1} is missing an explanation.`);
    }

    if (typeof item.category_tag !== 'string' || item.category_tag.trim().length === 0) {
      throw new Error(`Question ${idx + 1} is missing a category_tag.`);
    }

    return {
      question: item.question.trim(),
      options: cleanedOptions,
      correct_index: item.correct_index,
      explanation: item.explanation.trim(),
      category_tag: item.category_tag.trim(),
    };
  });

  return {
    quiz_title: payload.quiz_title.trim(),
    topic: payload.topic.trim(),
    target_role: payload.target_role.trim(),
    difficulty: payload.difficulty.trim(),
    questions: normalizedQuestions,
  };
}
