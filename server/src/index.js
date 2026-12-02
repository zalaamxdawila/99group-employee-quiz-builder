import app from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  console.log(
    `[99group-quiz-server] Listening on http://localhost:${env.port} (model: ${env.geminiModel})`
  );
});
