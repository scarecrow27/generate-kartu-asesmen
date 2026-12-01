import React from 'react';
import { getOrientedPaperDimensions } from '../../domain/constants';
import type { PaperOrientation, PaperSize } from '../../types';

interface PaperScalerProps {
  paper: PaperSize;
  orientation: PaperOrientation;
  zoomPercent: number;
  pageCount: number;
  children: React.ReactNode;
}

export const PaperScaler: React.FC<PaperScalerProps> = ({
  paper,
  orientation,
  zoomPercent,
  pageCount,
  children,
}) => {
  const scale = zoomPercent / 100;
  const dims = getOrientedPaperDimensions(paper, orientation);

  const mmToPx = 3.7795275591;
  const pageWidthPx = dims.widthMm * mmToPx;
  const pageHeightPx = dims.heightMm * mmToPx;
  const gapPx = 24;
  const totalUnscaledHeightPx =
    pageCount > 0 ? pageCount * pageHeightPx + (pageCount - 1) * gapPx : 0;

  return (
    <div className="preview-viewport bg-slate-200/80 border border-slate-300 rounded-xl p-4 sm:p-6 overflow-auto max-h-[75vh] flex justify-center">
      <div
        className="preview-scale-outer"
        style={{
          width: `${pageWidthPx * scale}px`,
          height: `${totalUnscaledHeightPx * scale}px`,
          position: 'relative',
        }}
      >
        <div
          className="preview-scale-inner flex flex-col gap-6"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            width: `${dims.widthMm}mm`,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
