import React, { useRef, useState } from 'react';
import {
  FileCheck2,
  ShieldCheck,
  RotateCcw,
  Download,
  Upload,
  AlertTriangle,
} from 'lucide-react';
import { useAutosaveStatus } from '../../hooks/useAutosave';
import { useExamStore } from '../../store/examStore';
import { Stepper } from './Stepper';

interface WizardShellProps {
  canAccessStep2: boolean;
  canAccessStep3: boolean;
  onSelectStep: (step: 1 | 2 | 3) => void;
  children: React.ReactNode;
}

export const WizardShell: React.FC<WizardShellProps> = ({
  canAccessStep2,
  canAccessStep3,
  onSelectStep,
  children,
}) => {
  const currentStep = useExamStore((s) => s.currentStep);
  const config = useExamStore((s) => s.config);
  const importConfigJson = useExamStore((s) => s.importConfigJson);
  const resetAllData = useExamStore((s) => s.resetAllData);
  const addToast = useExamStore((s) => s.addToast);

  const { savedLabel, storageWarning } = useAutosaveStatus();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleExportConfig = () => {
    const json = JSON.stringify(config, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'konfigurasi-examdoc.json';
    a.click();
    URL.revokeObjectURL(url);
    addToast('success', 'Konfigurasi diekspor ke konfigurasi-examdoc.json.');
  };

  const handleImportConfig = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      importConfigJson(parsed);
    } catch {
      addToast('error', 'File JSON konfigurasi tidak valid.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-blue-700 text-white flex items-center justify-center shadow-sm">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                  ExamDoc Generator
                </h1>
                <p className="text-xs text-slate-500">
                  Kartu Peserta &amp; Daftar Hadir Ujian · 100% Client-Side
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {savedLabel ? (
                <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  {savedLabel}
                </span>
              ) : null}

              <button
                type="button"
                onClick={handleExportConfig}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                title="Ekspor konfigurasi kop, jadwal, dan pengesahan (.json)"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ekspor Konfig</span>
              </button>

              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                title="Impor konfigurasi (.json)"
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Impor Konfig</span>
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleImportConfig}
              />

              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Semua Data</span>
              </button>
            </div>
          </div>

          <Stepper
            currentStep={currentStep}
            canAccessStep2={canAccessStep2}
            canAccessStep3={canAccessStep3}
            onSelectStep={onSelectStep}
          />
        </div>
      </header>

      {storageWarning ? (
        <div className="no-print bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{storageWarning}</span>
        </div>
      ) : null}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5">{children}</main>

      <footer className="no-print bg-white border-t border-slate-200 py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Data diproses dan disimpan hanya di browser Anda. Tidak ada data yang dikirim ke server.
          </span>
          <span>ExamDoc Generator v1.0</span>
        </div>
      </footer>

      {confirmResetOpen ? (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-xl border border-slate-200">
            <h2 className="text-base font-bold text-slate-900">Reset Semua Data?</h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Seluruh data kop sekolah, logo, jadwal, tanda tangan, dan data peserta yang tersimpan
              di browser akan dihapus permanen.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  await resetAllData();
                  setConfirmResetOpen(false);
                }}
                className="px-3.5 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Ya, Hapus Semua
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
