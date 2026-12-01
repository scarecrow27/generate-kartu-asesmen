import React, { useRef, useState } from 'react';
import { Camera, Download, Upload, AlertTriangle } from 'lucide-react';
import { ASSET_RULES } from '../../domain/constants';
import {
  matchAndCompressParticipantPhotos,
  type PhotoBatchMatchResult,
} from '../../services/photoMatcher';
import { useExamStore } from '../../store/examStore';

export const PhotoBatchUploader: React.FC = () => {
  const participants = useExamStore((s) => s.participants);
  const applyParticipantPhotos = useExamStore((s) => s.applyParticipantPhotos);
  const addToast = useExamStore((s) => s.addToast);

  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [persistToIdb, setPersistToIdb] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState<PhotoBatchMatchResult | null>(null);

  const photoCount = participants.filter((p) => Boolean(p.photo)).length;

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    if (participants.length === 0) {
      addToast('warning', 'Unggah data peserta terlebih dahulu sebelum mengunggah foto.');
      return;
    }

    setProcessing(true);
    try {
      const files = Array.from(fileList);
      const matchResult = await matchAndCompressParticipantPhotos(files, participants);
      await applyParticipantPhotos(matchResult.updates, persistToIdb);
      setResult(matchResult);
      addToast(
        'success',
        `Foto diproses: ${matchResult.matchedCount} cocok, ${matchResult.unmatchedFiles.length} tidak cocok.`
      );
    } finally {
      setProcessing(false);
    }
  };

  const downloadUnmatchedTxt = () => {
    if (!result || result.unmatchedFiles.length === 0) return;
    const content = result.unmatchedFiles.join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'foto-tidak-cocok.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Upload Foto Peserta Massal (Opsional)
            </h3>
            <p className="text-xs text-slate-500">
              {photoCount} dari {participants.length} peserta memiliki foto (lainnya pakai avatar
              siluet otomatis).
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={persistToIdb}
            onChange={(e) => setPersistToIdb(e.target.checked)}
            className="rounded border-slate-300 text-blue-600"
          />
          Simpan foto di browser (IndexedDB)
        </label>
      </div>

      {!persistToIdb ? (
        <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Mode sesi saja aktif: foto tidak disimpan permanen dan harus diunggah ulang jika tab
            ditutup.
          </span>
        </div>
      ) : null}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void processFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed rounded-xl p-4 text-center transition-colors ${
          dragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={(e) => {
            void processFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <p className="text-xs text-slate-600 mb-2">
          Tarik &amp; lepaskan banyak file foto di sini, atau klik tombol di bawah.
        </p>
        <button
          type="button"
          disabled={processing || participants.length === 0}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-100 disabled:opacity-50"
        >
          <Upload className="w-3.5 h-3.5" />
          {processing ? 'Mencocokkan & Mengompres...' : 'Pilih Banyak Foto Siswa'}
        </button>
        <p className="text-[11px] text-slate-500 mt-2">{ASSET_RULES.photo.helperText}</p>
      </div>

      {result ? (
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-2">
          <div className="font-semibold text-slate-800">
            Ringkasan: {result.matchedCount} cocok · {result.unmatchedFiles.length} tidak cocok ·{' '}
            {result.rejectedFiles.length} ditolak (ukuran/format/dimensi)
          </div>

          {result.unmatchedFiles.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-slate-600 truncate max-w-md">
                Tidak cocok: {result.unmatchedFiles.slice(0, 5).join(', ')}
                {result.unmatchedFiles.length > 5
                  ? ` (+${result.unmatchedFiles.length - 5} lainnya)`
                  : ''}
              </span>
              <button
                type="button"
                onClick={downloadUnmatchedTxt}
                className="inline-flex items-center gap-1 text-blue-700 hover:underline font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                Unduh daftar (.txt)
              </button>
            </div>
          ) : null}

          {result.rejectedFiles.length > 0 ? (
            <ul className="list-disc pl-4 text-red-700 space-y-0.5">
              {result.rejectedFiles.slice(0, 5).map((r, i) => (
                <li key={i}>
                  {r.name}: {r.reason}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
