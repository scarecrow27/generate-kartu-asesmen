import React, { useState } from 'react';
import { PARTICIPANT_COLUMNS, getMissingRequiredColumns } from '../../domain/columnAliases';
import type { ParticipantFieldKey } from '../../types';

interface ColumnMappingDialogProps {
  headers: string[];
  initialMapping: Record<ParticipantFieldKey, string | null>;
  onCancel: () => void;
  onConfirm: (mapping: Record<ParticipantFieldKey, string | null>) => void;
}

export const ColumnMappingDialog: React.FC<ColumnMappingDialogProps> = ({
  headers,
  initialMapping,
  onCancel,
  onConfirm,
}) => {
  const [mapping, setMapping] = useState<Record<ParticipantFieldKey, string | null>>(initialMapping);

  const missing = getMissingRequiredColumns(mapping);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-lg w-full p-5 shadow-xl border border-slate-200 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Pemetaan Kolom Spreadsheet</h3>
          <p className="text-xs text-slate-600 mt-1">
            Beberapa kolom wajib tidak dikenali otomatis. Pilih kolom dari file Anda yang sesuai
            dengan kolom standar.
          </p>
        </div>

        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {PARTICIPANT_COLUMNS.map((col) => (
            <div key={col.key} className="grid grid-cols-2 gap-3 items-center">
              <label className="text-sm font-medium text-slate-800">
                {col.label}
                {col.required ? <span className="text-red-600 ml-0.5">*</span> : null}
              </label>
              <select
                value={mapping[col.key] ?? ''}
                onChange={(e) =>
                  setMapping((prev) => ({
                    ...prev,
                    [col.key]: e.target.value || null,
                  }))
                }
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white text-slate-900"
              >
                <option value="">— Tidak dipetakan —</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {missing.length > 0 ? (
          <p className="text-xs text-red-600">
            Kolom wajib belum dipetakan: {missing.map((m) => m.label).join(', ')}.
          </p>
        ) : null}

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={missing.length > 0}
            onClick={() => onConfirm(mapping)}
            className="px-3.5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            Terapkan Pemetaan
          </button>
        </div>
      </div>
    </div>
  );
};
