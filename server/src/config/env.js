import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_DIR = path.resolve(__dirname, '..', '..');
const ROOT_DIR = path.resolve(__dirname, '..', '..', '..');

// Load .env from project root first, then server/.env if present (no-op in Vercel/Render where env vars are injected)
dotenv.config({ path: path.join(ROOT_DIR, '.env') });
dotenv.config({ path: path.join(SERVER_DIR, '.env') });

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number.parseInt(process.env.PORT || '3001', 10) || 3001,
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  corsOrigin: (process.env.CORS_ORIGIN || '*').trim(),
  serverDir: SERVER_DIR,
  rootDir: ROOT_DIR,
  isVercel: Boolean(process.env.VERCEL),
};
