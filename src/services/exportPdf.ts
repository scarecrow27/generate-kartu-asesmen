import html2pdf from 'html2pdf.js';
import { getOrientedPaperDimensions } from '../domain/constants';
import type { DocumentTab, PaperOrientation, PaperSize } from '../types';
import { sanitizeFilename } from '../utils/sanitizeFilename';
import { waitForImagesInPrintRoot } from './printDocument';

export interface ExportPdfOptions {
  tab: DocumentTab;
  examName: string;
  academicYear: string;
  paper: PaperSize;
  orientation: PaperOrientation;
  onProgress?: (percent: number, label: string) => void;
}

export function buildPdfFilename(
  tab: DocumentTab,
  examName: string,
  academicYear: string
): string {
  const prefixMap: Record<DocumentTab, string> = {
    cards: 'Kartu-Peserta',
    attendance: 'Daftar-Hadir',
    seating: 'Denah-Ruangan',
    proctors: 'Pengawas-Ujian',
  };
  const prefix = prefixMap[tab];
  const cleanExam = sanitizeFilename(examName || 'Ujian');
  const cleanYear = sanitizeFilename(academicYear.replace('/', '-') || '2026-2027');
  return `${prefix}_${cleanExam}_${cleanYear}.pdf`;
}

export async function exportPrintRootToPdf({
  tab,
  examName,
  academicYear,
  paper,
  orientation,
  onProgress,
}: ExportPdfOptions): Promise<void> {
  const printRoot = document.querySelector('.print-root') as HTMLElement | null;
  if (!printRoot) {
    throw new Error('Area dokumen cetak tidak ditemukan.');
  }

  onProgress?.(5, 'Menyiapkan gambar...');
  await waitForImagesInPrintRoot();

  const pages = Array.from(printRoot.querySelectorAll('.print-page')) as HTMLElement[];
  if (pages.length === 0) {
    throw new Error('Tidak ada halaman untuk diekspor.');
  }

  const dims = getOrientedPaperDimensions(paper, orientation);
  const filename = buildPdfFilename(tab, examName, academicYear);

  // Exact CSS pixel size at 96 DPI so html2canvas captures exact page bounds without drift
  const mmToPx = 96 / 25.4;
  const pagePxW = Math.round(dims.widthMm * mmToPx);
  const pagePxH = Math.round(dims.heightMm * mmToPx);

  // Render on an explicit top-left host behind UI (scrollX=0, scrollY=0) to avoid -99999px glitches
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '0';
  host.style.top = '0';
  host.style.width = `${dims.widthMm}mm`;
  host.style.height = `${dims.heightMm}mm`;
  host.style.zIndex = '-9999';
  host.style.pointerEvents = 'none';
  host.style.background = '#ffffff';
  host.style.overflow = 'hidden';
  host.setAttribute('data-paper', paper);
  host.setAttribute('data-orientation', orientation);
  document.body.appendChild(host);

  try {
    const baseOpt = {
      margin: 0,
      filename,
      image: { type: 'jpeg' as const, quality: 0.96 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: pagePxW,
        height: pagePxH,
        windowWidth: pagePxW,
        windowHeight: pagePxH,
        scrollX: 0,
        scrollY: 0,
      },
      jsPDF: {
        unit: 'mm',
        format: [dims.widthMm, dims.heightMm] as [number, number],
        orientation,
      },
    };

    const prepareClone = (sourcePage: HTMLElement): HTMLElement => {
      host.innerHTML = '';
      const clone = sourcePage.cloneNode(true) as HTMLElement;
      clone.style.boxShadow = 'none';
      clone.style.margin = '0';
      clone.style.width = `${dims.widthMm}mm`;
      clone.style.height = `${dims.heightMm}mm`;
      clone.style.pageBreakAfter = 'auto';
      clone.style.breakAfter = 'auto';
      host.appendChild(clone);
      return clone;
    };

    onProgress?.(10, `Merender halaman 1 dari ${pages.length}...`);
    const firstClone = prepareClone(pages[0]);
    const pdf = await html2pdf().set(baseOpt).from(firstClone).toPdf().get('pdf');

    for (let i = 1; i < pages.length; i++) {
      const pct = Math.min(95, Math.round(10 + (i / pages.length) * 85));
      onProgress?.(pct, `Merender halaman ${i + 1} dari ${pages.length}...`);
      await new Promise((r) => setTimeout(r, 0));

      const clone = prepareClone(pages[i]);
      const canvas = await html2pdf()
        .set(baseOpt)
        .from(clone)
        .toCanvas()
        .get('canvas');

      const imgData = canvas.toDataURL('image/jpeg', 0.96);
      pdf.addPage([dims.widthMm, dims.heightMm], orientation);
      pdf.addImage(imgData, 'JPEG', 0, 0, dims.widthMm, dims.heightMm);
    }

    onProgress?.(98, 'Menyimpan file PDF...');
    pdf.save(filename);
    onProgress?.(100, 'Selesai');
  } finally {
    document.body.removeChild(host);
  }
}
