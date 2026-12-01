import { getOrientedPaperDimensions, PAPER_DIMENSIONS } from '../domain/constants';
import { useExamStore } from '../store/examStore';

export function usePaperSize() {
  const paper = useExamStore((s) => s.config.layout.paper);
  const orientation = useExamStore((s) => s.config.layout.orientation);
  const base = PAPER_DIMENSIONS[paper];
  const dims = getOrientedPaperDimensions(paper, orientation);
  return {
    paper,
    orientation,
    widthMm: dims.widthMm,
    heightMm: dims.heightMm,
    label: base.label,
  };
}
