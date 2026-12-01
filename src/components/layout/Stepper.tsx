import React from 'react';
import { Check } from 'lucide-react';

interface StepperProps {
  currentStep: 1 | 2 | 3;
  canAccessStep2: boolean;
  canAccessStep3: boolean;
  onSelectStep: (step: 1 | 2 | 3) => void;
}

const STEPS: Array<{ step: 1 | 2 | 3; title: string; subtitle: string }> = [
  { step: 1, title: 'Kop, Logo & Pengesahan', subtitle: 'Identitas sekolah & penandatangan' },
  { step: 2, title: 'Jadwal & Data Peserta', subtitle: 'Jadwal ringkas, Excel/CSV & foto' },
  { step: 3, title: 'Preview & Cetak', subtitle: 'Kartu Peserta & Daftar Hadir PDF' },
];

export const Stepper: React.FC<StepperProps> = ({
  currentStep,
  canAccessStep2,
  canAccessStep3,
  onSelectStep,
}) => {
  const isAccessible = (step: 1 | 2 | 3) => {
    if (step === 1) return true;
    if (step === 2) return canAccessStep2;
    return canAccessStep2 && canAccessStep3;
  };

  return (
    <nav aria-label="Tahapan Wizard" className="w-full">
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-3">
        {STEPS.map(({ step, title, subtitle }) => {
          const active = currentStep === step;
          const completed = currentStep > step;
          const accessible = isAccessible(step);

          return (
            <li key={step}>
              <button
                type="button"
                disabled={!accessible}
                onClick={() => accessible && onSelectStep(step)}
                className={`w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded-xl border transition-colors ${
                  active
                    ? 'bg-blue-50 border-blue-600 text-blue-950 ring-1 ring-blue-600'
                    : completed
                      ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950 hover:bg-emerald-50'
                      : accessible
                        ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    active
                      ? 'bg-blue-600 text-white'
                      : completed
                        ? 'bg-emerald-600 text-white'
                        : accessible
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  {completed ? <Check className="w-4 h-4" /> : step}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold truncate">{title}</span>
                  <span className="block text-xs opacity-75 truncate">{subtitle}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
