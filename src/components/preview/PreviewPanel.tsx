import React, { useMemo, useState } from 'react';
import { AlertTriangle, UserPlus } from 'lucide-react';
import { getUniqueRoomsAndClasses, sortParticipants } from '../../domain/groupParticipants';
import { paginateAttendance } from '../../domain/paginateAttendance';
import { paginateCards } from '../../domain/paginateCards';
import { getProctorPageCount } from '../../domain/paginateProctors';
import { paginateSeating } from '../../domain/paginateSeating';
import { exportPrintRootToPdf } from '../../services/exportPdf';
import { triggerNativePrint } from '../../services/printDocument';
import { useExamStore } from '../../store/examStore';
import type { DocumentTab } from '../../types';
import { PrintRoot } from '../documents/PrintRoot';
import { PaperScaler } from './PaperScaler';
import { PrintOptionsBar } from './PrintOptionsBar';

export const PreviewPanel: React.FC = () => {
  const config = useExamStore((s) => s.config);
  const participants = useExamStore((s) => s.participants);
  const setStep = useExamStore((s) => s.setStep);
  const addToast = useExamStore((s) => s.addToast);

  const [activeTab, setActiveTab] = useState<DocumentTab>('cards');
  const [zoom, setZoom] = useState(75);
  const [roomFilter, setRoomFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [exportProgress, setExportProgress] = useState<{
    active: boolean;
    percent: number;
    label: string;
  }>({ active: false, percent: 0, label: '' });

  const { rooms, classes } = useMemo(
    () => getUniqueRoomsAndClasses(participants),
    [participants]
  );

  const filteredParticipants = useMemo(() => {
    return participants.filter((p) => {
      const pRoom = p.room.trim() || 'Tanpa Ruang';
      if (roomFilter && pRoom !== roomFilter) return false;
      if (classFilter && p.className.trim() !== classFilter) return false;
      return true;
    });
  }, [participants, roomFilter, classFilter]);

  const hasMissingRoom = useMemo(
    () => filteredParticipants.some((p) => !p.room.trim()),
    [filteredParticipants]
  );

  const totalPages = useMemo(() => {
    const { paper, orientation, cardsPerPage, sortOrder, seatingColumns, proctorPrintMode } =
      config.layout;
    if (activeTab === 'cards') {
      const sorted = sortParticipants(filteredParticipants, sortOrder);
      return paginateCards(
        sorted,
        cardsPerPage,
        config.schedule.enabled,
        paper,
        orientation
      ).length;
    }
    if (activeTab === 'attendance') {
      return paginateAttendance(
        filteredParticipants,
        paper,
        orientation,
        config.layout.attendanceAutoTwoColumns
      ).length;
    }
    if (activeTab === 'seating') {
      return paginateSeating(filteredParticipants, paper, orientation, seatingColumns).length;
    }
    return getProctorPageCount(config.proctors, proctorPrintMode, paper, orientation);
  }, [activeTab, filteredParticipants, config]);

  const handlePrint = async () => {
    try {
      await triggerNativePrint();
    } catch {
      addToast('error', 'Gagal memicu dialog cetak browser.');
    }
  };

  const handleExportPdf = async () => {
    if (totalPages > 100) {
      addToast(
        'info',
        `Dokumen memiliki ${totalPages} halaman. Untuk hasil tercepat pada dokumen besar, disarankan juga memakai tombol "Cetak / Simpan sebagai PDF".`
      );
    }
    setExportProgress({ active: true, percent: 5, label: 'Mempersiapkan PDF...' });
    try {
      await exportPrintRootToPdf({
        tab: activeTab,
        examName: config.exam.name,
        academicYear: config.exam.academicYear,
        paper: config.layout.paper,
        orientation: config.layout.orientation,
        onProgress: (percent, label) => {
          setExportProgress({ active: true, percent, label });
        },
      });
      addToast('success', 'File PDF berhasil diunduh.');
    } catch (err) {
      addToast(
        'error',
        err instanceof Error ? err.message : 'Gagal mengekspor PDF.'
      );
    } finally {
      setExportProgress({ active: false, percent: 0, label: '' });
    }
  };

  return (
    <div className="space-y-4">
      <PrintOptionsBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        zoom={zoom}
        onZoomChange={setZoom}
        rooms={rooms}
        classes={classes}
        roomFilter={roomFilter}
        classFilter={classFilter}
        onRoomFilterChange={setRoomFilter}
        onClassFilterChange={setClassFilter}
        totalPages={totalPages}
        exportingPdf={exportProgress.active}
        onPrint={handlePrint}
        onExportPdf={handleExportPdf}
      />

      {exportProgress.active ? (
        <div className="no-print bg-white border border-blue-200 rounded-xl p-4 space-y-2 shadow-sm">
          <div className="flex justify-between text-xs font-semibold text-blue-900">
            <span>{exportProgress.label}</span>
            <span>{exportProgress.percent}%</span>
          </div>
          <div className="w-full h-2.5 bg-blue-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-200"
              style={{ width: `${exportProgress.percent}%` }}
            />
          </div>
        </div>
      ) : null}

      {hasMissingRoom && activeTab !== 'proctors' ? (
        <div className="no-print flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Ada peserta tanpa Ruang Ujian yang dikelompokkan otomatis ke grup{' '}
            <strong>&quot;Tanpa Ruang&quot;</strong>.
          </span>
        </div>
      ) : null}

      {config.schedule.enabled && config.schedule.days.length > 8 && activeTab === 'cards' ? (
        <div className="no-print flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Jadwal berjumlah {config.schedule.days.length} hari (sangat padat). Periksa apakah ada
            teks terpotong di preview, atau pertimbangkan memakai kertas F4 / nonaktifkan jadwal.
          </span>
        </div>
      ) : null}

      {totalPages === 0 ? (
        <div className="no-print bg-white border border-slate-200 rounded-xl py-16 px-4 text-center text-sm text-slate-500 space-y-3">
          {activeTab === 'proctors' ? (
            <>
              <p>Belum ada data pengawas yang diinput pada Langkah 2.</p>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                <UserPlus className="w-4 h-4" />
                Input Data Pengawas di Langkah 2
              </button>
            </>
          ) : (
            <p>Tidak ada peserta yang sesuai dengan filter yang dipilih.</p>
          )}
        </div>
      ) : (
        <PaperScaler
          paper={config.layout.paper}
          orientation={config.layout.orientation}
          zoomPercent={zoom}
          pageCount={totalPages}
        >
          <PrintRoot tab={activeTab} config={config} participants={filteredParticipants} />
        </PaperScaler>
      )}
    </div>
  );
};
