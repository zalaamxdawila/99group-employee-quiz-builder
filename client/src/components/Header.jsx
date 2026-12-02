import { Building2, Sparkles } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-[#0A2540] text-white border-b border-[#163B61]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#1D7AFC] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-base sm:text-lg tracking-tight truncate">
                99 Group
              </span>
              <span className="hidden sm:inline-block text-xs font-medium px-2 py-0.5 rounded bg-[#14395E] text-[#93C5FD] border border-[#24527E]">
                Rumah123 · L&amp;D Studio
              </span>
            </div>
            <p className="text-xs text-[#CBD5E1] truncate">
              Employee Quiz Builder &amp; Readiness Assessment
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 text-xs font-medium text-[#E2E8F0] bg-[#123355] border border-[#234C75] px-3 py-1.5 rounded-md shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
          <span>Gemini 2.5 Flash · Structured JSON</span>
        </div>
      </div>
    </header>
  );
}
