import React from 'react';
import { CalendarDays, Plus, Trash2, ArrowUp, ArrowDown, AlertTriangle } from 'lucide-react';
import { MAX_SCHEDULE_DAYS } from '../../domain/constants';
import { useExamStore } from '../../store/examStore';

export const ScheduleForm: React.FC = () => {
  const schedule = useExamStore((s) => s.config.schedule);
  const setScheduleEnabled = useExamStore((s) => s.setScheduleEnabled);
  const addScheduleDay = useExamStore((s) => s.addScheduleDay);
  const updateScheduleDay = useExamStore((s) => s.updateScheduleDay);
  const removeScheduleDay = useExamStore((s) => s.removeScheduleDay);
  const moveScheduleDay = useExamStore((s) => s.moveScheduleDay);

  const dayCount = schedule.days.length;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Jadwal Ujian Ringkas di Kartu Peserta
            </h3>
            <p className="text-xs text-slate-500">
              Format ringkas tanpa jam: Hari/Tanggal + Mata Pelajaran 1 + Mata Pelajaran 2.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={schedule.enabled}
            onChange={(e) => setScheduleEnabled(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-blue-600"
          />
          <span className="text-xs font-semibold text-slate-800">
            Tampilkan jadwal di Kartu Peserta
          </span>
        </label>
      </div>

      {!schedule.enabled ? (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
          Jadwal disembunyikan di Kartu Peserta (kartu lebih ringkas: 8–10 kartu/halaman). Daftar
          hari di bawah tetap dipakai untuk cetak <strong>Jadwal Asesmen</strong> &amp; kalkulasi
          pengawas.
        </div>
      ) : null}

      <div className="space-y-3">
          {schedule.enabled && dayCount >= 6 && dayCount <= 8 ? (
            <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Jadwal cukup padat ({dayCount} hari). Ukuran font tabel jadwal pada kartu otomatis
                diperkecil ke 6 pt.
              </span>
            </div>
          ) : null}

          {schedule.enabled && dayCount > 8 ? (
            <div className="flex items-start gap-2 rounded-lg bg-amber-100 border border-amber-300 px-3 py-2 text-xs text-amber-950">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Jadwal sangat padat ({dayCount} hari, font 5,5 pt). Disarankan memakai kertas F4
                atau menonaktifkan tabel jadwal pada kartu.
              </span>
            </div>
          ) : null}

          <div className="space-y-2">
            {schedule.days.map((day, idx) => (
              <div
                key={day.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-slate-50 border border-slate-200 rounded-lg p-2.5"
              >
                <div className="md:col-span-4">
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                    Hari / Tanggal *
                  </label>
                  <input
                    type="text"
                    value={day.dateLabel}
                    maxLength={40}
                    onChange={(e) => updateScheduleDay(day.id, { dateLabel: e.target.value })}
                    placeholder="Senin, 1 Des 2026"
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                    Mata Pelajaran 1 *
                  </label>
                  <input
                    type="text"
                    value={day.subject1}
                    maxLength={40}
                    onChange={(e) => updateScheduleDay(day.id, { subject1: e.target.value })}
                    placeholder="Matematika"
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                    Mata Pelajaran 2 (opsional)
                  </label>
                  <input
                    type="text"
                    value={day.subject2}
                    maxLength={40}
                    onChange={(e) => updateScheduleDay(day.id, { subject2: e.target.value })}
                    placeholder="Kosongkan jika 1 mapel"
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                  />
                </div>

                <div className="md:col-span-2 flex items-center justify-end gap-1 pt-3 md:pt-4">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveScheduleDay(day.id, 'up')}
                    className="p-1.5 rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    title="Naikkan"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === schedule.days.length - 1}
                    onClick={() => moveScheduleDay(day.id, 'down')}
                    className="p-1.5 rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    title="Turunkan"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={schedule.days.length <= 1}
                    onClick={() => removeScheduleDay(day.id)}
                    className="p-1.5 rounded border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-40"
                    title="Hapus hari"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={dayCount >= MAX_SCHEDULE_DAYS}
              onClick={addScheduleDay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Hari ({dayCount}/{MAX_SCHEDULE_DAYS})
            </button>
          </div>
        </div>
    </section>
  );
};
