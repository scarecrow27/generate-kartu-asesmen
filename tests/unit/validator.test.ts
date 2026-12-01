import { describe, expect, it } from 'vitest';
import { autoMapColumns, getMissingRequiredColumns } from '../../src/domain/columnAliases';
import {
  isRowCompletelyEmpty,
  normalizeParticipantInput,
  validateParticipants,
} from '../../src/domain/participantValidator';
import { examSchema, schoolSchema, signerSchema } from '../../src/domain/schemas';
import { buildParticipantsFromMapping } from '../../src/services/parseSpreadsheet';

describe('Domain Schemas & Column Aliases', () => {
  it('validates school NPSN as 8 digits or empty', () => {
    const validEmpty = schoolSchema.safeParse({
      authority: 'DINAS PENDIDIKAN',
      name: 'SMP NEGERI 1',
      npsn: '',
      address: 'Jl. Merdeka No. 1',
      contact: '',
      leftLogo: null,
      rightLogo: null,
    });
    expect(validEmpty.success).toBe(true);

    const invalidNpsn = schoolSchema.safeParse({
      authority: 'DINAS PENDIDIKAN',
      name: 'SMP NEGERI 1',
      npsn: '1234',
      address: 'Jl. Merdeka No. 1',
      contact: '',
      leftLogo: null,
      rightLogo: null,
    });
    expect(invalidNpsn.success).toBe(false);
  });

  it('validates academic year YYYY/YYYY where second = first + 1', () => {
    expect(
      examSchema.safeParse({
        name: 'Sumatif Tengah Semester',
        academicYear: '2026/2027',
        semester: 'Ganjil',
      }).success
    ).toBe(true);

    expect(
      examSchema.safeParse({
        name: 'Sumatif Tengah Semester',
        academicYear: '2026/2028',
        semester: 'Ganjil',
      }).success
    ).toBe(false);
  });

  it('validates signer NIP characters', () => {
    expect(
      signerSchema.safeParse({
        title: 'Kepala Sekolah',
        name: 'Budi Santoso, M.Pd.',
        nip: '19750101 200003 1 001',
        city: 'Tenggarong',
        date: '2026-12-01',
        signature: {
          dataUrl: null,
          scale: 100,
          offsetY: 0,
          offsetX: 0,
          stampDataUrl: null,
          stampScale: 100,
        },
      }).success
    ).toBe(true);
  });

  it('maps header aliases case-insensitively (V-01)', () => {
    const mapping = autoMapColumns(['No Peserta', 'Nama Siswa', 'NISN', 'Rombel', 'Ruangan', 'Shift']);
    expect(mapping).toEqual({
      examNumber: 'No Peserta',
      fullName: 'Nama Siswa',
      studentId: 'NISN',
      className: 'Rombel',
      room: 'Ruangan',
      session: 'Shift',
    });
    expect(getMissingRequiredColumns(mapping)).toHaveLength(0);
  });

  it('detects missing required columns (V-01)', () => {
    const mapping = autoMapColumns(['Nama Siswa', 'Kelas']);
    const missing = getMissingRequiredColumns(mapping);
    expect(missing.map((m) => m.key)).toEqual(['examNumber', 'studentId', 'room']);
  });
});

describe('Participant Validation (V-02 .. V-09)', () => {
  it('ignores completely empty rows (V-08) and sets default session 1 with warning (V-06)', () => {
    const { participants, summary } = buildParticipantsFromMapping(
      [
        {
          nomor_peserta: '26-0001-001',
          nama_lengkap: '  Ahmad   Fauzi  ',
          nis_nisn: '0081234567',
          kelas: 'IX A',
          ruang_ujian: 'Ruang 01',
          sesi: '',
        },
        {
          nomor_peserta: '',
          nama_lengkap: '',
          nis_nisn: '',
          kelas: '',
          ruang_ujian: '',
          sesi: '',
        },
      ],
      {
        examNumber: 'nomor_peserta',
        fullName: 'nama_lengkap',
        studentId: 'nis_nisn',
        className: 'kelas',
        room: 'ruang_ujian',
        session: 'sesi',
      }
    );

    expect(summary.total).toBe(1);
    expect(participants[0].fullName).toBe('Ahmad Fauzi');
    expect(participants[0].session).toBe('1');
    expect(participants[0].studentId).toBe('0081234567');
  });

  it('flags blocking error on empty required cell (V-02) and duplicate examNumber (V-03)', () => {
    const rows = [
      normalizeParticipantInput({
        id: '1',
        examNumber: '001',
        fullName: 'Budi',
        studentId: '0012345678',
        className: '9A',
        room: 'Ruang 1',
        session: '1',
      }),
      normalizeParticipantInput({
        id: '2',
        examNumber: '001',
        fullName: '',
        studentId: '12345',
        className: '9A',
        room: 'Ruang 1',
        session: '1',
      }),
    ];

    const { participants, summary } = validateParticipants(rows);
    expect(summary.errors).toBe(2);
    expect(participants[0]._errors?.examNumber).toMatch(/duplikat/i);
    expect(participants[1]._errors?.examNumber).toMatch(/duplikat/i);
    expect(participants[1]._errors?.fullName).toBeTruthy();
    expect(participants[1]._warnings?.studentId).toMatch(/10 digit/i);
  });

  it('flags non-blocking warning on duplicate studentId (V-05)', () => {
    const rows = [
      normalizeParticipantInput({
        id: '1',
        examNumber: '001',
        fullName: 'Siswa Satu',
        studentId: '0012345678',
        className: '9A',
        room: 'R1',
        session: '1',
      }),
      normalizeParticipantInput({
        id: '2',
        examNumber: '002',
        fullName: 'Siswa Dua',
        studentId: '0012345678',
        className: '9A',
        room: 'R1',
        session: '1',
      }),
    ];

    const { summary } = validateParticipants(rows);
    expect(summary.errors).toBe(0);
    expect(summary.warnings).toBe(2);
  });

  it('detects empty row helper', () => {
    expect(isRowCompletelyEmpty({ examNumber: '  ', fullName: '' })).toBe(true);
    expect(isRowCompletelyEmpty({ examNumber: '01' })).toBe(false);
  });
});
