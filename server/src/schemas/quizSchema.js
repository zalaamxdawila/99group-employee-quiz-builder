import { Type } from '@google/genai';

/**
 * Gemini Structured Outputs schema enforcing exact JSON contract for quiz payloads.
 */
export const quizResponseSchema = {
  type: Type.OBJECT,
  description: 'Structured internal training quiz for 99 Group / Rumah123 employees.',
  properties: {
    quiz_title: {
      type: Type.STRING,
      description: 'Concise, engaging title for the employee training quiz.',
    },
    topic: {
      type: Type.STRING,
      description: 'Normalized quiz topic matching the requested subject.',
    },
    target_role: {
      type: Type.STRING,
      description: 'Target department: All Staff, Sales/Agent, Marketing, or Product/Tech.',
    },
    difficulty: {
      type: Type.STRING,
      description: 'Quiz difficulty level: Beginner, Intermediate, or Advanced.',
    },
    questions: {
      type: Type.ARRAY,
      description: 'Ordered list of multiple-choice questions.',
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: 'Scenario-based multiple-choice question text.',
          },
          options: {
            type: Type.ARRAY,
            description: 'Exactly 4 distinct, plausible answer choices.',
            items: {
              type: Type.STRING,
            },
          },
          correct_index: {
            type: Type.INTEGER,
            description: 'Zero-based index (0, 1, 2, or 3) of the single correct option.',
          },
          explanation: {
            type: Type.STRING,
            description: '2-3 sentence rationale grounded in 99 Group / Rumah123 practices.',
          },
          category_tag: {
            type: Type.STRING,
            description: 'Short 2-4 word competency tag for the question.',
          },
        },
        required: [
          'question',
          'options',
          'correct_index',
          'explanation',
          'category_tag',
        ],
      },
    },
  },
  required: ['quiz_title', 'topic', 'target_role', 'difficulty', 'questions'],
};
