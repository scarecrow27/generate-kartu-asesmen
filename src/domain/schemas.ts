import { z } from 'zod';

export const schoolSchema = z.object({
  authority: z
    .string()
    .trim()
    .min(3, 'Nama Pemda/Dinas/Yayasan minimal 3 karakter')
    .max(100, 'Nama Pemda/Dinas/Yayasan maksimal 100 karakter'),
  name: z
    .string()
    .trim()
    .min(3, 'Nama sekolah minimal 3 karakter')
    .max(100, 'Nama sekolah maksimal 100 karakter'),
  npsn: z
    .string()
    .trim()
    .refine((val) => val === '' || /^\d{8}$/.test(val), {
      message: 'NPSN harus tepat 8 digit angka jika diisi',
    }),
  address: z
    .string()
    .trim()
    .min(5, 'Alamat lengkap minimal 5 karakter')
    .max(200, 'Alamat lengkap maksimal 200 karakter'),
  contact: z.string().trim().max(120, 'Kontak/Website maksimal 120 karakter'),
  leftLogo: z.string().nullable(),
  rightLogo: z.string().nullable(),
});

export const examSchema = z.object({
  name: z.string().trim().min(3, 'Nama ujian minimal 3 karakter').max(100, 'Nama ujian maksimal 100 karakter'),
  academicYear: z
    .string()
    .trim()
    .refine(
      (val) => {
        const match = /^(\d{4})\/(\d{4})$/.exec(val);
        if (!match) return false;
        return Number(match[2]) === Number(match[1]) + 1;
      },
      { message: 'Format Tahun Pelajaran harus YYYY/YYYY dengan tahun kedua = tahun pertama + 1' }
    ),
  semester: z.enum(['Ganjil', 'Genap']),
});

export const scheduleDaySchema = z.object({
  id: z.string(),
  dateLabel: z
    .string()
    .trim()
    .min(3, 'Hari/Tanggal minimal 3 karakter')
    .max(40, 'Hari/Tanggal maksimal 40 karakter'),
  subject1: z
    .string()
    .trim()
    .min(2, 'Mata pelajaran 1 minimal 2 karakter')
    .max(40, 'Mata pelajaran 1 maksimal 40 karakter'),
  subject2: z.string().trim().max(40, 'Mata pelajaran 2 maksimal 40 karakter'),
});

export const scheduleSchema = z
  .object({
    enabled: z.boolean(),
    days: z.array(scheduleDaySchema).max(10, 'Maksimal 10 hari jadwal'),
  })
  .refine((data) => !data.enabled || data.days.length >= 1, {
    message: 'Tambahkan minimal 1 hari jadwal atau nonaktifkan jadwal',
    path: ['days'],
  });

export const signatureAssetSchema = z.object({
  dataUrl: z.string().nullable(),
  scale: z.number().min(50).max(200),
  offsetY: z.number().min(-15).max(15),
  offsetX: z.number().min(-10).max(10),
  stampDataUrl: z.string().nullable(),
  stampScale: z.number().min(50).max(200),
});

export const signerSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Jabatan penandatangan minimal 2 karakter')
    .max(50, 'Jabatan penandatangan maksimal 50 karakter'),
  name: z
    .string()
    .trim()
    .min(3, 'Nama lengkap & gelar minimal 3 karakter')
    .max(80, 'Nama lengkap & gelar maksimal 80 karakter'),
  nip: z
    .string()
    .trim()
    .max(25, 'NIP/NIY maksimal 25 karakter')
    .refine((val) => val === '' || /^[0-9 .-]+$/.test(val), {
      message: 'NIP/NIY hanya boleh berisi angka, spasi, titik, atau strip',
    }),
  city: z
    .string()
    .trim()
    .min(2, 'Kota/Kabupaten minimal 2 karakter')
    .max(60, 'Kota/Kabupaten maksimal 60 karakter'),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal penetapan wajib diisi (YYYY-MM-DD)'),
  signature: signatureAssetSchema,
});

export const step1Schema = z.object({
  school: schoolSchema,
  exam: examSchema,
  signer: signerSchema,
});

export const participantRowSchema = z.object({
  examNumber: z
    .string()
    .trim()
    .min(1, 'Nomor peserta wajib diisi')
    .max(25, 'Nomor peserta maksimal 25 karakter'),
  fullName: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter')
    .max(80, 'Nama lengkap maksimal 80 karakter'),
  studentId: z
    .string()
    .trim()
    .min(4, 'NIS/NISN minimal 4 karakter')
    .max(20, 'NIS/NISN maksimal 20 karakter')
    .regex(/^\d+$/, 'NIS/NISN hanya boleh berisi angka'),
  className: z
    .string()
    .trim()
    .min(1, 'Kelas wajib diisi')
    .max(20, 'Kelas maksimal 20 karakter'),
  room: z
    .string()
    .trim()
    .min(1, 'Ruang ujian wajib diisi')
    .max(30, 'Ruang ujian maksimal 30 karakter'),
  session: z
    .string()
    .trim()
    .max(10, 'Sesi maksimal 10 karakter'),
});
