import { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  ListChecks,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ExportToolbar } from './ExportToolbar.jsx';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function QuestionCard({ question, questionIndex, totalQuestions, selectedIndex, onSelect }) {
  const isAnswered = typeof selectedIndex === 'number';
  const isCorrect = isAnswered && selectedIndex === question.correct_index;

  return (
    <article className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#64748B] tabular-nums">
          Question {questionIndex + 1} of {totalQuestions}
        </span>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#EEF5FF] text-[#1D7AFC] border border-[#DBEAFE]">
          {question.category_tag}
        </span>
      </div>

      <h3 className="text-base sm:text-lg font-semibold text-[#0A2540] leading-snug">
        {question.question}
      </h3>

      <div className="space-y-2.5" role="radiogroup" aria-label={`Question ${questionIndex + 1} options`}>
        {question.options.map((optionText, optIndex) => {
          const letter = OPTION_LETTERS[optIndex] || String(optIndex + 1);
          const isThisSelected = selectedIndex === optIndex;
          const isThisCorrect = optIndex === question.correct_index;

          let containerClass =
            'border-[#CBD5E1] bg-white hover:border-[#1D7AFC] hover:bg-[#F8FBFF] text-[#0A2540]';
          let badgeClass = 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]';

          if (isAnswered) {
            if (isThisCorrect) {
              containerClass = 'border-[#0E9F6E] bg-[#ECFDF5] text-[#065F46]';
              badgeClass = 'bg-[#0E9F6E] text-white border-[#0E9F6E]';
            } else if (isThisSelected && !isThisCorrect) {
              containerClass = 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
              badgeClass = 'bg-[#DC2626] text-white border-[#DC2626]';
            } else {
              containerClass = 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] opacity-80';
              badgeClass = 'bg-[#E2E8F0] text-[#64748B] border-[#CBD5E1]';
            }
          }

          return (
            <button
              key={optIndex}
              type="button"
              disabled={isAnswered}
              onClick={() => onSelect(questionIndex, optIndex)}
              aria-checked={isThisSelected}
              role="radio"
              className={`w-full text-left flex items-start gap-3 p-3.5 rounded-lg border transition-colors ${
                isAnswered ? 'cursor-default' : 'cursor-pointer'
              } ${containerClass}`}
            >
              <span
                className={`w-7 h-7 rounded-md border text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${badgeClass}`}
              >
                {letter}
              </span>
              <span className="flex-1 text-sm font-medium leading-relaxed">
                {optionText}
              </span>
              {isAnswered && isThisCorrect && (
                <CheckCircle2
                  className="w-5 h-5 text-[#0E9F6E] shrink-0 mt-0.5"
                  aria-label="Correct answer"
                />
              )}
              {isAnswered && isThisSelected && !isThisCorrect && (
                <XCircle
                  className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5"
                  aria-label="Incorrect selection"
                />
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div
          aria-live="polite"
          className={`rounded-lg border p-4 text-sm leading-relaxed ${
            isCorrect
              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
              : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#1E293B]'
          }`}
        >
          <p className="font-semibold flex items-center gap-1.5 mb-1">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#0E9F6E]" aria-hidden="true" />
                <span>Correct — 99 Group / Rumah123 Context</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                <span>
                  Incorrect (Correct answer: {OPTION_LETTERS[question.correct_index]}) — 99 Group /
                  Rumah123 Context
                </span>
              </>
            )}
          </p>
          <p className="text-xs sm:text-sm opacity-95">{question.explanation}</p>
        </div>
      )}
    </article>
  );
}

export function QuizPlayer({ quiz, onResetToNew }) {
  const [viewMode, setViewMode] = useState('step'); // 'step' | 'all'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showSummary, setShowSummary] = useState(false);

  const totalQuestions = quiz.questions.length;
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === totalQuestions;

  const stats = useMemo(() => {
    let correctCount = 0;
    const categoryStats = {};

    quiz.questions.forEach((q, idx) => {
      const tag = q.category_tag || 'General';
      if (!categoryStats[tag]) {
        categoryStats[tag] = { total: 0, correct: 0 };
      }
      categoryStats[tag].total += 1;

      if (answers[idx] === q.correct_index) {
        correctCount += 1;
        categoryStats[tag].correct += 1;
      }
    });

    const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    let tierLabel = 'Needs Review';
    if (percentage >= 80) tierLabel = 'PropTech Master';
    else if (percentage >= 60) tierLabel = 'Strong Foundation';

    return { correctCount, percentage, tierLabel, categoryStats };
  }, [answers, quiz.questions, totalQuestions]);

  function handleSelectOption(questionIdx, optionIdx) {
    setAnswers((prev) => {
      if (typeof prev[questionIdx] === 'number') return prev;
      return { ...prev, [questionIdx]: optionIdx };
    });
  }

  function handleRetake() {
    setAnswers({});
    setCurrentIndex(0);
    setShowSummary(false);
  }

  const progressPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  return (
    <section className="space-y-5" aria-label="Interactive Quiz Workspace">
      {/* Quiz Header & Export Controls */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#0A2540] text-white">
                {quiz.target_role}
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#EEF5FF] text-[#1D7AFC] border border-[#DBEAFE]">
                {quiz.difficulty}
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#F1F5F9] text-[#334155] tabular-nums">
                {totalQuestions} Questions
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-[#0A2540] tracking-tight">
              {quiz.quiz_title}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Topic: <span className="font-medium text-[#334155]">{quiz.topic}</span>
            </p>
          </div>

          <div className="shrink-0">
            <ExportToolbar quiz={quiz} />
          </div>
        </div>

        {/* Mode Switcher & Progress */}
        <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            className="inline-flex rounded-lg bg-[#F1F5F9] p-1 border border-[#E2E8F0] self-start"
            role="group"
            aria-label="Quiz view mode"
          >
            <button
              type="button"
              onClick={() => {
                setViewMode('step');
                setShowSummary(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                viewMode === 'step'
                  ? 'bg-white text-[#0A2540] shadow-xs'
                  : 'text-[#64748B] hover:text-[#0A2540]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>One-by-One</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('all');
                setShowSummary(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                viewMode === 'all'
                  ? 'bg-white text-[#0A2540] shadow-xs'
                  : 'text-[#64748B] hover:text-[#0A2540]'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All-at-Once</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold text-[#334155] tabular-nums">
            <span>
              Answered: {answeredCount}/{totalQuestions}
            </span>
            <span className="text-[#CBD5E1]">|</span>
            <span className="text-[#0E9F6E]">
              Score: {stats.correctCount}/{answeredCount || 0}
            </span>
          </div>
        </div>

        <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#1D7AFC] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Final Score Summary */}
      {(showSummary || (viewMode === 'all' && allAnswered)) && (
        <div className="bg-[#0A2540] text-white rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#1D7AFC] flex items-center justify-center shrink-0">
                <Award className="w-6 h-6 text-white" aria-hidden="true" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#93C5FD]">
                  Assessment Complete · {stats.tierLabel}
                </span>
                <h3 className="text-2xl font-bold tabular-nums">
                  {stats.correctCount} / {totalQuestions} Correct ({stats.percentage}%)
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14395E] hover:bg-[#1C4B7A] text-white text-xs font-semibold border border-[#2B5D8F] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retake Quiz</span>
              </button>
              {onResetToNew && (
                <button
                  type="button"
                  onClick={onResetToNew}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-[#0A2540] hover:bg-[#F1F5F9] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>Build New Topic</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-[#1D446B]">
            {Object.entries(stats.categoryStats).map(([tag, cat]) => (
              <div
                key={tag}
                className="bg-[#113254] border border-[#224C75] rounded-lg px-3.5 py-2.5 flex items-center justify-between text-xs"
              >
                <span className="font-medium text-[#E2E8F0] truncate pr-2">{tag}</span>
                <span className="font-bold text-[#93C5FD] tabular-nums shrink-0">
                  {cat.correct}/{cat.total}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Question Area */}
      {viewMode === 'step' && !showSummary && (
        <div className="space-y-4">
          <QuestionCard
            question={quiz.questions[currentIndex]}
            questionIndex={currentIndex}
            totalQuestions={totalQuestions}
            selectedIndex={answers[currentIndex]}
            onSelect={handleSelectOption}
          />

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((idx) => Math.max(0, idx - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0A2540] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-1.5">
              {quiz.questions.map((_, idx) => {
                const answered = typeof answers[idx] === 'number';
                const right = answered && answers[idx] === quiz.questions[idx].correct_index;
                let dotColor = 'bg-[#CBD5E1]';
                if (idx === currentIndex) dotColor = 'bg-[#0A2540] ring-2 ring-[#1D7AFC]/40';
                else if (answered && right) dotColor = 'bg-[#0E9F6E]';
                else if (answered && !right) dotColor = 'bg-[#DC2626]';

                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Jump to question ${idx + 1}`}
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${dotColor}`}
                  />
                );
              })}
            </div>

            {currentIndex < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((idx) => Math.min(totalQuestions - 1, idx + 1))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0A2540] hover:bg-[#133A63] text-white text-xs font-semibold cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={() => setShowSummary(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0E9F6E] hover:bg-[#0B875E] disabled:bg-[#94A3B8] disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
              >
                <Award className="w-4 h-4" aria-hidden="true" />
                <span>View Final Score</span>
              </button>
            )}
          </div>
        </div>
      )}

      {viewMode === 'all' && (
        <div className="space-y-4">
          {quiz.questions.map((question, idx) => (
            <QuestionCard
              key={idx}
              question={question}
              questionIndex={idx}
              totalQuestions={totalQuestions}
              selectedIndex={answers[idx]}
              onSelect={handleSelectOption}
            />
          ))}
        </div>
      )}
    </section>
  );
}
