import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { ValidationCounts } from '../../domain/participantValidator';

interface ValidationSummaryProps {
  summary: ValidationCounts;
}

export const ValidationSummary: React.FC<ValidationSummaryProps> = ({ summary }) => {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2">
      <span className="text-slate-700">
        Total <strong>{summary.total}</strong>
      </span>
      <span className="text-slate-300">·</span>
      <span className="inline-flex items-center gap-1 text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Valid <strong>{summary.valid}</strong>
      </span>
      <span className="text-slate-300">·</span>
      <span className="inline-flex items-center gap-1 text-amber-700">
        <AlertTriangle className="w-3.5 h-3.5" />
        Peringatan <strong>{summary.warnings}</strong>
      </span>
      <span className="text-slate-300">·</span>
      <span className="inline-flex items-center gap-1 text-red-700">
        <XCircle className="w-3.5 h-3.5" />
        Error <strong>{summary.errors}</strong>
      </span>
    </div>
  );
};
