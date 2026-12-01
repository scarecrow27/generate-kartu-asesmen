import React from 'react';
import {
  Printer,
  FileDown,
  ZoomIn,
  ZoomOut,
  CreditCard,
  ClipboardCheck,
  LayoutGrid,
  UserCheck,
  Info,
} from 'lucide-react';
import { resolveCardsPerPage } from '../../domain/paginateCards';
import { useExamStore } from '../../store/examStore';
import type {
  CardSortOrder,
  CardsPerPageOption,
  DocumentTab,
  FontPreset,
  PaperOrientation,
  PaperSize,
  ProctorPrintMode,
} from '../../types';

interface PrintOptionsBarProps {
  activeTab: DocumentTab;
  onTabChange: (tab: DocumentTab) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  rooms: string[];
  classes: string[];
  roomFilter: string;
  classFilter: string;
  onRoomFilterChange: (room: string) => void;
  onClassFilterChange: (cls: string) => void;
  totalPages: number;
  exportingPdf: boolean;
  onPrint: () => void;
  onExportPdf: () => void;
}

export const PrintOptionsBar: React.FC<PrintOptionsBarProps> = ({
  activeTab,
  onTabChange,
  zoom,
  onZoomChange,
  rooms,
  classes,
  roomFilter,
  classFilter,
  onRoomFilterChange,
  onClassFilterChange,
  totalPages,
  exportingPdf,
  onPrint,
  onExportPdf,
}) => {
  const layout = useExamStore((s) => s.config.layout);
  const scheduleEnabled = useExamStore((s) => s.config.schedule.enabled);
  const hasStamp = Boolean(useExamStore((s) => s.config.signer.signature.stampDataUrl));
  const updateLayout = useExamStore((s) => s.updateLayout);
  const setScheduleEnabled = useExamStore((s) => s.setScheduleEnabled);

  const autoResolvedCards = resolveCardsPerPage(
    'auto',
    scheduleEnabled,
    layout.paper,
    layout.orientation
  );

  return (
    <div className="no-print space-y-3">
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => onTabChange('cards')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${activeTab === 'cards'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <CreditCard className="w-4 h-4" />
              Kartu Peserta
            </button>
            <button
              type="button"
              onClick={() => onTabChange('attendance')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${activeTab === 'attendance'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              Daftar Hadir
            </button>
            <button
              type="button"
              onClick={() => onTabChange('seating')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${activeTab === 'seating'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Denah Ruangan
            </button>
            <button
              type="button"
              onClick={() => onTabChange('proctors')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${activeTab === 'proctors'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <UserCheck className="w-4 h-4" />
              Pengawas
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 bg-slate-100 rounded-lg px-2 py-1 text-xs">
              <button
                type="button"
                onClick={() => onZoomChange(Math.max(50, zoom - 15))}
                className="p-1 hover:bg-white rounded"
                title="Perkecil zoom"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="w-11 text-center font-semibold text-slate-700">{zoom}%</span>
              <button
                type="button"
                onClick={() => onZoomChange(Math.min(150, zoom + 15))}
                className="p-1 hover:bg-white rounded"
                title="Perbesar zoom"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="text-xs font-medium text-slate-600 px-2">
              {totalPages} halaman
            </span>

            <button
              type="button"
              onClick={onPrint}
              disabled={totalPages === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Printer className="w-4 h-4" />
              Cetak / Simpan sebagai PDF
            </button>

            <button
              type="button"
              onClick={onExportPdf}
              disabled={totalPages === 0 || exportingPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 disabled:opacity-50"
            >
              <FileDown className="w-4 h-4" />
              {exportingPdf ? 'Mengekspor...' : 'Unduh PDF (Cepat)'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div>
            <label className="block font-medium text-slate-600 mb-1">Ukuran Kertas</label>
            <select
              value={layout.paper}
              onChange={(e) => updateLayout({ paper: e.target.value as PaperSize })}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
            >
              <option value="A4">A4 (210×297 mm)</option>
              <option value="F4">F4 (215×330 mm)</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-600 mb-1">Orientasi</label>
            <select
              value={layout.orientation}
              onChange={(e) =>
                updateLayout({ orientation: e.target.value as PaperOrientation })
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
            >
              <option value="portrait">Portrait (Tegak)</option>
              <option value="landscape">Landscape (Mendatar)</option>
            </select>
          </div>

          {activeTab === 'cards' ? (
            <>
              <div>
                <label className="block font-medium text-slate-600 mb-1">Kartu / Halaman</label>
                <select
                  value={String(layout.cardsPerPage)}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateLayout({
                      cardsPerPage: v === 'auto' ? 'auto' : (Number(v) as CardsPerPageOption),
                    });
                  }}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                >
                  <option value="auto">Otomatis ({autoResolvedCards})</option>
                  <option value="6">6 Kartu</option>
                  <option value="8">8 Kartu</option>
                  <option value="9">9 Kartu</option>
                  <option value="10">10 Kartu</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">Urutan Kartu</label>
                <select
                  value={layout.sortOrder}
                  onChange={(e) =>
                    updateLayout({ sortOrder: e.target.value as CardSortOrder })
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                >
                  <option value="room_session_class_number">Ruang → Sesi → Kelas → No.</option>
                  <option value="file_order">Sesuai urutan file</option>
                </select>
              </div>
            </>
          ) : null}

          {activeTab === 'seating' ? (
            <div>
              <label className="block font-medium text-slate-600 mb-1">Kolom Meja Denah</label>
              <select
                value={layout.seatingColumns}
                onChange={(e) =>
                  updateLayout({ seatingColumns: Number(e.target.value) as 4 | 5 | 6 })
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
              >
                <option value={4}>4 Kolom</option>
                <option value={5}>5 Kolom</option>
                <option value={6}>6 Kolom</option>
              </select>
            </div>
          ) : null}

          {activeTab === 'proctors' ? (
            <div>
              <label className="block font-medium text-slate-600 mb-1">Format Pengawas</label>
              <select
                value={layout.proctorPrintMode}
                onChange={(e) =>
                  updateLayout({ proctorPrintMode: e.target.value as ProctorPrintMode })
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
              >
                <option value="cards">Kartu Pengawas</option>
                <option value="list">Daftar Tugas &amp; Hadir</option>
              </select>
            </div>
          ) : null}

          {activeTab !== 'proctors' ? (
            <>
              <div>
                <label className="block font-medium text-slate-600 mb-1">Filter Ruang</label>
                <select
                  value={roomFilter}
                  onChange={(e) => onRoomFilterChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                >
                  <option value="">Semua Ruang</option>
                  {rooms.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">Filter Kelas</label>
                <select
                  value={classFilter}
                  onChange={(e) => onClassFilterChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                >
                  <option value="">Semua Kelas</option>
                  {classes.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : null}

          <div>
            <label className="block font-medium text-slate-600 mb-1">Gaya Font</label>
            <select
              value={layout.fontPreset}
              onChange={(e) => updateLayout({ fontPreset: e.target.value as FontPreset })}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
            >
              <option value="classic">Klasik (Times / Arial)</option>
              <option value="modern">Modern (Arial)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-700">
          {activeTab === 'cards' ? (
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={scheduleEnabled}
                onChange={(e) => setScheduleEnabled(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Tampilkan jadwal di kartu
            </label>
          ) : null}

          {activeTab === 'attendance' ? (
            <>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={layout.attendanceAutoTwoColumns}
                  onChange={(e) =>
                    updateLayout({ attendanceAutoTwoColumns: e.target.checked })
                  }
                  className="rounded border-slate-300 text-blue-600"
                />
                Paskan 1 halaman (2 kolom otomatis)
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={layout.bindingMargin}
                  onChange={(e) => updateLayout({ bindingMargin: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600"
                />
                Margin jilid kiri 15 mm
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={layout.twoSupervisors}
                  onChange={(e) => updateLayout({ twoSupervisors: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600"
                />
                2 Pengawas Ruang
              </label>
            </>
          ) : null}

          {activeTab === 'attendance' || activeTab === 'seating' ? (
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={layout.showPrincipalOnAttendance}
                onChange={(e) =>
                  updateLayout({ showPrincipalOnAttendance: e.target.checked })
                }
                className="rounded border-slate-300 text-blue-600"
              />
              Blok Mengetahui Kepala Sekolah
            </label>
          ) : null}

          {hasStamp ? (
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={layout.showStamp}
                onChange={(e) => updateLayout({ showStamp: e.target.checked })}
                className="rounded border-slate-300 text-blue-600"
              />
              Tampilkan Stempel
            </label>
          ) : null}

          <label className="inline-flex items-center gap-1.5">
            <span>Aksen Header:</span>
            <input
              type="color"
              value={layout.headerAccentColor}
              onChange={(e) => updateLayout({ headerAccentColor: e.target.value })}
              className="w-6 h-5 rounded border border-slate-300 cursor-pointer"
            />
          </label>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-blue-50 border border-blue-200 px-3.5 py-2 text-xs text-blue-900">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>Tips Cetak:</strong> Untuk hasil vektor paling tajam via{' '}
          <em>Cetak / Simpan sebagai PDF</em>, pilih ukuran kertas sesuai pengaturan di atas (
          <strong>{layout.paper} {layout.orientation === 'landscape' ? 'Landscape' : 'Portrait'}</strong>
          ), <strong>Skala 100% / Default</strong>, <strong>Margin: None</strong>, dan aktifkan{' '}
          <strong>Background graphics</strong>.
        </span>
      </div>
    </div>
  );
};
