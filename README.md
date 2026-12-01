# ExamDoc Generator

Aplikasi web 100% *client-side* untuk menghasilkan **Kartu Peserta Ujian** dan **Daftar Hadir Peserta** siap cetak (kertas **A4** dan **F4/Folio**) dari data sekolah, jadwal ringkas, aset gambar, dan spreadsheet Excel/CSV.

## Fitur Utama
- **Privasi Penuh (100% Browser)**: Tidak ada backend atau pengiriman data siswa ke server.
- **Wizard 3 Langkah**:
  1. **Kop, Logo & Pengesahan**: Kop 2 logo, detail ujian, pengesahan kepala sekolah, upload tanda tangan & stempel dengan slider skala dan posisi real-time.
  2. **Jadwal & Data Peserta**: Jadwal ujian ringkas (toggleable), template Excel standar (2 sheet), impor `.xlsx/.xls/.csv`, pemetaan kolom manual, validasi V-01..V-09, tabel virtualisasi dengan edit sel inline, serta upload foto peserta massal (cocok otomatis dengan NISN / Nomor Peserta).
  3. **Preview & Cetak**: Live preview skala kertas A4/F4 dengan zoom, Kartu Peserta (6 atau 8 kartu/halaman), Daftar Hadir dikelompokkan per Ruang & Sesi dengan kolom tanda tangan zig-zag ganjil-genap, ekspor `window.print()` (vektor presisi) maupun `Unduh PDF (Cepat)`.
- **Auto-Save Lokal**: Konfigurasi dan data tersimpan otomatis di `localStorage` & `IndexedDB`.

## Menjalankan Proyek

```bash
npm install
npm run dev
```

## Pengujian & Build

```bash
npm test
npm run lint
npm run build
```
