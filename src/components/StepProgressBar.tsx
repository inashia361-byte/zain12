import { Check } from 'lucide-react';

interface StepProgressBarProps {
  uidVerified: boolean;
  packageSelected: boolean;
  tidValid: boolean;
}

export function StepProgressBar({
  uidVerified,
  packageSelected,
  tidValid,
}: StepProgressBarProps) {
  const steps = [
    { id: 'step-1', num: 1, label: 'Player UID', done: uidVerified },
    { id: 'step-2', num: 2, label: 'Package', done: packageSelected },
    { id: 'step-3', num: 3, label: 'Payment TID', done: tidValid },
    {
      id: 'step-4',
      num: 4,
      label: 'Buy Now',
      done: uidVerified && packageSelected && tidValid,
    },
  ];

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav
      aria-label="Top-up checkout progress"
      className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-1"
    >
      <div className="grid grid-cols-4 gap-2">
        {steps.map((step) => (
          <button
            key={step.id}
            type="button"
            onClick={() => jumpTo(step.id)}
            className={`min-h-[42px] px-2.5 sm:px-3.5 py-2 rounded-xl border text-left flex items-center gap-2 transition-colors cursor-pointer ${
              step.done
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                : 'bg-[#1E293B] border-slate-800 hover:border-slate-700 text-slate-300'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-md text-[11px] font-bold flex items-center justify-center shrink-0 ${
                step.done
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              {step.done ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : step.num}
            </span>
            <span className="text-[11px] sm:text-xs font-semibold truncate">
              {step.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
