import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useExamStore } from '../../store/examStore';

export const ToastContainer: React.FC = () => {
  const toasts = useExamStore((s) => s.toasts);
  const dismissToast = useExamStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-md"
      role="region"
      aria-label="Notifikasi"
    >
      {toasts.map((t) => {
        const styles =
          t.type === 'error'
            ? 'bg-red-50 border-red-300 text-red-900'
            : t.type === 'warning'
              ? 'bg-amber-50 border-amber-300 text-amber-900'
              : t.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-blue-50 border-blue-300 text-blue-900';

        const Icon =
          t.type === 'error'
            ? AlertCircle
            : t.type === 'warning'
              ? AlertTriangle
              : t.type === 'success'
                ? CheckCircle2
                : Info;

        return (
          <div
            key={t.id}
            className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 shadow-lg text-sm ${styles}`}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0" />
            <span className="flex-1">{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="opacity-70 hover:opacity-100 p-0.5"
              aria-label="Tutup notifikasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
