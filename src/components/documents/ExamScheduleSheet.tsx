import React from 'react';
import type { ExamConfig } from '../../types';
import { LetterheadFull } from './LetterheadFull';
import { SignatureBlock } from './SignatureBlock';

interface ExamScheduleSheetProps {
  config: ExamConfig;
  totalParticipants: number;
  totalRooms: number;
}

export const ExamScheduleSheet: React.FC<ExamScheduleSheetProps> = ({
  config,
  totalParticipants,
  totalRooms,
}) => {
  const accentColor = config.layout.headerAccentColor || '#E5E7EB';
  const days = config.schedule.days;

  return (
    <div
      className="doc-body"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <LetterheadFull school={config.school} />

      <div className="doc-heading" style={{ textAlign: 'center', marginBottom: '4mm' }}>
        <div style={{ fontSize: '12pt', fontWeight: 700, textTransform: 'uppercase' }}>
          JADWAL PELAKSANAAN {(config.exam.name || 'ASESMEN').toUpperCase()}
        </div>
        <div style={{ fontSize: '10pt', fontWeight: 600, marginTop: '0.5mm' }}>
          TAHUN PELAJARAN {config.exam.academicYear} · SEMESTER{' '}
          {config.exam.semester.toUpperCase()}
        </div>
      </div>

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '9.5pt',
          marginBottom: '3.5mm',
        }}
      >
        <tbody>
          <tr>
            <td style={{ width: '32mm', padding: '0.5mm 0' }}>Satuan Pendidikan</td>
            <td style={{ width: '3mm', padding: '0.5mm 0' }}>:</td>
            <td style={{ fontWeight: 700, padding: '0.5mm 0' }}>{config.school.name || '—'}</td>
            <td style={{ width: '30mm', padding: '0.5mm 0' }}>Jumlah Ruang</td>
            <td style={{ width: '3mm', padding: '0.5mm 0' }}>:</td>
            <td style={{ fontWeight: 600, padding: '0.5mm 0' }}>{totalRooms} ruang</td>
          </tr>
          <tr>
            <td style={{ padding: '0.5mm 0' }}>Jumlah Peserta</td>
            <td style={{ padding: '0.5mm 0' }}>:</td>
            <td style={{ fontWeight: 600, padding: '0.5mm 0' }}>{totalParticipants} siswa</td>
            <td style={{ padding: '0.5mm 0' }}>Jumlah Hari</td>
            <td style={{ padding: '0.5mm 0' }}>:</td>
            <td style={{ fontWeight: 600, padding: '0.5mm 0' }}>{days.length} hari</td>
          </tr>
        </tbody>
      </table>

      <table className="attendance-table" style={{ fontSize: '10pt' }}>
        <thead>
          <tr style={{ height: '10mm', backgroundColor: accentColor }}>
            <th style={{ width: '7%', border: '0.25mm solid #000', textAlign: 'center' }}>No</th>
            <th
              style={{
                width: '31%',
                border: '0.25mm solid #000',
                textAlign: 'left',
                paddingLeft: '2.5mm',
              }}
            >
              Hari / Tanggal
            </th>
            <th
              style={{
                width: '31%',
                border: '0.25mm solid #000',
                textAlign: 'left',
                paddingLeft: '2.5mm',
              }}
            >
              Jam Ke-1 (Mata Pelajaran 1)
            </th>
            <th
              style={{
                width: '31%',
                border: '0.25mm solid #000',
                textAlign: 'left',
                paddingLeft: '2.5mm',
              }}
            >
              Jam Ke-2 (Mata Pelajaran 2)
            </th>
          </tr>
        </thead>
        <tbody>
          {days.map((day, idx) => (
            <tr key={day.id} style={{ height: '10mm' }}>
              <td style={{ border: '0.25mm solid #000', textAlign: 'center' }}>{idx + 1}</td>
              <td style={{ border: '0.25mm solid #000', padding: '0 2.5mm', fontWeight: 600 }}>
                {day.dateLabel || '—'}
              </td>
              <td style={{ border: '0.25mm solid #000', padding: '0 2.5mm' }}>
                {day.subject1 || '—'}
              </td>
              <td style={{ border: '0.25mm solid #000', padding: '0 2.5mm' }}>
                {day.subject2.trim() || '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div
        style={{
          marginTop: '5mm',
          padding: '2.5mm 3mm',
          border: '0.25mm solid #666666',
          borderRadius: '1mm',
          fontSize: '8.8pt',
          lineHeight: 1.4,
        }}
      >
        <div style={{ fontWeight: 700, marginBottom: '1mm' }}>Catatan Pelaksanaan:</div>
        <ol style={{ margin: 0, paddingLeft: '4.5mm' }}>
          <li>Peserta wajib hadir di ruang ujian minimal 15 menit sebelum ujian dimulai.</li>
          <li>Peserta wajib membawa Kartu Peserta Ujian dan alat tulis masing-masing.</li>
          <li>Pengawas ruang memastikan daftar hadir dan berita acara terisi dengan benar.</li>
        </ol>
      </div>

      <div
        className="attendance-summary"
        style={{
          marginTop: '7mm',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <SignatureBlock
          signer={config.signer}
          showStamp={config.layout.showStamp}
          variant="full"
          prefixLabel="Mengetahui,"
        />
      </div>

      <div
        style={{
          marginTop: 'auto',
          paddingTop: '2mm',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '8pt',
          color: '#444444',
        }}
      >
        <span>Jadwal Pelaksanaan {config.exam.name}</span>
        <span>Halaman 1 dari 1</span>
      </div>
    </div>
  );
};
