import React from 'react';
import { findDistinctProctorsForRoom } from '../../domain/proctorStats';
import type { ExamConfig, Proctor, SeatingPageData } from '../../types';
import { LetterheadFull } from './LetterheadFull';
import { SignatureBlock } from './SignatureBlock';

interface SeatingPlanSheetProps {
  page: SeatingPageData;
  config: ExamConfig;
}

export const SeatingPlanSheet: React.FC<SeatingPlanSheetProps> = ({ page, config }) => {
  const accentColor = config.layout.headerAccentColor || '#E5E7EB';
  const classesText = page.classes.length > 0 ? page.classes.join(', ') : '—';
  const matchedProctors: Proctor[] = findDistinctProctorsForRoom(config.proctors, page.room);

  const isLandscape = config.layout.orientation === 'landscape';
  const seatMinHeightMm = isLandscape ? 23 : 27;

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

      <div className="doc-heading" style={{ textAlign: 'center', marginBottom: '2.5mm' }}>
        <div style={{ fontSize: '11.5pt', fontWeight: 700, textTransform: 'uppercase' }}>
          DENAH TEMPAT DUDUK PESERTA {(config.exam.name || 'UJIAN').toUpperCase()}
        </div>
        <div style={{ fontSize: '9.5pt', fontWeight: 600 }}>
          TAHUN PELAJARAN {config.exam.academicYear} · SEMESTER{' '}
          {config.exam.semester.toUpperCase()}
        </div>
      </div>

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '9pt',
          marginBottom: '2.5mm',
        }}
      >
        <tbody>
          <tr>
            <td style={{ width: '24mm', padding: '0.4mm 0' }}>Ruang Ujian</td>
            <td style={{ width: '3mm', padding: '0.4mm 0' }}>:</td>
            <td style={{ width: '58mm', fontWeight: 700, padding: '0.4mm 0' }}>{page.room}</td>
            <td style={{ width: '26mm', padding: '0.4mm 0' }}>Kelas / Rombel</td>
            <td style={{ width: '3mm', padding: '0.4mm 0' }}>:</td>
            <td style={{ fontWeight: 600, padding: '0.4mm 0' }}>{classesText}</td>
          </tr>
          <tr>
            <td style={{ padding: '0.4mm 0' }}>Sesi</td>
            <td style={{ padding: '0.4mm 0' }}>:</td>
            <td style={{ fontWeight: 700, padding: '0.4mm 0' }}>{page.session}</td>
            <td style={{ padding: '0.4mm 0' }}>Jumlah Peserta</td>
            <td style={{ padding: '0.4mm 0' }}>:</td>
            <td style={{ fontWeight: 600, padding: '0.4mm 0' }}>{page.totalParticipants} siswa</td>
          </tr>
        </tbody>
      </table>

      {/* Front of classroom */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 44mm',
          gap: '3mm',
          marginBottom: '3mm',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            border: '0.35mm solid #000',
            backgroundColor: accentColor,
            textAlign: 'center',
            padding: '1.5mm 2mm',
            fontSize: '8.5pt',
            fontWeight: 700,
            letterSpacing: '0.8pt',
          }}
        >
          PAPAN TULIS / DEPAN RUANGAN
        </div>
        <div
          style={{
            border: '0.35mm dashed #333',
            textAlign: 'center',
            padding: '1.5mm 2mm',
            fontSize: '8pt',
            fontWeight: 600,
          }}
        >
          MEJA PENGAWAS
        </div>
      </div>

      {/* Seats grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${page.columns}, 1fr)`,
          gap: '2.5mm',
          alignContent: 'start',
          flex: 1,
        }}
      >
        {page.seats.map(({ seatNumber, participant }) => (
          <div
            key={participant.id}
            style={{
              border: '0.3mm solid #333333',
              borderRadius: '1mm',
              padding: '1.2mm 1.5mm',
              minHeight: `${seatMinHeightMm}mm`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              backgroundColor: '#FFFFFF',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '0.2mm solid #999',
                paddingBottom: '0.6mm',
                marginBottom: '0.6mm',
              }}
            >
              <span
                style={{
                  fontSize: '7.5pt',
                  fontWeight: 700,
                  backgroundColor: accentColor,
                  padding: '0.2mm 1.2mm',
                  borderRadius: '0.5mm',
                }}
              >
                Meja {String(seatNumber).padStart(2, '0')}
              </span>
              <span style={{ fontSize: '6.5pt', fontWeight: 600 }}>{participant.className}</span>
            </div>

            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: '7pt',
                  fontWeight: 700,
                  color: '#111',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {participant.examNumber}
              </div>
              <div
                style={{
                  fontSize: '7.2pt',
                  fontWeight: 600,
                  lineHeight: 1.15,
                  marginTop: '0.4mm',
                  maxHeight: '5.5mm',
                  overflow: 'hidden',
                }}
              >
                {participant.fullName}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer signature */}
      <div
        className="attendance-summary"
        style={{
          marginTop: '3mm',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          fontSize: '8.5pt',
        }}
      >
        <div>
          {matchedProctors.length > 0 ? (
            <div>
              <div style={{ fontWeight: 700, marginBottom: '0.5mm' }}>Pengawas Ruang:</div>
              {matchedProctors.map((pr, idx) => (
                <div key={pr.id}>
                  {idx + 1}. {pr.name || '........................'}
                  {pr.nip.trim() ? ` (NIP/NIY ${pr.nip.trim()})` : ''}
                </div>
              ))}
            </div>
          ) : (
            <div>
              <div>Pengawas Ruang: ........................................</div>
            </div>
          )}
        </div>

        {config.layout.showPrincipalOnAttendance ? (
          <SignatureBlock
            signer={config.signer}
            showStamp={config.layout.showStamp}
            variant="full"
            prefixLabel="Mengetahui,"
          />
        ) : null}
      </div>

      <div
        style={{
          marginTop: '2mm',
          paddingTop: '1.5mm',
          borderTop: '0.2mm solid #CBD5E1',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '7.5pt',
          color: '#444444',
        }}
      >
        <span>
          Denah {page.room} · Sesi {page.session}
        </span>
        <span>
          Halaman {page.pageIndex} dari {page.totalPages}
        </span>
      </div>
    </div>
  );
};
