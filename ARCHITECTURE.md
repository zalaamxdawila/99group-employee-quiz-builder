# Architecture & Technical Reflection — 99 Group Employee Quiz Builder

## 1. High-Level Architecture

### ASCII System Diagram

```text
+------------------------------------------------------------------------------+
|                            CLIENT (React + Vite)                             |
|                                                                              |
|  +-----------------------+    +-------------------------------------------+  |
|  | QuizForm              |    | QuizPlayer                                |  |
|  | - Topic + Presets     |    | - One-by-One / All-at-Once Toggle         |  |
|  | - Target Department   |    | - Instant Semantic Feedback (Green/Red)   |  |
|  | - Difficulty          |    | - 99 Group / Rumah123 Contextual Notes    |  |
|  | - Language (EN / ID)  |    | - Score Summary + Category Breakdown      |  |
|  | - Questions (3 - 10)  |    | - ExportToolbar (Markdown / JSON)         |  |
|  +-----------+-----------+    +---------------------+---------------------+  |
|              |                                      ^                        |
|              v                                      |                        |
|        fetch('/api/generate-quiz')                  |                        |
+--------------+--------------------------------------+------------------------+
               |                                      |
               v                                      | JSON Response
+--------------+--------------------------------------+------------------------+
|                        SERVER (Node.js + Express)                            |
|                                                                              |
|  [1] Security & Edge Layer                                                   |
|      helmet() -> cors() -> express.json(16kb) -> rateLimit(20 req/min)       |
|                                     |                                        |
|                                     v                                        |
|  [2] Input Sanitization & Boundary Validation (sanitize.js / validation.js)  |
|      - Strip control chars, HTML tags, code fences, injection phrases        |
|      - Enforce topic length (3..200) & strict enums/integer bounds           |
|                                     |                                        |
|                                     v                                        |
|  [3] Prompt Loader + Gemini Service (promptLoader.js / geminiQuizService.js) |
|      - Loads /prompts/system_prompt.txt & /prompts/user_prompt_template.txt  |
|      - Calls @google/genai (gemini-2.5-flash) with responseSchema            |
|      - parseModelJson() + validateQuizPayload()                              |
|      - Auto-Retry up to 3 total attempts on parse/schema mismatch            |
+-------------------------------------+----------------------------------------+
                                      |
                                      v
                        +---------------------------+
                        | Google Gemini API         |
                        | Model: gemini-2.5-flash   |
                        | Mode: Structured Outputs  |
                        +---------------------------+
```

### Mermaid Flow & Sequence Diagram

```mermaid
flowchart LR
    U[Employee / L&D Trainer] --> UI[React + Tailwind Frontend]
    UI -->|POST /api/generate-quiz| SEC[Helmet + CORS + Rate Limiter]
    SEC --> SAN[Input Sanitization & Enum Validation]
    SAN -->|Invalid| ERR400[HTTP 400 Structured Error]
    SAN -->|Valid| SVC[Gemini Quiz Service]
    PROMPTS[(/prompts/*.txt)] --> SVC
    SCHEMA[(quizSchema.js)] --> SVC
    SVC -->|Structured Output Request| GEMINI[Gemini 2.5 Flash API]
    GEMINI -->|JSON Text| PARSE[JSON Parse & Semantic Validator]
    PARSE -->|Parse/Schema Error & Attempts < 3| SVC
    PARSE -->|Valid Quiz| UI
    UI --> PLAY[Interactive Quiz Player]
    UI --> EXP[Markdown & JSON Export]
```

```mermaid
sequenceDiagram
    autonumber
    participant User as L&D Trainer / Employee
    participant Client as React UI (/client)
    participant API as Express Middleware (/server)
    participant GeminiSvc as GeminiQuizService
    participant LLM as Gemini 2.5 Flash (@google/genai)

    User->>Client: Fill Topic, Dept, Difficulty, Language, Count
    Client->>API: POST /api/generate-quiz (JSON)
    API->>API: Rate limit + sanitizeText() + validate enums
    alt Invalid Input
        API-->>Client: 400 Bad Request (VALIDATION_ERROR)
    else Valid Input
        API->>GeminiSvc: generateQuizWithGemini(sanitizedInput)
        GeminiSvc->>GeminiSvc: Load /prompts/*.txt & render <quiz_parameters>
        loop Attempt 1..3 (Auto-Retry on Parse/Schema Failure)
            GeminiSvc->>LLM: models.generateContent(responseMimeType: application/json, responseSchema)
            LLM-->>GeminiSvc: JSON response text
            GeminiSvc->>GeminiSvc: parseModelJson() + validateQuizPayload()
        end
        GeminiSvc-->>API: Validated Quiz JSON + _meta
        API-->>Client: 200 OK (Quiz JSON)
        Client-->>User: Interactive Quiz + Markdown/JSON Export
    end
```

---

## 2. Module Responsibilities

| Layer | File(s) | Responsibility |
| --- | --- | --- |
| **Prompt Artifacts** | `prompts/system_prompt.txt`, `prompts/user_prompt_template.txt` | Defines 99 Group / Rumah123 L&D persona, role calibration, difficulty rules, bilingual accuracy, and XML-delimited `<quiz_parameters>` input boundaries. Loaded directly at runtime by `promptLoader.js` so documentation and production prompts never drift. |
| **Schema Contract** | `server/src/schemas/quizSchema.js` | Declares `quizResponseSchema` using `@google/genai` `Type` enum (`OBJECT`, `ARRAY`, `STRING`, `INTEGER`) to constrain decoding at the Gemini API layer. |
| **Sanitization & Validation** | `server/src/utils/validation.js`, `server/src/middleware/sanitize.js` | Neutralizes control characters, HTML tags, code fences, and common prompt-injection phrases; validates enums and question counts (`3–10`); performs post-parse invariant checks (`options.length === 4`, `0 <= correct_index <= 3`, exact question count). |
| **Retry & Resilience** | `server/src/services/geminiQuizService.js` | Executes up to 3 attempts (`maxRetries = 2`) with exponential backoff (`450ms * attempt`) and injects a corrective retry notice if parsing or schema checks fail. Fails fast on 400/401/403 authentication errors. |
| **Frontend UI** | `client/src/components/*`, `client/src/utils/exportQuiz.js` | Implements a corporate navy/white interface with preset shortcuts, dual interactive modes (**One-by-One** and **All-at-Once**), category-level score breakdown, and deterministic Markdown/JSON exporters. |
| **Deployment Adapters** | `api/index.js`, `vercel.json`, `render.yaml` | Enables zero-auth public deployment on either Vercel (static `client/dist` + serverless `/api/*`) or Render (single Node service serving API + `client/dist`). |

---

## 3. Technical Reflection (AI Assessment — Option C)

### 1. Why Structured Outputs (`responseSchema`) + Post-Parse Validation?
Relying purely on prompt instructions like *"Return valid JSON only"* causes brittle edge cases (markdown fences, trailing commas, wrong option counts, or stringified indices). Using `@google/genai`'s `responseMimeType: "application/json"` paired with `responseSchema` constrains token generation to valid JSON syntax and required keys. However, JSON Schema alone cannot guarantee semantic invariants such as **exact array length** (`questions.length === num_questions` and `options.length === 4`) or **value range** (`0 <= correct_index <= 3`). Combining `responseSchema` with `validateQuizPayload()` and an automatic retry loop closes that gap cleanly.

### 2. Prompt Injection & Untrusted Input Boundaries
Because `topic` is free-text user input, it is treated as untrusted data at two layers:
1. **Deterministic sanitization (`sanitizeText`)**: Strips ASCII control bytes, HTML tags, markdown fences, and known override phrases before the text reaches the prompt renderer.
2. **Structural delimiting (`<topic>{{topic}}</topic>`)**: Wraps user input inside explicit XML tags in `user_prompt_template.txt` while `system_prompt.txt` instructs the model to treat `<topic>` purely as subject matter.

### 3. Why Express + React/Vite Instead of a Full-Stack Framework Monolith?
Separating `/server` (Express) and `/client` (React + Vite) keeps the API boundary explicit, lightweight, and portable across hosting providers:
- Locally, Vite's dev proxy forwards `/api` seamlessly to Express on port `3001`.
- On **Vercel**, `api/index.js` wraps the exact same Express app as a serverless function alongside `client/dist`.
- On **Render**, Express serves `client/dist` directly in production without needing a separate static-site service.

### 4. Trade-offs & Production Next Steps
- **Stateless by design**: No database or login is required, making public evaluation effortless. In a real 99 Group LMS rollout, adding SSO (Google Workspace), quiz persistence (PostgreSQL/Firestore), and completion analytics per department would be straightforward extensions.
- **Ground-truth enrichment (RAG)**: While `gemini-2.5-flash` handles general PropTech, KPR, and digital marketing concepts well, connecting a lightweight retrieval step over internal Rumah123 SOPs and quarterly Jakarta market reports would anchor company-specific numbers and policy dates even more accurately.
- **Rate limiting**: An in-memory `express-rate-limit` policy (20 requests/minute/IP) protects the Gemini API key on public demos; multi-instance production deployments should back this with Redis.
