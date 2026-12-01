import React, { useMemo } from 'react';
import {
  UserCheck,
  Plus,
  Trash2,
  Wand2,
  Calculator,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { getUniqueRoomsAndClasses } from '../../domain/groupParticipants';
import { calculateProctorStats } from '../../domain/proctorStats';
import { useExamStore } from '../../store/examStore';

const LESSON_SLOT_OPTIONS = ['Jam ke-1', 'Jam ke-2', 'Jam ke-3', 'Jam ke-1 & 2'];

export const ProctorForm: React.FC = () => {
  const proctors = useExamStore((s) => s.config.proctors);
  const days = useExamStore((s) => s.config.schedule.days);
  const twoSupervisors = useExamStore((s) => s.config.layout.twoSupervisors);
  const participants = useExamStore((s) => s.participants);

  const addProctor = useExamStore((s) => s.addProctor);
  const updateProctor = useExamStore((s) => s.updateProctor);
  const removeProctor = useExamStore((s) => s.removeProctor);
  const addProctorAssignment = useExamStore((s) => s.addProctorAssignment);
  const updateProctorAssignment = useExamStore((s) => s.updateProctorAssignment);
  const removeProctorAssignment = useExamStore((s) => s.removeProctorAssignment);
  const autoDistributeProctorAssignments = useExamStore(
    (s) => s.autoDistributeProctorAssignments
  );
  const clearProctors = useExamStore((s) => s.clearProctors);

  const { rooms } = useMemo(() => getUniqueRoomsAndClasses(participants), [participants]);
  const stats = useMemo(
    () => calculateProctorStats(proctors, participants, days, twoSupervisors),
    [proctors, participants, days, twoSupervisors]
  );

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Data Pengawas Ruang &amp; Jadwal Mengawas (Opsional)
            </h3>
            <p className="text-xs text-slate-500">
              Satu pengawas dapat ditugaskan di beberapa ruang/jam ke- selama seluruh kegiatan
              asesmen.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => addProctor()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Pengawas
          </button>

          <button
            type="button"
            onClick={autoDistributeProctorAssignments}
            disabled={proctors.length === 0 || participants.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 disabled:opacity-50"
            title="Membagi jadwal ruang dan jam ke- secara merata ke seluruh pengawas yang sudah diinput"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Bagi Jadwal Otomatis
          </button>

          {proctors.length > 0 ? (
            <button
              type="button"
              onClick={clearProctors}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Kosongkan
            </button>
          ) : null}
        </div>
      </div>

      {/* Live Calculation Panel */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
          <Calculator className="w-4 h-4 text-blue-600" />
          Kalkulasi Beban &amp; Kebutuhan Pengawas
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="bg-white border border-slate-200 rounded-lg px-3 py-2">
            <div className="text-[11px] text-slate-500">Jumlah Pengawas</div>
            <div className="text-sm font-bold text-slate-900">{stats.totalProctors} orang</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3 py-2">
            <div className="text-[11px] text-slate-500">Total Tugas Terinput</div>
            <div className="text-sm font-bold text-blue-700">{stats.totalAssignments} tugas</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3 py-2">
            <div className="text-[11px] text-slate-500">Kebutuhan Slot Kegiatan</div>
            <div className="text-sm font-bold text-slate-900">
              {stats.totalExamSlotsNeeded} slot{' '}
              <span className="text-[11px] font-normal text-slate-500">
                ({stats.uniqueRoomsCount} ruang)
              </span>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-3 py-2">
            <div className="text-[11px] text-slate-500">Rata-rata / Pengawas</div>
            <div className="text-sm font-bold text-slate-900">
              {stats.averageAssignments} tugas
            </div>
          </div>
        </div>

        {stats.totalExamSlotsNeeded > 0 ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {stats.slotDelta < 0 ? (
              <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-md">
                <AlertTriangle className="w-3.5 h-3.5" />
                Masih kurang <strong>{Math.abs(stats.slotDelta)}</strong> slot mengawas untuk
                memenuhi seluruh jadwal &amp; ruang.
              </span>
            ) : stats.slotDelta === 0 ? (
              <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Seluruh kebutuhan slot ruang &amp; jadwal telah terpenuhi ({stats.totalAssignments}/
                {stats.totalExamSlotsNeeded}).
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-blue-800 bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Terinput {stats.totalAssignments} tugas (melebihi estimasi{' '}
                {stats.totalExamSlotsNeeded} slot sebanyak {stats.slotDelta}).
              </span>
            )}
          </div>
        ) : null}

        {stats.roomBreakdown.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {stats.roomBreakdown.map((rb) => (
              <span
                key={rb.room}
                className={`px-2 py-0.5 rounded border ${
                  rb.neededCount > 0 && rb.assignedCount < rb.neededCount
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                {rb.room}: <strong>{rb.assignedCount}</strong>
                {rb.neededCount > 0 ? `/${rb.neededCount}` : ''} tugas
              </span>
            ))}
          </div>
        ) : null}

        {stats.conflicts.length > 0 ? (
          <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-800 space-y-1">
            {stats.conflicts.slice(0, 5).map((c, idx) => (
              <div key={idx} className="flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <span>{c}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <datalist id="proctor-rooms-list">
        {rooms.map((r) => (
          <option key={r} value={r} />
        ))}
      </datalist>

      <datalist id="proctor-days-list">
        {days.map((d) => (
          <option key={d.id} value={d.dateLabel} />
        ))}
      </datalist>

      <datalist id="proctor-jam-list">
        {LESSON_SLOT_OPTIONS.map((opt) => (
          <option key={opt} value={opt} />
        ))}
      </datalist>

      {proctors.length === 0 ? (
        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-3 text-xs text-slate-600">
          Belum ada data pengawas. Klik <strong>Tambah Pengawas</strong> untuk mulai mengisi nama
          pengawas beserta daftar ruang &amp; jam ke- mengawas.
        </div>
      ) : (
        <div className="space-y-3">
          {proctors.map((pr, idx) => (
            <div
              key={pr.id}
              className="border border-slate-200 rounded-xl p-3 bg-slate-50/70 space-y-2.5"
            >
              <div className="flex flex-wrap items-end gap-2">
                <div className="flex-1 min-w-[180px]">
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                    Nama Pengawas #{idx + 1}
                  </label>
                  <input
                    type="text"
                    value={pr.name}
                    onChange={(e) => updateProctor(pr.id, { name: e.target.value })}
                    placeholder="Nama lengkap & gelar"
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                  />
                </div>

                <div className="w-44">
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                    NIP / NIY
                  </label>
                  <input
                    type="text"
                    value={pr.nip}
                    onChange={(e) => updateProctor(pr.id, { nip: e.target.value })}
                    placeholder="Opsional"
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                  />
                </div>

                <div className="w-40">
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                    Jabatan / Peran
                  </label>
                  <input
                    type="text"
                    value={pr.role}
                    onChange={(e) => updateProctor(pr.id, { role: e.target.value })}
                    placeholder="Pengawas Ruang"
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                  />
                </div>

                <span className="px-2.5 py-1.5 rounded-lg bg-blue-100 text-blue-900 text-xs font-semibold">
                  Total: {pr.assignments.length} tugas
                </span>

                <button
                  type="button"
                  onClick={() => removeProctor(pr.id)}
                  className="p-1.5 rounded border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                  title="Hapus pengawas"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="pl-2 border-l-2 border-blue-200 space-y-1.5">
                {pr.assignments.map((assign, aIdx) => (
                  <div
                    key={assign.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white border border-slate-200 rounded-lg p-2"
                  >
                    <div className="sm:col-span-1 text-[11px] font-semibold text-slate-500">
                      #{aIdx + 1}
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        list="proctor-days-list"
                        value={assign.dateLabel}
                        onChange={(e) =>
                          updateProctorAssignment(pr.id, assign.id, {
                            dateLabel: e.target.value,
                          })
                        }
                        placeholder="Hari / Tanggal"
                        className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        list="proctor-jam-list"
                        value={assign.lessonSlot}
                        onChange={(e) =>
                          updateProctorAssignment(pr.id, assign.id, {
                            lessonSlot: e.target.value,
                          })
                        }
                        placeholder="Jam ke-1"
                        className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        list="proctor-rooms-list"
                        value={assign.room}
                        onChange={(e) =>
                          updateProctorAssignment(pr.id, assign.id, { room: e.target.value })
                        }
                        placeholder="Ruang (mis. Ruang 01)"
                        className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeProctorAssignment(pr.id, assign.id)}
                        className="p-1 rounded text-red-600 hover:bg-red-50"
                        title="Hapus jadwal tugas ini"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => addProctorAssignment(pr.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 px-2 py-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Ruang / Jam Ke Mengawas
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
