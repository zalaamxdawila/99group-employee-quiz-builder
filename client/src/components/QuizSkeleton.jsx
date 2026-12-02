export function QuizSkeleton() {
  return (
    <div
      className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-6 animate-pulse"
      aria-busy="true"
      aria-label="Generating quiz questions"
    >
      <div className="space-y-3">
        <div className="h-4 w-36 bg-[#E2E8F0] rounded" />
        <div className="h-7 w-3/4 bg-[#E2E8F0] rounded" />
        <div className="flex gap-2">
          <div className="h-6 w-24 bg-[#EEF5FF] rounded-md" />
          <div className="h-6 w-24 bg-[#EEF5FF] rounded-md" />
          <div className="h-6 w-28 bg-[#EEF5FF] rounded-md" />
        </div>
      </div>

      <div className="h-2 w-full bg-[#E2E8F0] rounded-full" />

      <div className="space-y-3 pt-2">
        <div className="h-5 w-full bg-[#E2E8F0] rounded" />
        <div className="h-5 w-5/6 bg-[#E2E8F0] rounded" />
      </div>

      <div className="space-y-3">
        {[0, 1, 2, 3].map((slot) => (
          <div
            key={slot}
            className="h-14 w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
          />
        ))}
      </div>
    </div>
  );
}
