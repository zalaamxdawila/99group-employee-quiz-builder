import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

let cachedTemplates = null;

/**
 * Loads raw prompt templates from /prompts so runtime behavior matches documented prompts.
 */
export async function loadPromptTemplates() {
  if (cachedTemplates) {
    return cachedTemplates;
  }

  const promptsDir = path.join(env.rootDir, 'prompts');
  const [systemPrompt, userPromptTemplate] = await Promise.all([
    fs.readFile(path.join(promptsDir, 'system_prompt.txt'), 'utf-8'),
    fs.readFile(path.join(promptsDir, 'user_prompt_template.txt'), 'utf-8'),
  ]);

  cachedTemplates = {
    systemPrompt: systemPrompt.trim(),
    userPromptTemplate: userPromptTemplate.trim(),
  };

  return cachedTemplates;
}

/**
 * Renders the user prompt template by replacing {{placeholder}} tokens safely.
 */
export function renderUserPrompt(template, params) {
  const replacements = {
    topic: String(params.topic),
    target_role: String(params.target_role),
    difficulty: String(params.difficulty),
    language: String(params.language),
    num_questions: String(params.num_questions),
  };

  return template.replace(/\{\{(\w+)\}\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(replacements, key)
      ? replacements[key]
      : match
  );
}
