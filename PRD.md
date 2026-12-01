# PRD — Generator Administrasi Ujian Sekolah

| Atribut | Nilai |
|---|---|
| Nama Produk | **ExamDoc Generator** (nama kerja) |
| Versi Dokumen | 1.0 |
| Platform | Web App (SPA), 100% client-side |
| Bahasa Antarmuka | Bahasa Indonesia |
| Output Utama | Kartu Peserta Ujian, Daftar Hadir Peserta (PDF siap cetak) |

---

## 1. Ringkasan Proyek & Tujuan (Overview & Goals)

### 1.1 Latar Belakang
Panitia ujian sekolah umumnya membuat Kartu Peserta dan Daftar Hadir secara manual di Word/Excel. Prosesnya lambat, rawan salah ketik nama/nomor, tata letak tidak konsisten, dan sulit diulang setiap semester. Aplikasi ini mengotomatisasi pembuatan kedua dokumen tersebut dari satu sumber data.

### 1.2 Deskripsi Produk
Aplikasi web berbasis wizard yang menerima:
1. Input manual (kop sekolah 2 logo, detail ujian, jadwal ringkas, pengesahan kepala sekolah),
2. Unggahan aset gambar (logo kiri, logo kanan, tanda tangan/stempel, foto peserta opsional),
3. Unggahan spreadsheet data peserta (`.xlsx`, `.xls`, `.csv`),

lalu menghasilkan **Kartu Peserta Ujian** dan **Daftar Hadir Peserta** dengan live preview dan ekspor PDF/cetak presisi untuk kertas **A4** dan **F4/Folio**.

### 1.3 Tujuan (Goals)
| ID | Tujuan | Indikator Keberhasilan |
|---|---|---|
| G1 | Mempercepat pembuatan dokumen administrasi ujian | Operator menyelesaikan seluruh alur untuk 500 peserta dalam ≤ 10 menit |
| G2 | Menjaga privasi data siswa | Tidak ada request jaringan yang membawa data peserta (verifikasi di DevTools Network) |
| G3 | Hasil cetak presisi | Tidak ada elemen terpotong antar halaman pada A4 dan F4 |
| G4 | Mudah dipakai non-teknis | Operator baru berhasil menghasilkan PDF tanpa panduan tambahan (uji usability ≥ 4 dari 5 orang) |
| G5 | Dapat dipakai ulang | Data kop, logo, dan pengesahan tersimpan otomatis untuk ujian berikutnya |

### 1.4 Non-Goals (di luar cakupan v1)
- Login, akun pengguna, database server, sinkronisasi cloud.
- Pembuatan soal, penilaian, atau pengolahan nilai.
- Kartu peserta dengan QR/barcode (masuk fase berikutnya).
- Penjadwalan pengawas otomatis.

### 1.5 Jenis Asesmen yang Didukung
Sumatif Tengah Semester (STS), Sumatif Akhir Semester (SAS/ASAS), Asesmen Akhir Jenjang, Ulangan Harian Bersama, dan jenis lain lewat isian bebas **Nama Ujian**. Tersedia dropdown preset dengan opsi "Lainnya (ketik manual)".

---

## 2. Target Pengguna & User Stories

### 2.1 Persona
| Persona | Deskripsi | Kebutuhan Utama |
|---|---|---|
| **Operator Sekolah** | Staf TU/operator Dapodik, kemampuan Excel menengah | Cepat mengolah ratusan peserta, template Excel jelas |
| **Panitia Ujian** | Guru yang ditugasi menyiapkan administrasi ujian | Mengatur jadwal ringkas, ruang, dan sesi; hasil rapi |
| **Guru / Wali Kelas** | Membuat ulangan harian bersama per kelas | Alur singkat, data sedikit |
| **Kepala Sekolah** | Pihak pengesah dokumen | Tanda tangan dan stempel tampil proporsional |

### 2.2 User Stories
**Setup Kop & Pengesahan**
- US-01: Sebagai operator, saya ingin mengisi kop 2 logo (Pemda/Dinas/Yayasan dan sekolah) agar dokumen tampak resmi.
- US-02: Sebagai operator, saya ingin mengunggah logo dengan helper text format/ukuran/piksel yang jelas agar tidak salah file.
- US-03: Sebagai operator, saya ingin mengunggah tanda tangan (dan stempel opsional) lalu mengatur skala dan posisi vertikal lewat slider agar pas di atas nama kepala sekolah.
- US-04: Sebagai operator, saya ingin data kop/pengesahan tersimpan otomatis agar tidak mengetik ulang tiap semester.

**Jadwal & Data Peserta**
- US-05: Sebagai panitia, saya ingin menambah/menghapus hari jadwal (Hari/Tanggal + 2 mapel, tanpa jam) agar jadwal ringkas tercetak di kartu.
- US-06: Sebagai panitia, saya ingin menyembunyikan tabel jadwal agar kartu lebih ringkas dan muat lebih banyak per lembar.
- US-07: Sebagai operator, saya ingin mengunduh template Excel standar agar format data benar sejak awal.
- US-08: Sebagai operator, saya ingin mengunggah Excel/CSV, melihat preview tabel, dan memperbaiki data langsung di browser.
- US-09: Sebagai operator, saya ingin melihat error validasi per baris/kolom (kolom wajib kosong, nomor peserta ganda) sebelum lanjut.
- US-10: Sebagai operator, saya ingin mengunggah foto siswa massal yang otomatis dicocokkan dengan NISN/Nomor Peserta; jika tidak ada, tampil avatar siluet.

**Preview & Cetak**
- US-11: Sebagai panitia, saya ingin live preview kartu dan daftar hadir sebelum cetak.
- US-12: Sebagai panitia, saya ingin memilih ukuran kertas (A4/F4) dan jumlah kartu per halaman.
- US-13: Sebagai panitia, saya ingin daftar hadir otomatis dikelompokkan per Ruang Ujian dan Kelas/Sesi.
- US-14: Sebagai operator, saya ingin ekspor PDF dan cetak langsung dengan hasil tidak terpotong.

---

## 3. Arsitektur & Tech Stack yang Direkomendasikan

### 3.1 Prinsip Arsitektur
- **Client-side only**: tidak ada backend; semua parsing, validasi, render, dan ekspor berjalan di browser.
- **Single source of truth**: satu store global (`examStore`) menjadi sumber data bagi form, preview, dan dokumen cetak.
- **Pemisahan layer**: UI (komponen) → state (store) → domain (parser, validator, paginator) → render cetak (komponen dokumen murni dengan satuan `mm`).
- **Dokumen cetak = komponen React murni** yang menerima props dan tidak bergantung pada state UI, sehingga preview dan cetak identik.

### 3.2 Tech Stack
| Lapisan | Pilihan | Alasan |
|---|---|---|
| Build tool | **Vite 5+** | Cepat, output statis, mudah dihosting (Netlify/Vercel/GitHub Pages) |
| Framework | **React 18 + TypeScript** | Ekosistem luas, tipe aman untuk skema data |
| Styling | **Tailwind CSS 3/4** + CSS khusus `print.css` | Cepat untuk UI; CSS murni untuk presisi cetak dalam `mm` |
| State | **Zustand** + middleware `persist` | Ringan, mudah dipersist ke `localStorage` |
| Form | **React Hook Form + Zod** | Validasi skema terpusat, error message mudah |
| Parsing spreadsheet | **SheetJS (`xlsx`)** untuk `.xlsx/.xls`; **PapaParse** untuk `.csv` | Dukungan format luas, berjalan di browser |
| Generate template Excel | **SheetJS** (`aoa_to_sheet`, `writeFile`) | Tanpa server |
| Kompresi gambar | `canvas` API native (+ opsional `browser-image-compression`) | Mengecilkan ukuran sebelum disimpan |
| Ekspor PDF | **Utama: `window.print()` + `@page`** (Save as PDF). **Alternatif satu klik: `html2pdf.js`** | Print native paling presisi; html2pdf untuk kemudahan |
| Ikon | `lucide-react` | Ringan |
| Tabel preview/edit | Komponen custom sederhana atau **TanStack Table** + virtualisasi (`@tanstack/react-virtual`) | Performa untuk ≥ 1.000 baris |
| Testing | **Vitest** (unit), **Playwright** (E2E + snapshot PDF) | Menjamin regresi layout |
| Lint/format | ESLint + Prettier | Konsistensi kode |

> **Catatan keputusan PDF:** `window.print()` menghasilkan teks vektor, ukuran file kecil, dan page-break akurat. `html2pdf.js` merender ke kanvas sehingga file lebih besar dan teks kurang tajam; gunakan hanya sebagai tombol "Unduh PDF (cepat)" dengan peringatan, atau untuk ≤ 100 halaman.

### 3.3 Diagram Alur Data
```
[Form Setup] ─┐
[Upload Aset] ─┼─> examStore (Zustand) ──persist──> localStorage (teks + gambar terkompresi)
[Upload Excel]─┘          │
                          ├─> Validator (Zod + aturan bisnis)
                          ├─> Paginator (kartu per halaman, baris hadir per halaman)
                          └─> <PrintDocument> ──> Preview (layar) / window.print / html2pdf
```

### 3.4 Kebutuhan Non-Fungsional
| Kategori | Persyaratan |
|---|---|
| Performa | Parse + validasi 2.000 baris < 2 detik; render preview 500 kartu tanpa freeze (render bertahap/virtualisasi) |
| Privasi | Tidak ada pengiriman data peserta ke server, tanpa analytics yang membawa data siswa |
| Kompatibilitas | Chrome/Edge ≥ 110, Firefox ≥ 110, Safari ≥ 16 (cetak optimal di Chrome/Edge) |
| Responsif | UI wizard nyaman di desktop ≥ 1024 px; tablet didukung; mobile hanya mode baca preview |
| Aksesibilitas | Kontras WCAG AA, label form jelas, navigasi keyboard di wizard |
| Ketahanan | Aplikasi tetap berjalan jika `localStorage` penuh/diblokir (tampilkan peringatan, lanjut tanpa autosave) |
| Offline | Opsional PWA (fase berikutnya) |

---

## 4. Alur Pengguna (User Flow Step-by-Step)

### 4.1 Gambaran Wizard
```
Langkah 1: Setup Kop, Logo & Pengesahan
        ↓ (validasi wajib lolos)
Langkah 2: Input Jadwal & Upload Data Siswa
        ↓ (minimal 1 baris peserta valid)
Langkah 3: Preview & Cetak
```
Stepper selalu terlihat di atas. Pengguna boleh kembali ke langkah sebelumnya tanpa kehilangan data. Langkah berikutnya terkunci sampai validasi langkah saat ini lolos.

### 4.2 Langkah 1 — Setup Kop, Logo & Pengesahan
1. Pengguna mengisi **Kop Sekolah**: Pemda/Dinas/Yayasan, Nama Sekolah, NPSN, Alamat, Kontak/Website.
2. Pengguna mengunggah **Logo Kiri** dan **Logo Kanan**; sistem memvalidasi format/ukuran/dimensi dan menampilkan thumbnail.
3. Pengguna mengisi **Detail Ujian**: Nama Ujian, Tahun Pelajaran, Semester, ukuran kertas, jumlah kartu per halaman.
4. Pengguna mengisi **Pengesahan**: Jabatan (default "Kepala Sekolah"), Nama + Gelar, NIP/NIY, Kota/Kabupaten, Tanggal Penetapan.
5. Pengguna mengunggah **Tanda Tangan** (+ Stempel opsional), lalu mengatur slider skala dan posisi vertikal pada mini preview.
6. Panel kanan menampilkan **live preview kop** dan kartu contoh.
7. Klik **Lanjut** → validasi → Langkah 2.

### 4.3 Langkah 2 — Jadwal & Data Siswa
1. Toggle **"Tampilkan jadwal di Kartu Peserta"** (default: ON).
2. Jika ON: tambah/hapus baris hari (Hari/Tanggal, Mapel 1, Mapel 2).
3. Klik **Download Template Excel** (opsional), lalu mengisi data di Excel.
4. **Upload file** `.xlsx/.xls/.csv`; sistem memetakan kolom otomatis (case-insensitive, alias dikenali).
5. Tabel preview tampil; sel error ditandai merah; pengguna dapat edit sel, tambah/hapus baris.
6. (Opsional) **Upload Foto Siswa Massal**; sistem menampilkan ringkasan: *"312 cocok, 5 tidak cocok, 3 ditolak (ukuran/format)"*.
7. Klik **Lanjut** (aktif jika tidak ada error blocking).

### 4.4 Langkah 3 — Preview & Cetak
1. Tab **Kartu Peserta** dan **Daftar Hadir**.
2. Panel opsi: kertas A4/F4, orientasi (kartu: portrait; daftar hadir: portrait), kartu per halaman, tampil/sembunyi jadwal, filter ruang/kelas.
3. Live preview halaman-per-halaman dengan zoom.
4. Tombol **Cetak** (`window.print`) dan **Unduh PDF**.
5. Tombol **Reset Semua Data** (dengan konfirmasi) dan **Ekspor/Impor Konfigurasi (.json)** (opsional MVP+).

### 4.5 Penanganan Kasus Khusus
| Kasus | Perilaku |
|---|---|
| Refresh browser | Data teks & gambar terkompresi dipulihkan dari `localStorage`; data peserta dipulihkan jika muat kuota (lihat 5.6) |
| File Excel salah kolom | Tampilkan dialog pemetaan kolom manual |
| Peserta tanpa Ruang | Dikelompokkan ke grup "Tanpa Ruang" dengan peringatan |
| Nama sangat panjang | Teks mengecil otomatis (min. 8 pt) atau wrap 2 baris |

---

## 5. Spesifikasi Fitur Fungsional (Detail per Modul)

### 5.1 Modul A — Identitas & Kop Sekolah

**Field Form**
| Field | Key JSON | Tipe | Wajib | Validasi | Contoh |
|---|---|---|---|---|---|
| Pemda/Dinas/Yayasan (baris atas) | `school.authority` | string | Ya | 3–100 karakter | PEMERINTAH KABUPATEN KUTAI KARTANEGARA / DINAS PENDIDIKAN |
| Nama Sekolah | `school.name` | string | Ya | 3–100 | SMP NEGERI 1 LOA JANAN |
| NPSN | `school.npsn` | string | Tidak | Tepat 8 digit angka jika diisi | 30401234 |
| Alamat Lengkap | `school.address` | string | Ya | 5–200 | Jl. Contoh No. 1, Kec. Loa Janan |
| Kontak/Website | `school.contact` | string | Tidak | ≤ 120 | Telp. (0541) 000000 · www.sekolah.sch.id |

Pada kop, teks `authority` ditulis kapital; `name` dicetak tebal dan lebih besar.

**Field Detail Ujian**
| Field | Key JSON | Tipe | Wajib | Aturan |
|---|---|---|---|---|
| Nama Ujian | `exam.name` | string | Ya | Preset: *Sumatif Tengah Semester*, *Sumatif Akhir Semester (ASAS)*, *Asesmen Akhir Jenjang*, *Ulangan Harian Bersama*, *Lainnya* |
| Tahun Pelajaran | `exam.academicYear` | string | Ya | Format `YYYY/YYYY`, tahun kedua = tahun pertama + 1 |
| Semester | `exam.semester` | enum | Ya | `Ganjil` \| `Genap` |
| Ukuran Kertas | `layout.paper` | enum | Ya | `A4` \| `F4` |
| Kartu per Halaman | `layout.cardsPerPage` | enum | Ya | Otomatis sesuai jadwal (lihat 6.4), dapat diubah manual |

### 5.2 Modul B — Jadwal Ujian Ringkas (Toggleable)

- Toggle `schedule.enabled` (boolean, default `true`).
- Form dinamis: tombol **+ Tambah Hari** dan ikon hapus per baris.
- **Tanpa kolom jam.** Setiap baris hanya: Hari/Tanggal + Mapel 1 + Mapel 2.
- Batas: minimal 1 dan maksimal **10 hari** (lebih dari 6 → font tabel mengecil otomatis; tampilkan peringatan jika > 8).
- Baris dapat diurutkan dengan tombol naik/turun.

**Skema JSON**
```json
{
  "schedule": {
    "enabled": true,
    "days": [
      { "id": "uuid", "dateLabel": "Senin, 1 Desember 2026", "subject1": "Matematika", "subject2": "Bahasa Indonesia" },
      { "id": "uuid", "dateLabel": "Selasa, 2 Desember 2026", "subject1": "IPA", "subject2": "Bahasa Inggris" }
    ]
  }
}
```

**Validasi**
| Field | Aturan |
|---|---|
| `dateLabel` | Wajib, 3–40 karakter, teks bebas (mis. "Senin, 1 Des 2026") |
| `subject1` | Wajib, 2–40 karakter |
| `subject2` | Opsional (boleh kosong → tercetak "—"), ≤ 40 karakter |

### 5.3 Modul C — Pengesahan Kepala Sekolah

| Field | Key JSON | Tipe | Wajib | Aturan |
|---|---|---|---|---|
| Jabatan Penandatangan | `signer.title` | string | Ya | Default "Kepala Sekolah", ≤ 50 |
| Nama Lengkap & Gelar | `signer.name` | string | Ya | 3–80 |
| NIP/NIY | `signer.nip` | string | Tidak | Angka/spasi/titik/strip, ≤ 25; jika kosong, baris NIP disembunyikan |
| Kota/Kabupaten | `signer.city` | string | Ya | 2–60 |
| Tanggal Penetapan | `signer.date` | string (ISO `YYYY-MM-DD`) | Ya | Tampil sebagai "Kota, 1 Desember 2026" (format `id-ID`) |

### 5.4 Modul D — Unggah Aset Gambar

#### 5.4.1 Aturan Validasi Aset (Tabel Ringkas)
| Aset | Format | Maks. Ukuran File | Dimensi Rekomendasi | Dimensi Minimum | Rasio | Catatan |
|---|---|---|---|---|---|---|
| Logo Kiri (Pemda/Dinas/Yayasan) | `.png`, `.jpg`, `.jpeg`, `.webp` | **2 MB** | **300 × 300 px** | 150 × 150 px | 1:1 | PNG transparan disarankan |
| Logo Kanan (Sekolah) | `.png`, `.jpg`, `.jpeg`, `.webp` | **2 MB** | **300 × 300 px** | 150 × 150 px | 1:1 | PNG transparan disarankan |
| Tanda Tangan Kepala Sekolah | `.png` (disarankan transparan), `.jpg`, `.jpeg` | **1 MB** | **400 × 200 px** | 200 × 100 px | 2:1 | Slider skala & posisi vertikal |
| Stempel (opsional) | `.png`, `.jpg`, `.jpeg` | **1 MB** | 300 × 300 px | 150 × 150 px | 1:1 | Ditumpuk sebagian di atas tanda tangan |
| Foto Peserta (batch) | `.jpg`, `.jpeg`, `.png`, `.webp` | **500 KB** per foto | **300 × 400 px** | 150 × 200 px | 3:4 | Nama file = NISN atau Nomor Peserta |

#### 5.4.2 Aturan Perilaku Validasi
1. **Cek urutan**: ekstensi + MIME type → ukuran file → dimensi (baca via `createImageBitmap`/`Image`).
2. **Ditolak (error, blocking)**: format tidak didukung; ukuran melebihi batas; dimensi di bawah minimum; file bukan gambar valid.
3. **Peringatan (warning, non-blocking)**: dimensi di bawah rekomendasi tetapi di atas minimum; rasio menyimpang > 10% dari rasio target → tawarkan tombol **"Crop otomatis (tengah)"** atau lanjut apa adanya (tampilan `object-fit: contain`).
4. **Pesan error contoh**: *"Ukuran file 2,4 MB melebihi batas 2 MB. Kompres gambar atau pilih file lain."*
5. **Kompresi otomatis saat disimpan** (lihat 5.6): gambar di-downscale ke dimensi maksimum lalu disimpan sebagai data URL.
6. Tombol **Hapus** pada setiap aset dan thumbnail dengan latar kotak-kotak (checkerboard) agar transparansi terlihat.

#### 5.4.3 Helper Text (Wajib Tampil di Bawah Tombol Upload)
- **Logo Kiri/Kanan:**
  `Format: PNG, JPG, JPEG, WEBP (disarankan PNG transparan) · Maks. 2 MB · Rekomendasi 300 × 300 px (rasio 1:1, minimal 150 × 150 px agar tajam saat dicetak).`
- **Tanda Tangan:**
  `Format: PNG (sangat disarankan latar transparan) atau JPG/JPEG · Maks. 1 MB · Rekomendasi 400 × 200 px (rasio 2:1, minimal 200 × 100 px).`
- **Stempel (opsional):**
  `Format: PNG transparan, JPG, JPEG · Maks. 1 MB · Rekomendasi 300 × 300 px (minimal 150 × 150 px).`
- **Foto Peserta (batch):**
  `Format: JPG, JPEG, PNG, WEBP · Maks. 500 KB per foto · Rekomendasi 300 × 400 px (rasio 3:4). Beri nama file sesuai NISN atau Nomor Peserta, contoh: 0012345678.jpg`

#### 5.4.4 Kontrol Tanda Tangan (Slider)
| Kontrol | Tipe | Rentang | Default | Satuan |
|---|---|---|---|---|
| Skala (zoom) | slider | 50%–200% | 100% | persen terhadap lebar dasar 40 mm |
| Posisi Vertikal | slider | −15 mm s.d. +15 mm | 0 | mm relatif ke posisi dasar (di atas nama) |
| Posisi Horizontal (opsional) | slider | −10 mm s.d. +10 mm | 0 | mm |
| Reset | tombol | — | — | Mengembalikan ke default |

- Mini preview menampilkan blok pengesahan nyata (titimangsa, jabatan, area tanda tangan, nama, NIP) dan memperbarui real-time.
- Nilai tersimpan: `signer.signature = { dataUrl, scale, offsetY, offsetX }`.
- Tanda tangan dirender dengan `mix-blend-mode: multiply` agar JPG berlatar putih tidak menutupi teks.
- Jika stempel diunggah, ia ditempatkan `position:absolute` pada sisi kiri tanda tangan dengan opacity 0.85 dan ikut slider yang sama (skala stempel terpisah, default 100%).

#### 5.4.5 Foto Peserta — Default Dummy & Batch Upload
- **Default**: kotak pas foto **3 × 4 cm** menampilkan SVG avatar siluet (kepala + bahu, abu-abu netral, latar putih, bingkai tipis). SVG inline (bukan file eksternal) agar pasti tercetak.
- **Batch upload**: dialog menerima banyak file sekaligus (drag & drop).
- **Aturan pencocokan** (urutan prioritas):
  1. Nama file (tanpa ekstensi, di-trim) sama dengan `nisn_nis` peserta;
  2. jika tidak ada, sama dengan `nomor_peserta`.
  Pencocokan tidak sensitif huruf besar/kecil; abaikan spasi.
- **Hasil**: laporan ringkas (cocok / tidak cocok / ditolak) + daftar nama file yang tidak cocok (dapat diunduh sebagai `.txt`).
- **Penyimpanan**: foto dikompresi ke 300 × 400 px (JPEG q=0.8) dan disimpan di **memori sesi**; persist opsional ke **IndexedDB** (bukan `localStorage`) karena batas kuota. Jika pengguna menutup tab tanpa persist, foto harus diunggah ulang (tampilkan peringatan jelas).
- **Arsitektur siap pakai**: field `photo?: string` pada `Participant` sudah ada sejak MVP; `PhotoBox` otomatis memilih foto jika tersedia, jika tidak → avatar dummy.

### 5.5 Modul E — Data Peserta (Spreadsheet)

#### 5.5.1 Format File
`.xlsx`, `.xls`, `.csv` (UTF-8; delimiter `,` atau `;` dideteksi otomatis). Maks. ukuran file **5 MB**, maks. **2.000 baris** peserta (peringatan di atas 1.000).

#### 5.5.2 Skema Kolom Excel
| Urutan | Header Template | Key JSON | Tipe | Wajib | Aturan Validasi |
|---|---|---|---|---|---|
| 1 | `nomor_peserta` | `examNumber` | string | **Ya** | Unik; 1–25 karakter; dipertahankan sebagai teks (jangan hilangkan nol di depan) |
| 2 | `nama_lengkap` | `fullName` | string | **Ya** | 2–80 karakter; di-trim; spasi ganda dirapikan |
| 3 | `nis_nisn` | `studentId` | string | **Ya** | 4–20 karakter, hanya angka (NISN 10 digit; beri peringatan jika ≠ 10 digit) |
| 4 | `kelas` | `className` | string | **Ya** | 1–20 karakter (mis. `IX A`, `9A`) |
| 5 | `ruang_ujian` | `room` | string | **Ya** | 1–30 karakter (mis. `Ruang 01`) |
| 6 | `sesi` | `session` | string | Tidak | Default `1` jika kosong; 1–10 karakter |

**Alias header yang dikenali (case-insensitive, abaikan spasi/underscore):**
- `nomor_peserta`: "no peserta", "nomor ujian", "no ujian", "nopes"
- `nama_lengkap`: "nama", "nama siswa", "nama peserta"
- `nis_nisn`: "nis", "nisn", "nis/nisn"
- `kelas`: "rombel", "kelas/rombel"
- `ruang_ujian`: "ruang", "ruangan"
- `sesi`: "session", "shift"

**Contoh isi template (baris 2–3 contoh yang bisa dihapus):**
| nomor_peserta | nama_lengkap | nis_nisn | kelas | ruang_ujian | sesi |
|---|---|---|---|---|---|
| 26-0001-001 | AHMAD FAUZI | 0081234567 | IX A | Ruang 01 | 1 |
| 26-0001-002 | SITI AISYAH | 0081234568 | IX A | Ruang 01 | 1 |

Template juga memuat sheet kedua **"Petunjuk"** berisi keterangan setiap kolom dan batasan.

#### 5.5.3 Skema JSON Peserta
```json
{
  "participants": [
    {
      "id": "uuid",
      "examNumber": "26-0001-001",
      "fullName": "AHMAD FAUZI",
      "studentId": "0081234567",
      "className": "IX A",
      "room": "Ruang 01",
      "session": "1",
      "photo": null,
      "_errors": { "studentId": "NISN harus 10 digit" }
    }
  ]
}
```

#### 5.5.4 Aturan Validasi Upload
| Kode | Level | Kondisi | Tindakan |
|---|---|---|---|
| V-01 | Error (blocking) | Kolom wajib tidak ditemukan di header | Dialog pemetaan kolom manual |
| V-02 | Error (blocking) | Sel wajib kosong | Sel ditandai merah; wajib diperbaiki/hapus baris |
| V-03 | Error (blocking) | `nomor_peserta` duplikat | Tandai semua baris duplikat |
| V-04 | Warning | NISN bukan 10 digit | Tetap boleh lanjut |
| V-05 | Warning | `nis_nisn` duplikat | Tetap boleh lanjut |
| V-06 | Warning | `sesi` kosong | Isi default `1` |
| V-07 | Error | File > 5 MB / bukan format didukung | Tolak dengan pesan jelas |
| V-08 | Warning | Baris kosong sepenuhnya | Diabaikan otomatis |
| V-09 | Info | Spasi/huruf tidak konsisten | Trim otomatis; nama tidak diubah kapitalisasinya kecuali opsi "Kapital semua" dicentang |

#### 5.5.5 Tabel Preview & Edit Cepat
- Tabel dengan kolom sesuai skema + kolom status (✓ / ⚠ / ✕).
- Edit sel inline (klik ganda atau Enter), tambah baris, hapus baris (multi-select), cari, filter "hanya yang bermasalah".
- Ringkasan di atas tabel: *"Total 312 · Valid 309 · Peringatan 2 · Error 1"*.
- Tombol **Download Template Excel** selalu tersedia.
- Tombol **Ganti File** dan **Kosongkan Data**.

### 5.6 Modul F — Penyimpanan Lokal (Auto-save)

| Data | Lokasi | Kompresi/Batas |
|---|---|---|
| Teks form (kop, ujian, jadwal, pengesahan, pengaturan layout) | `localStorage` key `examdoc:v1:config` | JSON; tanpa kompresi |
| Logo kiri/kanan | `localStorage` (data URL) | Downscale maks. **400 × 400 px**; PNG jika transparan, selain itu WebP/JPEG q=0.85; target ≤ 80 KB/logo |
| Tanda tangan / stempel | `localStorage` (data URL) | Downscale maks. **800 × 400 px** (stempel 400 × 400); PNG (jaga transparansi); target ≤ 120 KB |
| Data peserta | `localStorage` key `examdoc:v1:participants` bila ukuran JSON ≤ 1,5 MB; selain itu IndexedDB | Fallback otomatis |
| Foto peserta | IndexedDB (opsional) | JPEG 300 × 400 q=0.8 (≈ 20–40 KB/foto) |

**Aturan:**
- Auto-save di-debounce 500 ms.
- Versi skema di key (`v1`) + fungsi migrasi.
- Jika `QuotaExceededError`: tampilkan toast *"Penyimpanan penuh, gambar tidak tersimpan otomatis"*, jangan crash.
- Tombol **Reset Semua Data** menghapus seluruh key `examdoc:*` dan IndexedDB terkait.
- Tampilkan indikator kecil *"Tersimpan otomatis · HH:MM"*.
- Catatan privasi di footer: *"Data diproses dan disimpan hanya di browser Anda."*

### 5.7 Modul G — Generator Kartu Peserta Ujian

**Komponen setiap kartu (atas ke bawah):**
1. **Kop mini 2 logo**: logo kiri (± 12 mm), teks tengah (authority kecil, nama sekolah tebal, alamat satu baris kecil), logo kanan (± 12 mm), garis pemisah tebal-tipis di bawahnya.
2. **Judul**: "KARTU PESERTA {NAMA UJIAN}" + baris "TAHUN PELAJARAN {YYYY/YYYY} · SEMESTER {X}".
3. **Blok identitas (kiri)** dalam format label : nilai — Nama, Nomor Peserta, NIS/NISN, Kelas, Ruang/Sesi.
4. **Kotak foto 3 × 4 cm (kanan)**: foto terunggah atau avatar dummy.
5. **Tabel jadwal ringkas** (jika `schedule.enabled`): kolom *Hari/Tanggal | Mata Pelajaran 1 | Mata Pelajaran 2* (tanpa jam).
6. **Blok pengesahan (kanan bawah)**: "{Kota}, {tanggal}" → Jabatan → area tanda tangan (+ stempel) → **Nama (bold, underline)** → NIP/NIY.
7. **Garis potong putus-putus** (`border: 0.3mm dashed #666`) mengelilingi kartu / pada gap antar kartu.

**Aturan konten:**
- Tidak ada elemen yang bergantung pada JS saat cetak (semua sudah dirender).
- Nama panjang: wrap maksimal 2 baris; jika masih tidak muat, font mengecil bertahap (10 → 8 pt).
- Urutan kartu: berdasarkan Ruang → Sesi → Kelas → Nomor Peserta (default), dapat diubah ke "sesuai urutan file".

### 5.8 Modul H — Generator Daftar Hadir Peserta

**Pengelompokan:** otomatis per **Ruang Ujian**, lalu per **Sesi**, lalu per **Kelas**. Setiap kombinasi (Ruang + Sesi) memulai **halaman baru**. Jika satu ruang berisi beberapa kelas, kolom Kelas ditampilkan per baris dan header halaman menuliskan daftar kelas (mis. "IX A, IX B").

**Komponen halaman:**
1. Kop sekolah penuh 2 logo (logo ± 20 mm).
2. Judul: "DAFTAR HADIR PESERTA {NAMA UJIAN}" + Tahun Pelajaran + Semester.
3. Blok informasi: Ruang, Sesi, Kelas, Hari/Tanggal (kosong untuk diisi manual, garis titik-titik), Mata Pelajaran (garis titik-titik).
4. **Tabel peserta** dengan kolom: **No | Nomor Peserta | Nama Siswa | Kelas | Tanda Tangan**.
5. **Kolom Tanda Tangan zig-zag ganjil-genap**: kolom dibagi dua sub-kolom; baris ganjil tanda tangan di sub-kolom kiri bernomor "1.", "3.", …; baris genap di sub-kolom kanan bernomor "2.", "4.", …, sehingga tanda tangan tidak berhimpitan. Implementasi: dua `<td>` pada kolom tanda tangan, salah satunya diisi `&nbsp;` bergantian menurut paritas `rowIndex`.
6. **Kotak rekapitulasi kehadiran**: *Jumlah Seharusnya*, *Hadir*, *Tidak Hadir* (Jumlah Seharusnya terisi otomatis; lainnya kosong untuk diisi manual).
7. **Kolom tanda tangan Pengawas Ruang**: "Pengawas Ruang," + garis nama + "NIP/NIY .........". Opsional 2 pengawas (toggle).
8. (Opsional) Blok "Mengetahui, Kepala Sekolah" dengan tanda tangan digital — toggle `attendance.showPrincipal` (default OFF).

**Paginasi:** baris per halaman dihitung otomatis (lihat 6.5). Jika peserta satu grup melebihi kapasitas halaman, tabel berlanjut ke halaman berikutnya dengan **header tabel diulang** (`thead { display: table-header-group }`) dan label "Halaman x dari y". Kotak rekap dan tanda tangan pengawas muncul di **halaman terakhir grup** dan tidak boleh terpisah dari minimal 3 baris terakhir tabel (`break-inside: avoid`).

### 5.9 Modul I — Preview & Ekspor

| Fitur | Spesifikasi |
|---|---|
| Live preview | Halaman ditampilkan sebagai "lembar kertas" skala layar (CSS `transform: scale()` dengan zoom 50–150%), bayangan, dan nomor halaman |
| Opsi | Kertas A4/F4, kartu per halaman, tampil/sembunyi jadwal, urutan, filter ruang/kelas, tampil/sembunyi stempel |
| Cetak | Tombol memanggil `window.print()`; stylesheet `@media print` menyembunyikan seluruh UI selain area dokumen |
| Unduh PDF | Dua opsi: **"Cetak → Simpan sebagai PDF"** (kualitas terbaik, petunjuk singkat ditampilkan) dan **"Unduh PDF (cepat)"** via `html2pdf.js` (scale 2, JPEG q=0.95, `pagebreak: { mode: ['css'] }`) |
| Progres | Untuk > 100 halaman, tampilkan progress bar dan eksekusi per chunk agar UI tidak freeze |
| Nama file | `Kartu-Peserta_{NamaUjian}_{TahunPelajaran}.pdf` dan `Daftar-Hadir_{...}.pdf` (disanitasi) |
| Peringatan cetak | Tampilkan tips: *"Pilih Skala 100% / Default, Margin: None/Default, aktifkan Background graphics"* |

---

## 6. Spesifikasi Desain Dokumen Cetak (Print Layout & CSS Rules)

### 6.1 Ukuran Kertas
| Kertas | Ukuran | Margin Halaman | Area Konten |
|---|---|---|---|
| **A4** | 210 × 297 mm | 10 mm (semua sisi) | 190 × 277 mm |
| **F4 / Folio** | 215 × 330 mm | 10 mm (semua sisi) | 195 × 310 mm |

> Daftar Hadir memakai margin 15 mm kiri, 10 mm atas/bawah/kanan agar aman dijilid (opsi `bindingMargin`).

### 6.2 CSS Dasar (Wajib Diterapkan)
```css
:root {
  --page-w: 210mm; --page-h: 297mm;   /* di-override via data-paper="F4" */
  --margin: 10mm;
}
[data-paper="F4"] { --page-w: 215mm; --page-h: 330mm; }

@page { size: var(--page-w) var(--page-h); margin: 0; }  /* margin diatur oleh .print-page */

@media print {
  html, body { margin: 0; padding: 0; background: #fff; }
  body * { visibility: hidden; }
  .print-root, .print-root * { visibility: visible; }
  .print-root { position: absolute; inset: 0; }
  .no-print { display: none !important; }

  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}

.print-page {
  box-sizing: border-box;
  width: var(--page-w);
  height: var(--page-h);
  padding: var(--margin);
  overflow: hidden;                 /* cegah overflow melahirkan halaman kosong */
  page-break-after: always;
  break-after: page;
}
.print-page:last-child { page-break-after: auto; break-after: auto; }

.card, .attendance-summary, .signature-block { break-inside: avoid; page-break-inside: avoid; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
img { max-width: 100%; }
```
Aturan tambahan:
- **Semua dimensi dokumen cetak memakai `mm`/`pt`**, bukan `px`/`rem`, agar identik antar browser.
- Font dokumen: `"Times New Roman", Times, serif` untuk kop & judul; `Arial, Helvetica, sans-serif` untuk isi tabel (dapat diubah pada pengaturan).
- Ukuran font dasar: kartu **8–9 pt**, daftar hadir **10–11 pt**, kop daftar hadir nama sekolah **14 pt**.
- Warna: hitam/abu-abu (aman cetak hitam-putih); aksen warna hanya opsional pada header tabel (`#E5E7EB`).
- Seluruh gambar harus sudah termuat sebelum `window.print()` (tunggu `img.decode()` untuk semua `<img>`).

### 6.3 Layout Kop 2 Logo
```
┌──────────────────────────────────────────────────────────────┐
│ [LOGO KIRI]      PEMERINTAH KAB./DINAS PENDIDIKAN  [LOGO KANAN]│
│  (Pemda/Dinas)         NAMA SEKOLAH (BOLD, BESAR)   (Sekolah)  │
│                   NPSN · Alamat lengkap                         │
│                   Telp/Website                                  │
├══════════════════════════════════════════════════════════════┤  ← garis tebal 0,8 mm
├──────────────────────────────────────────────────────────────┤  ← garis tipis 0,2 mm (jarak 0,6 mm)
```
| Parameter | Daftar Hadir (kop penuh) | Kartu (kop mini) |
|---|---|---|
| Grid | `grid-template-columns: 22mm 1fr 22mm` | `grid-template-columns: 12mm 1fr 12mm` |
| Ukuran logo | 20 × 20 mm, `object-fit: contain` | 11 × 11 mm, `object-fit: contain` |
| Teks tengah | `text-align: center`, authority 11 pt, nama 14 pt bold, alamat 9 pt | authority 6,5 pt, nama 8,5 pt bold, alamat 6 pt |
| Garis bawah | Ganda: 0,8 mm + 0,2 mm | Tunggal 0,4 mm |
| Logo kosong | Slot tetap dipertahankan (placeholder kosong) agar teks tetap di tengah |

### 6.4 Layout Kartu Peserta

**Grid:** 2 kolom, jarak antar kartu (gap) **4 mm**, garis potong putus-putus mengikuti tepi kartu.

| Kondisi | Kertas | Susunan | Ukuran Kartu (± ) | Kartu/Halaman |
|---|---|---|---|---|
| **Jadwal AKTIF** | A4 | 2 × 3 | **93 mm × 89 mm** | 6 |
| **Jadwal AKTIF** | F4 | 2 × 3 | **95,5 mm × 100 mm** | 6 |
| **Jadwal NONAKTIF** | A4 | 2 × 4 | **93 mm × 66 mm** | 8 |
| **Jadwal NONAKTIF** | F4 | 2 × 4 | **95,5 mm × 74 mm** | 8 |
| *(Opsional)* Jadwal nonaktif, besar | A4 / F4 | 2 × 3 | menyesuaikan | 6 |

Rumus: `lebar = (areaW − gap) / 2`, `tinggi = (areaH − gap × (baris − 1)) / baris`.

**Pembagian vertikal kartu (jadwal AKTIF, A4 ≈ 89 mm):**
| Bagian | Tinggi |
|---|---|
| Kop mini | 13 mm |
| Judul (2 baris) | 8 mm |
| Identitas + foto 3×4 | 30 mm (foto 24 × 30 mm; lihat catatan) |
| Tabel jadwal (header + hingga 5 baris) | 22 mm |
| Pengesahan (titimangsa, TTD, nama, NIP) | 16 mm |
| Padding/gap internal | ≈ 0 (padding kartu 2,5 mm) |

**Pembagian vertikal kartu (jadwal NONAKTIF, A4 ≈ 66 mm):** Kop mini 13 mm · Judul 8 mm · Identitas + foto 28 mm · Pengesahan 14 mm.

> **Catatan foto:** Pada kartu 66 mm, kotak foto diperkecil menjadi **22 × 28 mm** (rasio 3:4 dipertahankan); pada kartu ≥ 89 mm gunakan **24 × 32 mm**. Pas foto "3×4" dipertahankan sebagai **rasio**, bukan ukuran fisik absolut, agar muat pada kartu.

**Penyesuaian dinamis jadwal:**
| Jumlah hari | Perilaku |
|---|---|
| 1–5 hari | Font tabel 7 pt, tinggi baris 4,2 mm |
| 6–8 hari | Font tabel 6 pt, tinggi baris 3,3 mm; tampilkan peringatan "padat" |
| 9–10 hari | Font tabel 5,5 pt; sarankan mengganti ke F4 atau menonaktifkan jadwal |
| > kapasitas | Tampilkan banner peringatan di preview; jangan memotong teks tanpa pemberitahuan |

**Blok pengesahan pada kartu:** rata kiri pada kolom kanan bawah (lebar ± 45 mm). Tinggi area tanda tangan 10 mm (jadwal aktif) / 8 mm (nonaktif). Tanda tangan: lebar dasar 25 mm dikali skala slider, `transform: translate(offsetX, offsetY)`.

**Penomoran urutan:** kartu diisi baris demi baris (kiri → kanan, atas → bawah). Halaman terakhir yang tidak penuh dibiarkan kosong (tanpa kartu dummy), garis potong hanya untuk kartu yang ada.

### 6.5 Layout Daftar Hadir
| Parameter | A4 | F4 |
|---|---|---|
| Area konten | 190 × 277 mm (kiri 15 mm jika jilid) | 195 × 310 mm |
| Tinggi kop + judul + info | ≈ 55 mm | ≈ 55 mm |
| Tinggi baris tabel | **8 mm** | **8 mm** |
| Tinggi header tabel | 9 mm | 9 mm |
| Blok rekap + pengawas (halaman terakhir) | ≈ 45 mm | ≈ 45 mm |
| **Baris peserta/halaman (halaman penuh)** | **±25** | **±31** |
| **Baris peserta/halaman terakhir (dengan rekap)** | **±20** | **±26** |

Lebar kolom tabel (A4, total 100%): No 6% · Nomor Peserta 17% · Nama Siswa 33% · Kelas 9% · Tanda Tangan 35% (dua sub-kolom 17,5% + 17,5%).

Algoritma paginasi (`paginateAttendance`):
1. Kelompokkan peserta → (Ruang, Sesi).
2. Untuk tiap grup, hitung `rowsPerFullPage` dan `rowsOnLastPage` berdasarkan kertas.
3. Potong array peserta menjadi halaman; pastikan halaman terakhir minimal 3 baris (pindahkan baris dari halaman sebelumnya jika perlu).
4. Setiap halaman diberi label "Halaman i dari n" pada footer.
5. Nomor urut (No) berlanjut antar halaman dalam grup yang sama (tidak di-reset).

### 6.6 Aturan Page-Break
| Elemen | Aturan |
|---|---|
| Halaman cetak | `break-after: page` pada setiap `.print-page` |
| Kartu | `break-inside: avoid` |
| Grup Ruang/Sesi baru | Selalu mulai halaman baru |
| Baris tabel | `break-inside: avoid`; header tabel diulang |
| Kotak rekap + TTD pengawas | `break-inside: avoid`, tetap di halaman terakhir grup bersama ≥ 3 baris tabel |
| Halaman kosong akhir | Dicegah dengan `.print-page:last-child { break-after: auto }` dan `overflow: hidden` |

### 6.7 Checklist Akseptansi Cetak
- [ ] Hasil PDF A4 dan F4 tidak memiliki konten terpotong di tepi atau antar halaman.
- [ ] Jumlah halaman PDF sama dengan jumlah halaman pada preview.
- [ ] Tidak ada halaman kosong tambahan.
- [ ] Garis potong putus-putus terlihat dan sejajar.
- [ ] Logo tidak terdistorsi (rasio terjaga).
- [ ] Tanda tangan transparan menyatu di atas nama; JPG berlatar putih tidak menutupi teks.
- [ ] Font sama antara preview dan hasil cetak.
- [ ] Pengujian pada Chrome dan Edge (utama) serta Firefox (sekunder).

---

## 7. Struktur Folder Proyek (Project Directory Structure)

```
examdoc-generator/
├── public/
│   ├── favicon.svg
│   └── templates/
│       └── template-data-peserta.xlsx        # template statis (cadangan)
├── src/
│   ├── main.tsx
│   ├── App.tsx                                # wizard container + routing langkah
│   ├── assets/
│   │   └── avatar-placeholder.svg             # siluet dummy foto peserta
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Stepper.tsx
│   │   │   ├── WizardShell.tsx
│   │   │   └── Toast.tsx
│   │   ├── forms/
│   │   │   ├── SchoolForm.tsx                 # kop sekolah
│   │   │   ├── ExamForm.tsx                   # detail ujian & layout
│   │   │   ├── ScheduleForm.tsx               # jadwal dinamis (toggle)
│   │   │   ├── SignerForm.tsx                 # pengesahan
│   │   │   └── fields/ (TextField, SelectField, DateField)
│   │   ├── upload/
│   │   │   ├── ImageUploader.tsx              # generik + helper text + validasi
│   │   │   ├── SignatureEditor.tsx            # slider skala & posisi
│   │   │   ├── PhotoBatchUploader.tsx
│   │   │   └── SpreadsheetUploader.tsx
│   │   ├── table/
│   │   │   ├── ParticipantTable.tsx           # preview & edit inline
│   │   │   ├── ColumnMappingDialog.tsx
│   │   │   └── ValidationSummary.tsx
│   │   ├── documents/                         # komponen cetak murni (props only)
│   │   │   ├── PrintRoot.tsx
│   │   │   ├── PrintPage.tsx
│   │   │   ├── LetterheadFull.tsx             # kop 2 logo penuh
│   │   │   ├── LetterheadMini.tsx             # kop 2 logo kartu
│   │   │   ├── ParticipantCard.tsx
│   │   │   ├── ScheduleTable.tsx
│   │   │   ├── PhotoBox.tsx
│   │   │   ├── SignatureBlock.tsx
│   │   │   ├── AttendanceSheet.tsx
│   │   │   └── AttendanceSummaryBox.tsx
│   │   └── preview/
│   │       ├── PreviewPanel.tsx
│   │       ├── PaperScaler.tsx
│   │       └── PrintOptionsBar.tsx
│   ├── store/
│   │   ├── examStore.ts                       # Zustand + persist
│   │   ├── storageAdapter.ts                  # localStorage + IndexedDB fallback
│   │   └── migrations.ts
│   ├── domain/
│   │   ├── schemas.ts                         # Zod: school, exam, schedule, signer, participant
│   │   ├── constants.ts                       # batas ukuran, dimensi, ukuran kertas
│   │   ├── participantValidator.ts            # aturan V-01 … V-09
│   │   ├── columnAliases.ts
│   │   ├── groupParticipants.ts               # per ruang/sesi/kelas
│   │   ├── paginateCards.ts
│   │   └── paginateAttendance.ts
│   ├── services/
│   │   ├── parseSpreadsheet.ts                # SheetJS + PapaParse
│   │   ├── generateTemplate.ts                # Download Template Excel
│   │   ├── imageValidation.ts                 # format, MB, piksel
│   │   ├── imageCompress.ts                   # canvas downscale
│   │   ├── photoMatcher.ts                    # cocokkan nama file ↔ NISN/No. Peserta
│   │   ├── exportPdf.ts                       # html2pdf wrapper
│   │   └── printDocument.ts                   # window.print + tunggu gambar
│   ├── hooks/
│   │   ├── useAutosave.ts
│   │   ├── useImageUpload.ts
│   │   └── usePaperSize.ts
│   ├── styles/
│   │   ├── index.css                          # Tailwind directives
│   │   └── print.css                          # @page, @media print, mm-based layout
│   ├── utils/
│   │   ├── formatDate.ts                      # id-ID
│   │   ├── sanitizeFilename.ts
│   │   └── uid.ts
│   └── types/
│       └── index.ts
├── tests/
│   ├── unit/ (validator, matcher, paginator, compress)
│   └── e2e/ (wizard.spec.ts, print-snapshot.spec.ts)
├── .eslintrc.cjs
├── .prettierrc
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
├── PRD.md
└── README.md
```

---

## 8. Roadmap Pengembangan (MVP vs Fase Berikutnya)

### 8.1 MVP (Fase 1) — Target 4–6 Minggu
| Sprint | Cakupan | Output |
|---|---|---|
| **S1** (Minggu 1–2) | Setup proyek (Vite+React+TS+Tailwind), wizard shell, form kop/ujian/pengesahan, upload logo (validasi format/MB/piksel + helper text), store + autosave `localStorage` dengan kompresi | Langkah 1 selesai dengan live preview kop |
| **S2** (Minggu 3) | Jadwal dinamis (toggle), parsing Excel/CSV, template Excel, validasi V-01…V-09, tabel preview + edit inline | Langkah 2 selesai |
| **S3** (Minggu 4) | `ParticipantCard` (2 skenario layout), foto dummy, upload tanda tangan + slider, paginasi kartu, CSS print A4/F4 | Kartu Peserta siap cetak |
| **S4** (Minggu 5) | `AttendanceSheet` (pengelompokan, zig-zag, rekap, pengawas), paginasi, ekspor PDF + print, uji lintas browser | Daftar Hadir + ekspor selesai |
| **Hardening** (Minggu 6) | Uji performa 2.000 peserta, perbaikan layout, E2E, dokumentasi README | Rilis MVP |

**Fitur MVP (Must-have):** Seluruh modul A–E (tanpa batch foto), G, H, I, F; aset logo & tanda tangan; avatar dummy; A4 & F4.

**Kriteria Selesai MVP (Definition of Done):**
1. Alur wizard 3 langkah berjalan end-to-end tanpa error konsol.
2. Seluruh aturan validasi aset (format, MB, piksel) dan Excel (V-01…V-09) berfungsi dan memiliki unit test.
3. PDF A4 dan F4 lolos checklist 6.7 untuk dataset uji 10, 100, dan 500 peserta.
4. Data kop/logo/tanda tangan bertahan setelah refresh.
5. Tidak ada request jaringan berisi data peserta.

### 8.2 Fase 2 — Penguatan (± 3–4 Minggu)
- **Batch upload foto siswa** (pencocokan NISN/Nomor Peserta, laporan, IndexedDB).
- Upload stempel + kontrol tumpang-tindih.
- Ekspor/impor konfigurasi (`.json`) untuk berpindah perangkat.
- Pengaturan font, ukuran font, dan warna aksen header tabel.
- Opsi 2 pengawas dan blok "Mengetahui Kepala Sekolah" pada daftar hadir.
- Crop gambar interaktif (logo/foto) di browser.

### 8.3 Fase 3 — Perluasan (Backlog)
- Dokumen tambahan: Berita Acara Pelaksanaan Ujian, Denah Tempat Duduk, Label Meja Peserta, Rekap Kehadiran per hari.
- QR/Barcode pada kartu (verifikasi cepat di pintu ruang).
- Jadwal ujian lengkap (dengan jam) sebagai opsi, dan pengacakan penempatan ruang otomatis.
- Mode PWA/offline penuh.
- Multi-profil sekolah (beberapa konfigurasi tersimpan).
- Tema dokumen (beberapa gaya kop/kartu).
- Internasionalisasi (Inggris) dan impor langsung dari format ekspor Dapodik/e-Rapor.

### 8.4 Risiko & Mitigasi
| Risiko | Dampak | Mitigasi |
|---|---|---|
| Perbedaan rendering cetak antar browser/printer | Layout bergeser | Satuan `mm`, `@page`, uji Chrome/Edge/Firefox, panduan pengaturan cetak di UI |
| Kuota `localStorage` (±5 MB) terlampaui | Autosave gagal | Kompresi gambar, fallback IndexedDB, penanganan `QuotaExceededError` |
| html2pdf lambat/buram pada dokumen besar | Pengalaman buruk | Jadikan print-to-PDF sebagai jalur utama; chunking & progress bar |
| File Excel dengan format tidak standar | Gagal impor | Alias header, dialog pemetaan kolom, template + sheet petunjuk |
| Nol di depan hilang (NISN/No. Peserta) | Data salah | Baca sel sebagai teks (`raw: false`, `cellText`), peringatan jika panjang tidak sesuai |
| Operator mengunggah gambar terlalu besar/kecil | Hasil buram/gagal | Validasi ketat + helper text + saran crop/kompres |

---

*Akhir dokumen PRD.*
