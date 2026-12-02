import { AlertCircle, X } from 'lucide-react';

export function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-lg p-4 flex items-start gap-3"
    >
      <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1 text-sm leading-relaxed">
        <p className="font-semibold">Unable to generate quiz</p>
        <p className="mt-0.5 text-[#B91C1C]">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="text-[#991B1B] hover:text-[#7F1D1D] p-1 rounded"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
