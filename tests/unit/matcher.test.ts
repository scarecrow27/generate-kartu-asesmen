import { describe, expect, it } from 'vitest';
import { normalizePhotoMatchKey } from '../../src/services/photoMatcher';
import { buildPdfFilename } from '../../src/services/exportPdf';
import { formatIndonesianDate } from '../../src/utils/formatDate';
import { sanitizeFilename } from '../../src/utils/sanitizeFilename';

describe('Photo Matcher & Filename Utilities', () => {
  it('normalizes photo filenames for matching (strip extension, spaces, case)', () => {
    expect(normalizePhotoMatchKey('0081234567.jpg')).toBe('0081234567');
    expect(normalizePhotoMatchKey(' 26-0001-001 .JPEG')).toBe('26-0001-001');
    expect(normalizePhotoMatchKey('008 123 4567.png')).toBe('0081234567');
  });

  it('formats Indonesian dates accurately', () => {
    expect(formatIndonesianDate('2026-12-01')).toBe('1 Desember 2026');
    expect(formatIndonesianDate('2026-01-15')).toBe('15 Januari 2026');
  });

  it('builds sanitized PDF filenames', () => {
    expect(buildPdfFilename('cards', 'Sumatif Akhir Semester (ASAS)', '2026/2027')).toBe(
      'Kartu-Peserta_Sumatif-Akhir-Semester-ASAS_2026-2027.pdf'
    );
    expect(buildPdfFilename('attendance', 'STS Ganjil', '2026/2027')).toBe(
      'Daftar-Hadir_STS-Ganjil_2026-2027.pdf'
    );
    expect(sanitizeFilename('  ///  ')).toBe('dokumen');
  });
});
