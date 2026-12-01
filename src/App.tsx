import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye } from 'lucide-react';
import { resolveCardsPerPage } from './domain/paginateCards';
import { scheduleSchema, step1Schema } from './domain/schemas';
import { ParticipantCard } from './components/documents/ParticipantCard';
import { LetterheadFull } from './components/documents/LetterheadFull';
import { ExamForm } from './components/forms/ExamForm';
import { ProctorForm } from './components/forms/ProctorForm';
import { ScheduleForm } from './components/forms/ScheduleForm';
import { SchoolForm } from './components/forms/SchoolForm';
import { SignerForm } from './components/forms/SignerForm';
import { ToastContainer } from './components/layout/Toast';
import { WizardShell } from './components/layout/WizardShell';
import { PreviewPanel } from './components/preview/PreviewPanel';
import { ParticipantTable } from './components/table/ParticipantTable';
import { PhotoBatchUploader } from './components/upload/PhotoBatchUploader';
import { SpreadsheetUploader } from './components/upload/SpreadsheetUploader';
import { useExamStore } from './store/examStore';
import type { Participant } from './types';

const SAMPLE_PARTICIPANT: Participant = {
  id: 'sample-1',
  examNumber: '26-0001-001',
  fullName: 'AHMAD FAUZI RAMADHAN',
  studentId: '0081234567',
  className: 'IX A',
  room: 'Ruang 01',
  session: '1',
  photo: null,
};

function collectStep1Errors(config: ReturnType<typeof useExamStore.getState>['config']) {
  const result = step1Schema.safeParse({
    school: config.school,
    exam: config.exam,
    signer: config.signer,
  });
  const errors: Record<string, string> = {};
  if (!result.success) {
    for (const issue of result.error.issues) {
      const path = issue.path.join('.');
      if (!errors[path]) errors[path] = issue.message;
    }
  }
  return { valid: result.success, errors };
}

export function App() {
  const currentStep = useExamStore((s) => s.currentStep);
  const config = useExamStore((s) => s.config);
  const participants = useExamStore((s) => s.participants);
  const validationSummary = useExamStore((s) => s.validationSummary);
  const setStep = useExamStore((s) => s.setStep);
  const addToast = useExamStore((s) => s.addToast);

  const [showStep1Errors, setShowStep1Errors] = useState(false);

  const step1Validation = useMemo(() => collectStep1Errors(config), [config]);
  const step1Errors = showStep1Errors ? step1Validation.errors : {};

  const scheduleValidation = useMemo(
    () => scheduleSchema.safeParse(config.schedule),
    [config.schedule]
  );

  const canAccessStep2 = step1Validation.valid;
  const canAccessStep3 =
    step1Validation.valid &&
    scheduleValidation.success &&
    participants.length >= 1 &&
    validationSummary.blockingErrors === 0;

  const handleNextFromStep1 = () => {
    if (!step1Validation.valid) {
      setShowStep1Errors(true);
      addToast('error', 'Lengkapi seluruh kolom wajib pada Kop, Detail Ujian, dan Pengesahan.');
      return;
    }
    setShowStep1Errors(false);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextFromStep2 = () => {
    if (!scheduleValidation.success) {
      addToast(
        'error',
        scheduleValidation.error.issues[0]?.message ?? 'Periksa kembali jadwal ujian.'
      );
      return;
    }
    if (participants.length === 0) {
      addToast('error', 'Unggah atau tambahkan minimal 1 peserta terlebih dahulu.');
      return;
    }
    if (validationSummary.blockingErrors > 0) {
      addToast(
        'error',
        `Masih terdapat ${validationSummary.blockingErrors} baris error. Perbaiki atau hapus baris yang ditandai merah.`
      );
      return;
    }
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <WizardShell
        canAccessStep2={canAccessStep2}
        canAccessStep3={canAccessStep3}
        onSelectStep={(step) => {
          setStep(step);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        {currentStep === 1 ? (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-7 space-y-5">
              <SchoolForm errors={step1Errors} />
              <ExamForm errors={step1Errors} />
              <SignerForm errors={step1Errors} />

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleNextFromStep1}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm"
                >
                  Lanjut ke Jadwal &amp; Data Siswa
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <aside className="xl:col-span-5 xl:sticky xl:top-36 space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 uppercase tracking-wide">
                  <Eye className="w-4 h-4 text-blue-600" />
                  Live Preview Kop Surat
                </div>
                <div className="border border-slate-200 rounded-lg p-3 bg-white overflow-hidden">
                  <div className="origin-top-left scale-[0.55] sm:scale-[0.6] w-[180%] doc-font-classic">
                    <LetterheadFull school={config.school} />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 uppercase tracking-wide">
                  <Eye className="w-4 h-4 text-blue-600" />
                  Live Preview Contoh Kartu Peserta
                </div>
                <div className="bg-slate-100 rounded-lg p-3 flex justify-center overflow-auto">
                  <div className="shadow-sm bg-white doc-font-classic">
                    <ParticipantCard
                      participant={SAMPLE_PARTICIPANT}
                      config={config}
                      paper={config.layout.paper}
                      orientation={config.layout.orientation}
                      cardsPerPage={resolveCardsPerPage(
                        config.layout.cardsPerPage,
                        config.schedule.enabled,
                        config.layout.paper,
                        config.layout.orientation
                      )}
                    />
                  </div>
                </div>
              </div>
            </aside>
          </div>
        ) : null}

        {currentStep === 2 ? (
          <div className="space-y-5">
            <ScheduleForm />
            <SpreadsheetUploader />
            <ParticipantTable />
            <PhotoBatchUploader />
            <ProctorForm />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali ke Kop &amp; Pengesahan
              </button>

              <button
                type="button"
                onClick={handleNextFromStep2}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm disabled:opacity-50"
              >
                Lanjut ke Preview &amp; Cetak
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : null}

        {currentStep === 3 ? (
          <div className="space-y-4">
            <div className="no-print flex justify-between items-center">
              <button
                type="button"
                onClick={() => {
                  setStep(2);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali Edit Data Peserta / Jadwal
              </button>
            </div>

            <PreviewPanel />
          </div>
        ) : null}
      </WizardShell>

      <ToastContainer />
    </>
  );
}

export default App;
