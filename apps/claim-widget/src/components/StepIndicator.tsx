interface StepIndicatorProps {
  steps: { id: string; title: string }[];
  currentIndex: number;
  primaryColor: string;
}

export function StepIndicator({ steps, currentIndex, primaryColor }: StepIndicatorProps) {
  return (
    <div className="px-6 pt-6 pb-2">
      <div className="flex items-center justify-between">
        {steps.map((s, i) => {
          const done = i < currentIndex;
          const active = i === currentIndex;
          return (
            <div key={s.id} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center gap-1.5 min-w-0">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                    done
                      ? 'text-white shadow-sm'
                      : active
                        ? 'text-white ring-4 ring-opacity-20 shadow-md'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                  style={
                    done || active
                      ? { backgroundColor: primaryColor, ...(active ? { boxShadow: `0 0 0 4px ${primaryColor}33` } : {}) }
                      : undefined
                  }
                >
                  {done ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>
                <span
                  className={`hidden sm:block text-[10px] font-medium truncate max-w-[72px] text-center ${
                    active ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {s.title.split(' ').slice(0, 2).join(' ')}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className="flex-1 h-0.5 mx-2 rounded-full transition-colors duration-300"
                  style={{ backgroundColor: done ? primaryColor : '#e2e8f0' }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
