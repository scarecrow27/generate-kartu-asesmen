import React, { useRef } from 'react';
import { Crop, Trash2, Upload, AlertCircle, AlertTriangle } from 'lucide-react';
import { ASSET_RULES, type AssetKind } from '../../domain/constants';
import { useImageUpload } from '../../hooks/useImageUpload';

interface ImageUploaderProps {
  kind: AssetKind;
  value: string | null;
  onChange: (dataUrl: string | null) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  kind,
  value,
  onChange,
}) => {
  const rule = ASSET_RULES[kind];
  const inputRef = useRef<HTMLInputElement>(null);
  const { loading, errors, warnings, aspectMismatch, handleFile, applyCenterCrop, clearMessages } =
    useImageUpload(kind, (url) => onChange(url));

  const onFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    e.target.value = '';
    await handleFile(file);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-800">{rule.label}</span>
        {value ? (
          <button
            type="button"
            onClick={() => {
              onChange(null);
              clearMessages();
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus
          </button>
        ) : null}
      </div>

      <div className="flex items-start gap-3">
        <div className="checkerboard-bg w-20 h-20 rounded-lg border border-slate-300 flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            <img src={value} alt={rule.label} className="w-full h-full object-contain p-1" />
          ) : (
            <span className="text-[11px] text-slate-400 text-center px-1">Belum ada</span>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <input
            ref={inputRef}
            type="file"
            accept={rule.acceptedExtensions.join(',')}
            className="hidden"
            onChange={onFileSelect}
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            {loading ? 'Memproses...' : value ? 'Ganti Gambar' : 'Unggah Gambar'}
          </button>
          <p className="text-xs text-slate-500 leading-relaxed">{rule.helperText}</p>
        </div>
      </div>

      {errors.length > 0 ? (
        <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-800 space-y-1">
          {errors.map((err, i) => (
            <div key={i} className="flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{err}</span>
            </div>
          ))}
        </div>
      ) : null}

      {warnings.length > 0 ? (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-900 space-y-2">
          {warnings.map((warn, i) => (
            <div key={i} className="flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{warn}</span>
            </div>
          ))}
          {aspectMismatch && value ? (
            <button
              type="button"
              onClick={() => applyCenterCrop(value)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-600 text-white rounded text-xs font-medium hover:bg-amber-700"
            >
              <Crop className="w-3.5 h-3.5" />
              Crop otomatis (tengah)
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
