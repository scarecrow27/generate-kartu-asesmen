import React, { useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { useExamStore } from '../../store/examStore';
import type { Participant, ParticipantFieldKey } from '../../types';
import { ValidationSummary } from './ValidationSummary';

const EDITABLE_COLUMNS: Array<{
  key: ParticipantFieldKey;
  label: string;
  widthClass: string;
}> = [
  { key: 'examNumber', label: 'No. Peserta', widthClass: 'w-36' },
  { key: 'fullName', label: 'Nama Lengkap', widthClass: 'flex-1 min-w-[180px]' },
  { key: 'studentId', label: 'NIS / NISN', widthClass: 'w-32' },
  { key: 'className', label: 'Kelas', widthClass: 'w-24' },
  { key: 'room', label: 'Ruang', widthClass: 'w-28' },
  { key: 'session', label: 'Sesi', widthClass: 'w-20' },
];

export const ParticipantTable: React.FC = () => {
  const participants = useExamStore((s) => s.participants);
  const validationSummary = useExamStore((s) => s.validationSummary);
  const uppercaseNames = useExamStore((s) => s.uppercaseNames);
  const setUppercaseNames = useExamStore((s) => s.setUppercaseNames);
  const addParticipantRow = useExamStore((s) => s.addParticipantRow);
  const updateParticipantRow = useExamStore((s) => s.updateParticipantRow);
  const deleteParticipantRows = useExamStore((s) => s.deleteParticipantRows);

  const [search, setSearch] = useState('');
  const [onlyIssues, setOnlyIssues] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingCell, setEditingCell] = useState<{
    id: string;
    field: ParticipantFieldKey;
    value: string;
  } | null>(null);

  const parentRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return participants.filter((p) => {
      if (onlyIssues) {
        const hasErr = p._errors && Object.keys(p._errors).length > 0;
        const hasWarn = p._warnings && Object.keys(p._warnings).length > 0;
        if (!hasErr && !hasWarn) return false;
      }
      if (!q) return true;
      return (
        p.examNumber.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        p.studentId.toLowerCase().includes(q) ||
        p.className.toLowerCase().includes(q) ||
        p.room.toLowerCase().includes(q)
      );
    });
  }, [participants, search, onlyIssues]);

  const rowVirtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 44,
    overscan: 12,
  });

  const commitEdit = () => {
    if (!editingCell) return;
    updateParticipantRow(editingCell.id, { [editingCell.field]: editingCell.value });
    setEditingCell(null);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length && filtered.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((p) => p.id)));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDeleteSelected = () => {
    if (selectedIds.size === 0) return;
    deleteParticipantRows(Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  const getRowStatus = (p: Participant) => {
    const errMsgs = p._errors ? Object.values(p._errors).filter(Boolean) : [];
    const warnMsgs = p._warnings ? Object.values(p._warnings).filter(Boolean) : [];
    if (errMsgs.length > 0) {
      return { kind: 'error' as const, title: errMsgs.join('; ') };
    }
    if (warnMsgs.length > 0) {
      return { kind: 'warning' as const, title: warnMsgs.join('; ') };
    }
    return { kind: 'valid' as const, title: 'Valid' };
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ValidationSummary summary={validationSummary} />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addParticipantRow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Baris
          </button>

          {selectedIds.size > 0 ? (
            <button
              type="button"
              onClick={handleDeleteSelected}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Hapus Terpilih ({selectedIds.size})
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, nomor peserta, NISN, kelas, ruang..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyIssues}
              onChange={(e) => setOnlyIssues(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Hanya yang bermasalah
          </label>

          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={uppercaseNames}
              onChange={(e) => setUppercaseNames(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Kapital semua (Nama)
          </label>
        </div>
      </div>

      <p className="text-[11px] text-slate-500">
        Klik ganda pada sel (atau tekan Enter saat fokus) untuk mengedit langsung di tabel.
      </p>

      <div className="border border-slate-200 rounded-lg overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="flex items-center bg-slate-100 border-b border-slate-200 text-xs font-semibold text-slate-700 px-2 py-2">
            <div className="w-8 flex justify-center shrink-0">
              <input
                type="checkbox"
                checked={filtered.length > 0 && selectedIds.size === filtered.length}
                onChange={toggleSelectAll}
                aria-label="Pilih semua baris"
              />
            </div>
            <div className="w-10 text-center shrink-0">Status</div>
            {EDITABLE_COLUMNS.map((col) => (
              <div key={col.key} className={`px-2 ${col.widthClass}`}>
                {col.label}
              </div>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              {participants.length === 0
                ? 'Belum ada data peserta. Unggah file Excel/CSV atau klik "Tambah Baris".'
                : 'Tidak ada data yang cocok dengan filter pencarian.'}
            </div>
          ) : (
            <div ref={parentRef} className="max-h-[420px] overflow-y-auto relative">
              <div
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                  width: '100%',
                  position: 'relative',
                }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const p = filtered[virtualRow.index];
                  const status = getRowStatus(p);

                  return (
                    <div
                      key={p.id}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                      className={`flex items-center border-b border-slate-100 px-2 text-xs ${
                        status.kind === 'error'
                          ? 'bg-red-50/40'
                          : status.kind === 'warning'
                            ? 'bg-amber-50/30'
                            : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-8 flex justify-center shrink-0">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(p.id)}
                          onChange={() => toggleRow(p.id)}
                          aria-label={`Pilih ${p.fullName || 'baris'}`}
                        />
                      </div>

                      <div className="w-10 flex justify-center shrink-0" title={status.title}>
                        {status.kind === 'error' ? (
                          <XCircle className="w-4 h-4 text-red-600" />
                        ) : status.kind === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        )}
                      </div>

                      {EDITABLE_COLUMNS.map((col) => {
                        const isEditing =
                          editingCell?.id === p.id && editingCell?.field === col.key;
                        const cellErr = p._errors?.[col.key];
                        const cellWarn = p._warnings?.[col.key];
                        const val = p[col.key] ?? '';

                        return (
                          <div
                            key={col.key}
                            className={`px-1.5 py-1 ${col.widthClass} truncate`}
                            title={cellErr || cellWarn || val}
                            tabIndex={0}
                            onDoubleClick={() =>
                              setEditingCell({ id: p.id, field: col.key, value: val })
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !isEditing) {
                                setEditingCell({ id: p.id, field: col.key, value: val });
                              }
                            }}
                          >
                            {isEditing ? (
                              <input
                                autoFocus
                                type="text"
                                value={editingCell.value}
                                onChange={(e) =>
                                  setEditingCell({ ...editingCell, value: e.target.value })
                                }
                                onBlur={commitEdit}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') commitEdit();
                                  if (e.key === 'Escape') setEditingCell(null);
                                }}
                                className="w-full px-1.5 py-0.5 text-xs border border-blue-500 rounded bg-white focus:outline-none"
                              />
                            ) : (
                              <div
                                className={`px-1.5 py-1 rounded truncate cursor-text ${
                                  cellErr
                                    ? 'bg-red-100 text-red-900 border border-red-300'
                                    : cellWarn
                                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                      : 'text-slate-800'
                                }`}
                              >
                                {val || <span className="text-slate-400 italic">kosong</span>}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
