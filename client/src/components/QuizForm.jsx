import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import {
  DIFFICULTY_LEVELS,
  LANGUAGES,
  TARGET_DEPARTMENTS,
  TOPIC_PRESETS,
} from '../constants/presets.js';

export function QuizForm({
  formState,
  onChange,
  onSubmit,
  isLoading,
}) {
  const { topic, target_role, difficulty, language, num_questions } = formState;
  const trimmedLength = topic.trim().length;
  const isTopicValid = trimmedLength >= 3 && trimmedLength <= 200;

  function handlePresetClick(preset) {
    onChange({
      ...formState,
      topic: preset.topic,
      target_role: preset.recommendedRole || formState.target_role,
    });
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    if (!isTopicValid || isLoading) return;
    onSubmit();
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-5"
    >
      <div className="border-b border-[#E2E8F0] pb-4">
        <h1 className="text-lg font-bold text-[#0A2540] tracking-tight">
          Configure Training Quiz
        </h1>
        <p className="text-xs text-[#64748B] mt-1">
          Tailor scenarios for 99 Group &amp; Rumah123 teams in seconds.
        </p>
      </div>

      {/* Topic Input + Quick Presets */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="quiz-topic"
            className="block text-xs font-semibold uppercase tracking-wider text-[#334155]"
          >
            Quiz Topic
          </label>
          <span
            className={`text-xs tabular-nums ${
              trimmedLength > 200 ? 'text-[#DC2626] font-semibold' : 'text-[#64748B]'
            }`}
          >
            {trimmedLength}/200
          </span>
        </div>

        <textarea
          id="quiz-topic"
          rows={3}
          value={topic}
          onChange={(e) => onChange({ ...formState, topic: e.target.value })}
          placeholder="e.g., Top skills of a property agent in 2026"
          maxLength={220}
          required
          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D7AFC]/25 focus:border-[#1D7AFC] resize-none"
        />

        <div className="space-y-1.5 pt-1">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B]">
            <Wand2 className="w-3 h-3 text-[#1D7AFC]" aria-hidden="true" />
            Quick presets:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {TOPIC_PRESETS.map((preset) => {
              const isSelected = topic.trim() === preset.topic;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handlePresetClick(preset)}
                  className={`text-left text-xs px-2.5 py-1.5 rounded-md border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#EEF5FF] border-[#1D7AFC] text-[#0A2540] font-semibold'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#94A3B8] hover:bg-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Target Department */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#334155]">
          Target Department
        </span>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Target Department">
          {TARGET_DEPARTMENTS.map((dept) => {
            const active = target_role === dept.value;
            return (
              <button
                key={dept.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...formState, target_role: dept.value })}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border text-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0A2540] border-[#0A2540] text-white'
                    : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                {dept.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Difficulty */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#334155]">
          Difficulty
        </span>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Difficulty">
          {DIFFICULTY_LEVELS.map((level) => {
            const active = difficulty === level.value;
            return (
              <button
                key={level.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...formState, difficulty: level.value })}
                className={`px-2.5 py-2 text-xs font-semibold rounded-lg border text-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1D7AFC] border-[#1D7AFC] text-white'
                    : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                {level.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Language */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#334155]">
          Language
        </span>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Language">
          {LANGUAGES.map((lang) => {
            const active = language === lang.value;
            return (
              <button
                key={lang.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...formState, language: lang.value })}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border text-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0A2540] border-[#0A2540] text-white'
                    : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                {lang.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Number of Questions (3-10) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="num-questions"
            className="block text-xs font-semibold uppercase tracking-wider text-[#334155]"
          >
            Number of Questions
          </label>
          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-md bg-[#EEF5FF] text-[#0A2540] text-xs font-bold tabular-nums border border-[#BFDBFE]">
            {num_questions} Questions
          </span>
        </div>

        <input
          id="num-questions"
          type="range"
          min={3}
          max={10}
          step={1}
          value={num_questions}
          onChange={(e) =>
            onChange({ ...formState, num_questions: Number(e.target.value) })
          }
          className="w-full accent-[#0A2540] cursor-pointer"
        />

        <div className="flex justify-between text-[11px] text-[#64748B] tabular-nums">
          <span>3 min</span>
          <span>6</span>
          <span>10 max</span>
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={!isTopicValid || isLoading}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#0A2540] hover:bg-[#133A63] disabled:bg-[#94A3B8] disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Generating with Gemini...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
            <span>Generate Quiz</span>
          </>
        )}
      </button>
    </form>
  );
}
