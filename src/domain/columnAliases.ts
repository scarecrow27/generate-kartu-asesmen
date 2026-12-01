import type { ParticipantFieldKey } from '../types';

export interface ColumnDefinition {
  key: ParticipantFieldKey;
  templateHeader: string;
  label: string;
  required: boolean;
  aliases: string[];
}

export const PARTICIPANT_COLUMNS: ColumnDefinition[] = [
  {
    key: 'examNumber',
    templateHeader: 'nomor_peserta',
    label: 'Nomor Peserta',
    required: true,
    aliases: ['nomor_peserta', 'no peserta', 'nomor ujian', 'no ujian', 'nopes', 'no_peserta'],
  },
  {
    key: 'fullName',
    templateHeader: 'nama_lengkap',
    label: 'Nama Lengkap',
    required: true,
    aliases: ['nama_lengkap', 'nama', 'nama siswa', 'nama peserta', 'nama_siswa', 'nama_peserta'],
  },
  {
    key: 'studentId',
    templateHeader: 'nis_nisn',
    label: 'NIS / NISN',
    required: true,
    aliases: ['nis_nisn', 'nis', 'nisn', 'nis/nisn'],
  },
  {
    key: 'className',
    templateHeader: 'kelas',
    label: 'Kelas',
    required: true,
    aliases: ['kelas', 'rombel', 'kelas/rombel'],
  },
  {
    key: 'room',
    templateHeader: 'ruang_ujian',
    label: 'Ruang Ujian',
    required: true,
    aliases: ['ruang_ujian', 'ruang', 'ruangan', 'ruang ujian'],
  },
  {
    key: 'session',
    templateHeader: 'sesi',
    label: 'Sesi',
    required: false,
    aliases: ['sesi', 'session', 'shift'],
  },
];

export function normalizeHeaderName(raw: string): string {
  return raw.toLowerCase().replace(/[\s_/-]+/g, '').trim();
}

export function autoMapColumns(headers: string[]): Record<ParticipantFieldKey, string | null> {
  const normalizedHeaders = headers.map((h) => ({
    raw: h,
    norm: normalizeHeaderName(h),
  }));

  const mapping: Record<ParticipantFieldKey, string | null> = {
    examNumber: null,
    fullName: null,
    studentId: null,
    className: null,
    room: null,
    session: null,
  };

  const usedHeaders = new Set<string>();

  for (const col of PARTICIPANT_COLUMNS) {
    const normalizedAliases = col.aliases.map(normalizeHeaderName);
    const match = normalizedHeaders.find(
      (h) => !usedHeaders.has(h.raw) && normalizedAliases.includes(h.norm)
    );
    if (match) {
      mapping[col.key] = match.raw;
      usedHeaders.add(match.raw);
    }
  }

  return mapping;
}

export function getMissingRequiredColumns(
  mapping: Record<ParticipantFieldKey, string | null>
): ColumnDefinition[] {
  return PARTICIPANT_COLUMNS.filter((col) => col.required && !mapping[col.key]);
}
