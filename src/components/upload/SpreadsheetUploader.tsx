import React, { useRef, useState } from 'react';
import { FileSpreadsheet, Download, Upload, AlertCircle, Trash2 } from 'lucide-react';
import { downloadParticipantTemplate } from '../../services/generateTemplate';
import {
  buildParticipantsFromMapping,
  parseSpreadsheetFile,
  type ParsedSpreadsheetRaw,
} from '../../services/parseSpreadsheet';
import { useExamStore } from '../../store/examStore';
import type { ParticipantFieldKey } from '../../types';
import { ColumnMappingDialog } from '../table/ColumnMappingDialog';

export const SpreadsheetUploader: React.FC = () => {
  const participants = useExamStore((s) => s.participants);
  const uppercaseNames = useExamStore((s) => s.uppercaseNames);
  const setParticipants = useExamStore((s) => s.setParticipants);
  const clearParticipants = useExamStore((s) => s.clearParticipants);
  const addToast = useExamStore((s) => s.addToast);

  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pendingRaw, setPendingRaw] = useState<ParsedSpreadsheetRaw | null>(null);

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const parsed = await parseSpreadsheetFile(file);
      if (parsed.rowWarning) {
        addToast('warning', parsed.rowWarning);
      }
      if (parsed.missingRequired) {
        setPendingRaw(parsed);
      } else {
        const { participants: built, summary } = buildParticipantsFromMapping(
          parsed.rows,
          parsed.autoMapping,
          { uppercaseNames }
        );
        const warnIds = new Set(
          built.filter((p) => p._warnings?.session).map((p) => p.id)
        );
        setParticipants(built, warnIds);
        addToast(
          summary.errors > 0 ? 'warning' : 'success',
          `Berhasil mengimpor ${summary.total} peserta (${summary.errors} baris error, ${summary.warnings} peringatan).`
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membaca file spreadsheet.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmMapping = (mapping: Record<ParticipantFieldKey, string | null>) => {
    if (!pendingRaw) return;
    const { participants: built, summary } = buildParticipantsFromMapping(
      pendingRaw.rows,
      mapping,
      { uppercaseNames }
    );
    const warnIds = new Set(built.filter((p) => p._warnings?.session).map((p) => p.id));
    setParticipants(built, warnIds);
    setPendingRaw(null);
    addToast('success', `Berhasil memetakan dan mengimpor ${summary.total} peserta.`);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Data Peserta Ujian (.xlsx, .xls, .csv)
            </h3>
            <p className="text-xs text-slate-500">
              Unduh template standar agar format kolom dan nol di depan NISN terjaga.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={downloadParticipantTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg hover:bg-emerald-100"
          >
            <Download className="w-3.5 h-3.5" />
            Download Template Excel
          </button>

          {participants.length > 0 ? (
            <button
              type="button"
              onClick={clearParticipants}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Kosongkan Data
            </button>
          ) : null}
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0] ?? null;
          void handleFile(file);
        }}
        className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors ${
          dragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            e.target.value = '';
            void handleFile(file);
          }}
        />
        <p className="text-sm text-slate-700 font-medium mb-1">
          {participants.length > 0
            ? 'Ingin mengganti seluruh data peserta?'
            : 'Tarik & lepaskan file Excel atau CSV ke sini'}
        </p>
        <p className="text-xs text-slate-500 mb-3">
          Format: .xlsx, .xls, .csv (UTF-8) · Maks. 5 MB · Maks. 2.000 baris peserta
        </p>
        <button
          type="button"
          disabled={loading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <Upload className="w-4 h-4" />
          {loading
            ? 'Membaca Spreadsheet...'
            : participants.length > 0
              ? 'Ganti File Excel/CSV'
              : 'Pilih File Excel / CSV'}
        </button>
      </div>

      {errorMsg ? (
        <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      {pendingRaw ? (
        <ColumnMappingDialog
          headers={pendingRaw.headers}
          initialMapping={pendingRaw.autoMapping}
          onCancel={() => setPendingRaw(null)}
          onConfirm={handleConfirmMapping}
        />
      ) : null}
    </div>
  );
};
