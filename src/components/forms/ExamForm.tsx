import React from 'react';
import { ClipboardList } from 'lucide-react';
import { EXAM_NAME_PRESETS } from '../../domain/constants';
import { useExamStore } from '../../store/examStore';
import type { CardsPerPageOption, PaperOrientation, PaperSize, Semester } from '../../types';
import { SelectField } from './fields/SelectField';
import { TextField } from './fields/TextField';

interface ExamFormProps {
  errors: Record<string, string>;
}

const OTHER_OPTION = '__OTHER__';

export const ExamForm: React.FC<ExamFormProps> = ({ errors }) => {
  const exam = useExamStore((s) => s.config.exam);
  const layout = useExamStore((s) => s.config.layout);
  const scheduleEnabled = useExamStore((s) => s.config.schedule.enabled);
  const updateExam = useExamStore((s) => s.updateExam);
  const updateLayout = useExamStore((s) => s.updateLayout);

  const isPreset = (EXAM_NAME_PRESETS as readonly string[]).includes(exam.name);
  const selectValue = isPreset ? exam.name : OTHER_OPTION;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <ClipboardList className="w-5 h-5 text-blue-600" />
        <div>
          <h2 className="text-base font-bold text-slate-900">Detail Ujian &amp; Tata Letak</h2>
          <p className="text-xs text-slate-500">
            Atur judul asesmen, tahun pelajaran, ukuran kertas, dan kepadatan kartu.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SelectField
          id="exam-preset"
          label="Jenis / Nama Ujian"
          required
          value={selectValue}
          onChange={(val) => {
            if (val === OTHER_OPTION) {
              if (isPreset) updateExam({ name: '' });
            } else {
              updateExam({ name: val });
            }
          }}
          options={[
            ...EXAM_NAME_PRESETS.map((p) => ({ value: p, label: p })),
            { value: OTHER_OPTION, label: 'Lainnya (ketik manual)' },
          ]}
          error={isPreset ? errors['exam.name'] : undefined}
        />

        {!isPreset ? (
          <TextField
            id="exam-name-custom"
            label="Nama Ujian Manual"
            required
            value={exam.name}
            onChange={(name) => updateExam({ name })}
            maxLength={100}
            placeholder="Contoh: Penilaian Sumatif Akhir Tahun"
            error={errors['exam.name']}
          />
        ) : (
          <div className="hidden md:block" />
        )}

        <TextField
          id="exam-year"
          label="Tahun Pelajaran"
          required
          value={exam.academicYear}
          onChange={(academicYear) => updateExam({ academicYear })}
          maxLength={9}
          placeholder="2026/2027"
          helperText="Format YYYY/YYYY (tahun kedua = tahun pertama + 1)."
          error={errors['exam.academicYear']}
        />

        <SelectField
          id="exam-semester"
          label="Semester"
          required
          value={exam.semester}
          onChange={(val) => updateExam({ semester: val as Semester })}
          options={[
            { value: 'Ganjil', label: 'Ganjil' },
            { value: 'Genap', label: 'Genap' },
          ]}
        />

        <SelectField
          id="layout-paper"
          label="Ukuran Kertas"
          required
          value={layout.paper}
          onChange={(val) => updateLayout({ paper: val as PaperSize })}
          options={[
            { value: 'A4', label: 'A4 (210 × 297 mm)' },
            { value: 'F4', label: 'F4 / Folio (215 × 330 mm)' },
          ]}
        />

        <SelectField
          id="layout-orientation"
          label="Orientasi Kertas"
          required
          value={layout.orientation}
          onChange={(val) => updateLayout({ orientation: val as PaperOrientation })}
          options={[
            { value: 'portrait', label: 'Portrait (Tegak)' },
            { value: 'landscape', label: 'Landscape (Mendatar)' },
          ]}
        />

        <SelectField
          id="layout-cards-per-page"
          label="Kartu per Halaman"
          required
          value={String(layout.cardsPerPage)}
          onChange={(val) => {
            const parsed: CardsPerPageOption =
              val === 'auto' ? 'auto' : (Number(val) as 6 | 8 | 9 | 10);
            updateLayout({ cardsPerPage: parsed });
          }}
          options={[
            {
              value: 'auto',
              label: `Otomatis (${scheduleEnabled ? '6 kartu' : layout.orientation === 'landscape' ? '9 kartu' : layout.paper === 'F4' ? '10 kartu' : '8 kartu'})`,
            },
            { value: '6', label: '6 Kartu / Halaman' },
            { value: '8', label: '8 Kartu / Halaman' },
            { value: '9', label: '9 Kartu / Halaman' },
            { value: '10', label: '10 Kartu / Halaman' },
          ]}
        />
      </div>
    </section>
  );
};
