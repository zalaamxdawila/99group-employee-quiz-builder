# 99 Group Employee Quiz Builder

An AI-powered internal training and assessment quiz generator built for **99 Group / Rumah123** teams (**AI Assessment — Option C**).  
Generate role-calibrated, scenario-based multiple-choice quizzes in seconds using **Google Gemini 2.5 Flash** with **Structured Outputs**, take them interactively in the browser, and export them as **Markdown** or **JSON**.

---

## Key Features

- **Structured Gemini Generation (`gemini-2.5-flash`)**: Uses the official `@google/genai` SDK with `responseMimeType: "application/json"` and strict `responseSchema` enforcement.
- **Defense-in-Depth Input Sanitization & Auto-Retry**: Strips control characters, HTML tags, and prompt-injection patterns at the API boundary, and automatically retries up to 3 total attempts if JSON parsing or semantic validation fails.
- **99 Group / Rumah123 Corporate UI**: Built with React, Vite, and Tailwind CSS using a clean deep-navy (`#0A2540`) and crisp white visual system.
- **Interactive Quiz Player**:
  - Switch between **One-by-One** and **All-at-Once** answering modes.
  - Instant right/wrong feedback with contextual 99 Group / Rumah123 explanations and `category_tag` labels.
  - Final score summary with percentage, tier badge, and category breakdown.
- **One-Click Exports**: **Copy as Markdown** and **Download JSON** directly from the workspace.
- **Zero-Auth Public Deployment**: Ready to deploy immediately to **Vercel** or **Render** without login walls.

---

## Project Structure

```text
99group-employee-quiz-builder/
├── api/
│   └── index.js                      # Vercel Serverless entry point wrapping Express app
├── client/                           # React + Vite + Tailwind CSS v4 frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       │   ├── ErrorBanner.jsx
│       │   ├── ExportToolbar.jsx
│       │   ├── Header.jsx
│       │   ├── QuizForm.jsx
│       │   ├── QuizPlayer.jsx
│       │   └── QuizSkeleton.jsx
│       ├── constants/presets.js
│       ├── services/quizApi.js
│       └── utils/exportQuiz.js
├── prompts/                          # Raw prompt artifacts loaded by the server
│   ├── system_prompt.txt
│   └── user_prompt_template.txt
├── samples/                          # Reference generated quiz outputs
│   ├── sample_quiz_output.json
│   └── sample_quiz_output.md
├── scripts/
│   └── dev.mjs                       # Concurrent local dev launcher (server + client)
├── server/                           # Node.js + Express API server
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── index.js
│   │   ├── config/env.js
│   │   ├── middleware/sanitize.js
│   │   ├── prompts/promptLoader.js
│   │   ├── routes/quizRoutes.js
│   │   ├── schemas/quizSchema.js
│   │   ├── services/geminiQuizService.js
│   │   └── utils/validation.js
│   └── tests/
│       └── quizApi.test.js           # Node test runner suite (unit + HTTP integration)
├── .env.example
├── .gitignore
├── ARCHITECTURE.md
├── package.json
├── render.yaml
└── vercel.json
```

---

## System Overview

```text
+-------------------+       POST /api/generate-quiz       +-------------------------+
| React + Vite UI   | ----------------------------------> | Express API Server      |
| (Corporate Navy)  |                                     | - Rate Limit & Helmet   |
| - Builder Form    |                                     | - Input Sanitization    |
| - Interactive     | <---------------------------------- | - Gemini 2.5 Flash SDK  |
|   Quiz Player     |       Validated Quiz JSON           | - responseSchema +      |
| - MD/JSON Export  |                                     |   Auto-Retry (max 3x)   |
+-------------------+                                     +-------------------------+
```

For full Mermaid sequence diagrams, ASCII architecture diagrams, and technical reflection, see [`ARCHITECTURE.md`](./ARCHITECTURE.md).

---

## Local Installation & Running

### Prerequisites
- **Node.js 20+** (`node -v`)
- **npm 9+**
- A **Google Gemini API Key** from Google AI Studio

### 1. Install Dependencies
From the repository root:

```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the repository root and set your `GEMINI_API_KEY`:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY=your_actual_gemini_api_key
PORT=3001
NODE_ENV=development
GEMINI_MODEL=gemini-2.5-flash
CORS_ORIGIN=*
```

### 3. Start Development Servers
Runs the Express backend (`http://localhost:3001`) and Vite frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Vite automatically proxies `/api/*` requests to `http://localhost:3001`.

### 4. Run Tests & Production Build

```bash
# Run backend unit & HTTP integration tests
npm test

# Build frontend production bundle (client/dist)
npm run build

# Run unified production server (serves API + client/dist)
NODE_ENV=production npm start
```

---

## API Reference

### `GET /api/health`
Returns server health status and configuration readiness.

```json
{
  "status": "ok",
  "service": "99group-employee-quiz-builder",
  "model": "gemini-2.5-flash",
  "apiKeyConfigured": true,
  "timestamp": "2026-12-02T07:35:00.000Z"
}
```

### `POST /api/generate-quiz`
Generates a structured quiz for 99 Group / Rumah123 staff.

**Request Body:**
```json
{
  "topic": "Property Market Updates in Jakarta & KPR Trends",
  "target_role": "Sales/Agent",
  "difficulty": "Intermediate",
  "language": "English",
  "num_questions": 5
}
```

**Validation Constraints:**
- `topic`: string, 3–200 characters (sanitized against HTML/control chars/injection tokens)
- `target_role`: `"All Staff"` | `"Sales/Agent"` | `"Marketing"` | `"Product/Tech"`
- `difficulty`: `"Beginner"` | `"Intermediate"` | `"Advanced"`
- `language`: `"English"` | `"Bahasa Indonesia"`
- `num_questions`: integer `3`–`10`

**Response (`200 OK`):**
See [`samples/sample_quiz_output.json`](./samples/sample_quiz_output.json) for a complete output payload.

---

## Deployment (No Auth Required)

### Option A: Deploy to Vercel
This repository includes [`vercel.json`](./vercel.json) and [`api/index.js`](./api/index.js):
1. Import the GitHub repository into Vercel.
2. Add Environment Variable: `GEMINI_API_KEY`.
3. Deploy — Vercel builds `client/dist` as static assets and routes `/api/*` to the Express serverless handler.

### Option B: Deploy to Render
This repository includes [`render.yaml`](./render.yaml):
1. Create a new **Blueprint** or **Web Service** on Render connected to this repository.
2. Set the secret environment variable `GEMINI_API_KEY`.
3. Render runs `npm install && npm run build` and starts `npm start`, serving both `/api/*` and the built React SPA on the same origin.
