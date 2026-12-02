import { useRef, useState } from 'react';
import { BookOpenCheck, Compass, Play } from 'lucide-react';
import { ErrorBanner } from './components/ErrorBanner.jsx';
import { Header } from './components/Header.jsx';
import { QuizForm } from './components/QuizForm.jsx';
import { QuizPlayer } from './components/QuizPlayer.jsx';
import { QuizSkeleton } from './components/QuizSkeleton.jsx';
import { SAMPLE_DEMO_QUIZ } from './constants/presets.js';
import { generateQuiz } from './services/quizApi.js';

const INITIAL_FORM_STATE = {
  topic: 'Top skills of a property agent in 2026',
  target_role: 'Sales/Agent',
  difficulty: 'Intermediate',
  language: 'English',
  num_questions: 5,
};

export default function App() {
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);
  const [quiz, setQuiz] = useState(null);
  const [quizKey, setQuizKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const abortRef = useRef(null);

  async function handleGenerateQuiz() {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setErrorMessage('');

    try {
      const generated = await generateQuiz(
        {
          topic: formState.topic.trim(),
          target_role: formState.target_role,
          difficulty: formState.difficulty,
          language: formState.language,
          num_questions: formState.num_questions,
        },
        controller.signal
      );

      setQuiz(generated);
      setQuizKey((k) => k + 1);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setErrorMessage(err.message || 'Unexpected error generating quiz.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleLoadSample() {
    setErrorMessage('');
    setQuiz(SAMPLE_DEMO_QUIZ);
    setQuizKey((k) => k + 1);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB]">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Builder Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-6">
            <QuizForm
              formState={formState}
              onChange={setFormState}
              onSubmit={handleGenerateQuiz}
              isLoading={isLoading}
            />
          </aside>

          {/* Right Interactive Quiz Workspace */}
          <div className="lg:col-span-8 space-y-5">
            <ErrorBanner
              message={errorMessage}
              onDismiss={() => setErrorMessage('')}
            />

            {isLoading && <QuizSkeleton />}

            {!isLoading && quiz && (
              <QuizPlayer
                key={quizKey}
                quiz={quiz}
                onResetToNew={() => {
                  const input = document.getElementById('quiz-topic');
                  input?.focus();
                }}
              />
            )}

            {!isLoading && !quiz && (
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 sm:p-10 text-center space-y-5">
                <div className="w-14 h-14 mx-auto rounded-xl bg-[#EEF5FF] border border-[#DBEAFE] flex items-center justify-center">
                  <BookOpenCheck className="w-7 h-7 text-[#1D7AFC]" aria-hidden="true" />
                </div>

                <div className="max-w-lg mx-auto space-y-2">
                  <h2 className="text-xl font-bold text-[#0A2540]">
                    Ready to build a 99 Group training assessment
                  </h2>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    Choose a topic preset or write your own subject on the left, select
                    the target department and language, and click{' '}
                    <span className="font-semibold text-[#0A2540]">Generate Quiz</span> to
                    produce an interactive assessment powered by Gemini 2.5 Flash.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleGenerateQuiz}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0A2540] hover:bg-[#133A63] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Generate Selected Preset</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0A2540] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#1D7AFC]" aria-hidden="true" />
                    <span>Preview Sample Quiz</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white py-4 px-4 text-center text-xs text-[#64748B]">
        99 Group Employee Quiz Builder · Built for AI Assessment (Option C) · Ready for
        public deployment on Vercel &amp; Render
      </footer>
    </div>
  );
}
