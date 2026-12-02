import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { downloadQuizJson, quizToMarkdown } from '../utils/exportQuiz.js';

export function ExportToolbar({ quiz }) {
  const [copied, setCopied] = useState(false);

  async function handleCopyMarkdown() {
    const markdown = quizToMarkdown(quiz);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(markdown);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = markdown;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'absolute';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopyMarkdown}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-[#CBD5E1] bg-white text-[#0A2540] hover:bg-[#F8FAFC] hover:border-[#94A3B8] transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-[#0E9F6E]" aria-hidden="true" />
            <span className="text-[#0E9F6E]">Copied Markdown</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5 text-[#475569]" aria-hidden="true" />
            <span>Copy as Markdown</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => downloadQuizJson(quiz)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#0A2540] text-white hover:bg-[#133A63] transition-colors cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Download JSON</span>
      </button>
    </div>
  );
}
