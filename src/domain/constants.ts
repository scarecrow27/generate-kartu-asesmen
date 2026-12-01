import type { PaperOrientation, PaperSize } from '../types';

export const STORAGE_KEY_CONFIG = 'examdoc:v1:config';
export const STORAGE_KEY_PARTICIPANTS = 'examdoc:v1:participants';
export const STORAGE_VERSION = 1;
export const MAX_LOCALSTORAGE_PARTICIPANTS_BYTES = 1.5 * 1024 * 1024; // 1.5 MB

export const EXAM_NAME_PRESETS = [
  'Sumatif Tengah Semester',
  'Sumatif Akhir Semester (ASAS)',
  'Asesmen Akhir Jenjang',
  'Ulangan Harian Bersama',
] as const;

export const PAPER_DIMENSIONS: Record<
  PaperSize,
  { widthMm: number; heightMm: number; label: string }
> = {
  A4: { widthMm: 210, heightMm: 297, label: 'A4 (210 × 297 mm)' },
  F4: { widthMm: 215, heightMm: 330, label: 'F4 / Folio (215 × 330 mm)' },
};

export function getOrientedPaperDimensions(
  paper: PaperSize,
  orientation: PaperOrientation = 'portrait'
): { widthMm: number; heightMm: number } {
  const base = PAPER_DIMENSIONS[paper];
  if (orientation === 'landscape') {
    return { widthMm: base.heightMm, heightMm: base.widthMm };
  }
  return { widthMm: base.widthMm, heightMm: base.heightMm };
}

export function getAttendancePaginationLimits(
  paper: PaperSize,
  orientation: PaperOrientation = 'portrait'
): { rowsPerFullPage: number; rowsOnLastPage: number; twoColMaxRowsPerColumn: number } {
  if (orientation === 'landscape') {
    return paper === 'F4'
      ? { rowsPerFullPage: 16, rowsOnLastPage: 10, twoColMaxRowsPerColumn: 15 }
      : { rowsPerFullPage: 15, rowsOnLastPage: 9, twoColMaxRowsPerColumn: 14 };
  }
  return paper === 'F4'
    ? { rowsPerFullPage: 31, rowsOnLastPage: 26, twoColMaxRowsPerColumn: 32 }
    : { rowsPerFullPage: 25, rowsOnLastPage: 20, twoColMaxRowsPerColumn: 26 };
}

export const ATTENDANCE_PAGINATION_LIMITS: Record<
  PaperSize,
  { rowsPerFullPage: number; rowsOnLastPage: number }
> = {
  A4: { rowsPerFullPage: 25, rowsOnLastPage: 20 },
  F4: { rowsPerFullPage: 31, rowsOnLastPage: 26 },
};

export const MAX_SCHEDULE_DAYS = 10;
export const MAX_SPREADSHEET_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_SPREADSHEET_ROWS = 2000;
export const WARNING_SPREADSHEET_ROWS = 1000;

export type AssetKind = 'leftLogo' | 'rightLogo' | 'signature' | 'stamp' | 'photo';

export interface AssetValidationRule {
  kind: AssetKind;
  label: string;
  acceptedMimeTypes: string[];
  acceptedExtensions: string[];
  maxSizeBytes: number;
  maxSizeLabel: string;
  recommendedWidth: number;
  recommendedHeight: number;
  minWidth: number;
  minHeight: number;
  targetRatio: number; // width / height
  storeMaxWidth: number;
  storeMaxHeight: number;
  preserveTransparency: boolean;
  helperText: string;
}

export const ASSET_RULES: Record<AssetKind, AssetValidationRule> = {
  leftLogo: {
    kind: 'leftLogo',
    label: 'Logo Kiri (Pemda/Dinas/Yayasan)',
    acceptedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
    maxSizeBytes: 2 * 1024 * 1024,
    maxSizeLabel: '2 MB',
    recommendedWidth: 300,
    recommendedHeight: 300,
    minWidth: 150,
    minHeight: 150,
    targetRatio: 1,
    storeMaxWidth: 400,
    storeMaxHeight: 400,
    preserveTransparency: true,
    helperText:
      'Format: PNG, JPG, JPEG, WEBP (disarankan PNG transparan) · Maks. 2 MB · Rekomendasi 300 × 300 px (rasio 1:1, minimal 150 × 150 px agar tajam saat dicetak).',
  },
  rightLogo: {
    kind: 'rightLogo',
    label: 'Logo Kanan (Sekolah)',
    acceptedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
    maxSizeBytes: 2 * 1024 * 1024,
    maxSizeLabel: '2 MB',
    recommendedWidth: 300,
    recommendedHeight: 300,
    minWidth: 150,
    minHeight: 150,
    targetRatio: 1,
    storeMaxWidth: 400,
    storeMaxHeight: 400,
    preserveTransparency: true,
    helperText:
      'Format: PNG, JPG, JPEG, WEBP (disarankan PNG transparan) · Maks. 2 MB · Rekomendasi 300 × 300 px (rasio 1:1, minimal 150 × 150 px agar tajam saat dicetak).',
  },
  signature: {
    kind: 'signature',
    label: 'Tanda Tangan Kepala Sekolah',
    acceptedMimeTypes: ['image/png', 'image/jpeg'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg'],
    maxSizeBytes: 1 * 1024 * 1024,
    maxSizeLabel: '1 MB',
    recommendedWidth: 400,
    recommendedHeight: 200,
    minWidth: 200,
    minHeight: 100,
    targetRatio: 2,
    storeMaxWidth: 800,
    storeMaxHeight: 400,
    preserveTransparency: true,
    helperText:
      'Format: PNG (sangat disarankan latar transparan) atau JPG/JPEG · Maks. 1 MB · Rekomendasi 400 × 200 px (rasio 2:1, minimal 200 × 100 px).',
  },
  stamp: {
    kind: 'stamp',
    label: 'Stempel (Opsional)',
    acceptedMimeTypes: ['image/png', 'image/jpeg'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg'],
    maxSizeBytes: 1 * 1024 * 1024,
    maxSizeLabel: '1 MB',
    recommendedWidth: 300,
    recommendedHeight: 300,
    minWidth: 150,
    minHeight: 150,
    targetRatio: 1,
    storeMaxWidth: 400,
    storeMaxHeight: 400,
    preserveTransparency: true,
    helperText:
      'Format: PNG transparan, JPG, JPEG · Maks. 1 MB · Rekomendasi 300 × 300 px (minimal 150 × 150 px).',
  },
  photo: {
    kind: 'photo',
    label: 'Foto Peserta',
    acceptedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    acceptedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
    maxSizeBytes: 500 * 1024,
    maxSizeLabel: '500 KB',
    recommendedWidth: 300,
    recommendedHeight: 400,
    minWidth: 150,
    minHeight: 200,
    targetRatio: 0.75,
    storeMaxWidth: 300,
    storeMaxHeight: 400,
    preserveTransparency: false,
    helperText:
      'Format: JPG, JPEG, PNG, WEBP · Maks. 500 KB per foto · Rekomendasi 300 × 400 px (rasio 3:4). Beri nama file sesuai NISN atau Nomor Peserta, contoh: 0012345678.jpg',
  },
};
