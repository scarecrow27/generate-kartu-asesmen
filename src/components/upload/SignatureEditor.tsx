import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useExamStore } from '../../store/examStore';
import { SignatureBlock } from '../documents/SignatureBlock';
import { ImageUploader } from './ImageUploader';

export const SignatureEditor: React.FC = () => {
  const signer = useExamStore((s) => s.config.signer);
  const showStamp = useExamStore((s) => s.config.layout.showStamp);
  const updateSignatureAsset = useExamStore((s) => s.updateSignatureAsset);
  const updateLayout = useExamStore((s) => s.updateLayout);

  const sig = signer.signature;

  const handleResetSliders = () => {
    updateSignatureAsset({
      scale: 100,
      offsetY: 0,
      offsetX: 0,
      stampScale: 100,
    });
  };

  return (
    <div className="space-y-4 border-t border-slate-200 pt-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ImageUploader
          kind="signature"
          value={sig.dataUrl}
          onChange={(dataUrl) => updateSignatureAsset({ dataUrl })}
        />
        <ImageUploader
          kind="stamp"
          value={sig.stampDataUrl}
          onChange={(stampDataUrl) => updateSignatureAsset({ stampDataUrl })}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-800">
              Atur Posisi &amp; Ukuran Tanda Tangan
            </h4>
            <button
              type="button"
              onClick={handleResetSliders}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-700 mb-1">
              <span>Skala Tanda Tangan</span>
              <span className="font-semibold">{sig.scale}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={200}
              step={5}
              value={sig.scale}
              onChange={(e) => updateSignatureAsset({ scale: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-700 mb-1">
              <span>Posisi Vertikal</span>
              <span className="font-semibold">{sig.offsetY} mm</span>
            </div>
            <input
              type="range"
              min={-15}
              max={15}
              step={0.5}
              value={sig.offsetY}
              onChange={(e) => updateSignatureAsset({ offsetY: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-700 mb-1">
              <span>Posisi Horizontal</span>
              <span className="font-semibold">{sig.offsetX} mm</span>
            </div>
            <input
              type="range"
              min={-10}
              max={10}
              step={0.5}
              value={sig.offsetX}
              onChange={(e) => updateSignatureAsset({ offsetX: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>

          {sig.stampDataUrl ? (
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={showStamp}
                  onChange={(e) => updateLayout({ showStamp: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600"
                />
                Tampilkan stempel di dokumen
              </label>
              <div>
                <div className="flex justify-between text-xs text-slate-700 mb-1">
                  <span>Skala Stempel</span>
                  <span className="font-semibold">{sig.stampScale}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={200}
                  step={5}
                  value={sig.stampScale}
                  onChange={(e) => updateSignatureAsset({ stampScale: Number(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col items-center">
          <span className="text-xs font-medium text-slate-500 mb-3 self-start">
            Mini Preview Pengesahan (Real-time)
          </span>
          <div className="py-2 px-4 border border-dashed border-slate-300 rounded bg-white">
            <SignatureBlock signer={signer} showStamp={showStamp} variant="full" />
          </div>
        </div>
      </div>
    </div>
  );
};
