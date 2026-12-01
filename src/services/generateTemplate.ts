import * as XLSX from 'xlsx';

export function buildTemplateWorkbook(): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  const dataRows = [
    ['nomor_peserta', 'nama_lengkap', 'nis_nisn', 'kelas', 'ruang_ujian', 'sesi'],
    ['26-0001-001', 'AHMAD FAUZI', '0081234567', 'IX A', 'Ruang 01', '1'],
    ['26-0001-002', 'SITI AISYAH', '0081234568', 'IX A', 'Ruang 01', '1'],
  ];

  const wsData = XLSX.utils.aoa_to_sheet(dataRows);
  wsData['!cols'] = [
    { wch: 18 },
    { wch: 28 },
    { wch: 16 },
    { wch: 12 },
    { wch: 15 },
    { wch: 8 },
  ];

  // Force text format on all cells so Excel preserves leading zeros (e.g. NISN)
  const range = XLSX.utils.decode_range(wsData['!ref'] ?? 'A1:F3');
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const cell = wsData[addr];
      if (cell) {
        cell.t = 's';
        cell.z = '@';
      }
    }
  }

  XLSX.utils.book_append_sheet(wb, wsData, 'Data Peserta');

  const guideRows = [
    ['Kolom', 'Wajib', 'Keterangan & Aturan'],
    ['nomor_peserta', 'Ya', 'Nomor peserta ujian, harus unik (1–25 karakter). Format teks agar angka 0 di depan tidak hilang.'],
    ['nama_lengkap', 'Ya', 'Nama lengkap siswa (2–80 karakter).'],
    ['nis_nisn', 'Ya', 'NIS atau NISN berupa angka (4–20 digit, disarankan 10 digit untuk NISN). Format sel sebagai Teks agar nol di depan terjaga.'],
    ['kelas', 'Ya', 'Nama kelas/rombel, contoh: IX A, 9A, XII IPA 1.'],
    ['ruang_ujian', 'Ya', 'Nama/kode ruang ujian, contoh: Ruang 01. Digunakan untuk pengelompokan Daftar Hadir.'],
    ['sesi', 'Tidak', 'Nomor/label sesi ujian (default 1 jika dikosongkan).'],
    ['', '', ''],
    ['Catatan:', '', 'Anda boleh menghapus baris contoh (baris 2–3) lalu mengisi data peserta mulai baris 2. Maksimal 2.000 baris.'],
  ];

  const wsGuide = XLSX.utils.aoa_to_sheet(guideRows);
  wsGuide['!cols'] = [{ wch: 18 }, { wch: 10 }, { wch: 85 }];
  XLSX.utils.book_append_sheet(wb, wsGuide, 'Petunjuk');

  return wb;
}

export function downloadParticipantTemplate(): void {
  const wb = buildTemplateWorkbook();
  XLSX.writeFile(wb, 'template-data-peserta.xlsx');
}
