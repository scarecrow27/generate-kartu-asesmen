import React from 'react';
import { findDistinctProctorsForRoom } from '../../domain/proctorStats';
import type { AttendancePageData, ExamConfig, Participant } from '../../types';
import { AttendanceSummaryBox } from './AttendanceSummaryBox';
import { LetterheadFull } from './LetterheadFull';

interface AttendanceSheetProps {
  page: AttendancePageData;
  config: ExamConfig;
}

interface AttendanceTableBlockProps {
  rows: Array<{ number: number; participant: Participant }>;
  compact: boolean;
  rowHeightMm: number;
  accentColor: string;
}

const AttendanceTableBlock: React.FC<AttendanceTableBlockProps> = ({
  rows,
  compact,
  rowHeightMm,
  accentColor,
}) => {
  const fontSizePt = compact ? 7.2 : 9.5;
  const headerHeightMm = compact ? 7 : 9;
  const sigFontPt = compact ? 6.8 : 8.5;

  return (
    <table className="attendance-table" style={{ fontSize: `${fontSizePt}pt` }}>
      <thead>
        <tr style={{ height: `${headerHeightMm}mm`, backgroundColor: accentColor }}>
          <th
            style={{
              width: compact ? '7%' : '6%',
              border: '0.25mm solid #000',
              textAlign: 'center',
              fontWeight: 700,
            }}
          >
            No
          </th>
          <th
            style={{
              width: compact ? '23%' : '17%',
              border: '0.25mm solid #000',
              textAlign: 'center',
              fontWeight: 700,
            }}
          >
            {compact ? 'No. Peserta' : 'Nomor Peserta'}
          </th>
          <th
            style={{
              width: compact ? '38%' : '33%',
              border: '0.25mm solid #000',
              textAlign: 'left',
              paddingLeft: compact ? '1.2mm' : '2mm',
              fontWeight: 700,
            }}
          >
            Nama Siswa
          </th>
          <th
            style={{
              width: compact ? '10%' : '9%',
              border: '0.25mm solid #000',
              textAlign: 'center',
              fontWeight: 700,
            }}
          >
            {compact ? 'Kls' : 'Kelas'}
          </th>
          <th
            colSpan={2}
            style={{
              width: compact ? '22%' : '35%',
              border: '0.25mm solid #000',
              textAlign: 'center',
              fontWeight: 700,
            }}
          >
            {compact ? 'TTD' : 'Tanda Tangan'}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ number, participant }) => {
          const isOdd = number % 2 === 1;
          const halfSigWidth = compact ? '11%' : '17.5%';
          return (
            <tr key={participant.id} style={{ height: `${rowHeightMm}mm` }}>
              <td
                style={{
                  border: '0.25mm solid #000',
                  textAlign: 'center',
                  padding: '0 0.6mm',
                }}
              >
                {number}
              </td>
              <td
                style={{
                  border: '0.25mm solid #000',
                  textAlign: 'center',
                  padding: compact ? '0 0.8mm' : '0 1.5mm',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {participant.examNumber}
              </td>
              <td
                style={{
                  border: '0.25mm solid #000',
                  padding: compact ? '0 1mm' : '0 2mm',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {participant.fullName}
              </td>
              <td
                style={{
                  border: '0.25mm solid #000',
                  textAlign: 'center',
                  padding: '0 0.6mm',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {participant.className}
              </td>
              <td
                style={{
                  width: halfSigWidth,
                  borderTop: '0.25mm solid #000',
                  borderBottom: '0.25mm solid #000',
                  borderLeft: '0.25mm solid #000',
                  borderRight: 'none',
                  paddingLeft: compact ? '0.8mm' : '1.5mm',
                  fontSize: `${sigFontPt}pt`,
                  verticalAlign: 'middle',
                }}
              >
                {isOdd ? `${number}.` : '\u00A0'}
              </td>
              <td
                style={{
                  width: halfSigWidth,
                  borderTop: '0.25mm solid #000',
                  borderBottom: '0.25mm solid #000',
                  borderLeft: 'none',
                  borderRight: '0.25mm solid #000',
                  paddingLeft: compact ? '0.8mm' : '1.5mm',
                  fontSize: `${sigFontPt}pt`,
                  verticalAlign: 'middle',
                }}
              >
                {!isOdd ? `${number}.` : '\u00A0'}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export const AttendanceSheet: React.FC<AttendanceSheetProps> = ({ page, config }) => {
  const classesText = page.classes.length > 0 ? page.classes.join(', ') : '—';
  const accentColor = config.layout.headerAccentColor || '#E5E7EB';
  const compactRowHeightMm = page.rows.length > 26 ? 5.6 : 6.1;

  return (
    <div
      className="doc-body"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative',
      }}
    >
      <LetterheadFull school={config.school} />

      <div
        className="doc-heading"
        style={{ textAlign: 'center', marginBottom: page.isTwoColumn ? '2mm' : '3mm' }}
      >
        <div style={{ fontSize: '11.5pt', fontWeight: 700, textTransform: 'uppercase' }}>
          DAFTAR HADIR PESERTA {(config.exam.name || 'UJIAN').toUpperCase()}
        </div>
        <div style={{ fontSize: '10pt', fontWeight: 600 }}>
          TAHUN PELAJARAN {config.exam.academicYear} · SEMESTER{' '}
          {config.exam.semester.toUpperCase()}
        </div>
      </div>

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: page.isTwoColumn ? '9pt' : '9.5pt',
          marginBottom: page.isTwoColumn ? '2mm' : '2.5mm',
        }}
      >
        <tbody>
          <tr>
            <td style={{ width: '24mm', padding: '0.4mm 0' }}>Ruang Ujian</td>
            <td style={{ width: '3mm', padding: '0.4mm 0' }}>:</td>
            <td style={{ width: '58mm', fontWeight: 700, padding: '0.4mm 0' }}>{page.room}</td>
            <td style={{ width: '28mm', padding: '0.4mm 0' }}>Hari / Tanggal</td>
            <td style={{ width: '3mm', padding: '0.4mm 0' }}>:</td>
            <td style={{ padding: '0.4mm 0' }}>..............................................</td>
          </tr>
          <tr>
            <td style={{ padding: '0.4mm 0' }}>Sesi</td>
            <td style={{ padding: '0.4mm 0' }}>:</td>
            <td style={{ fontWeight: 700, padding: '0.4mm 0' }}>{page.session}</td>
            <td style={{ padding: '0.4mm 0' }}>Mata Pelajaran</td>
            <td style={{ padding: '0.4mm 0' }}>:</td>
            <td style={{ padding: '0.4mm 0' }}>..............................................</td>
          </tr>
          <tr>
            <td style={{ padding: '0.4mm 0' }}>Kelas / Rombel</td>
            <td style={{ padding: '0.4mm 0' }}>:</td>
            <td colSpan={4} style={{ fontWeight: 600, padding: '0.4mm 0' }}>
              {classesText}
            </td>
          </tr>
        </tbody>
      </table>

      {page.isTwoColumn ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '3.5mm',
            alignItems: 'start',
          }}
        >
          <AttendanceTableBlock
            rows={page.rows}
            compact
            rowHeightMm={compactRowHeightMm}
            accentColor={accentColor}
          />
          {page.rightRows && page.rightRows.length > 0 ? (
            <AttendanceTableBlock
              rows={page.rightRows}
              compact
              rowHeightMm={compactRowHeightMm}
              accentColor={accentColor}
            />
          ) : null}
        </div>
      ) : (
        <AttendanceTableBlock
          rows={page.rows}
          compact={false}
          rowHeightMm={8}
          accentColor={accentColor}
        />
      )}

      {page.isLastPageOfGroup ? (
        <AttendanceSummaryBox
          totalParticipants={page.totalParticipants}
          twoSupervisors={config.layout.twoSupervisors}
          showPrincipal={config.layout.showPrincipalOnAttendance}
          showStamp={config.layout.showStamp}
          signer={config.signer}
          matchedProctors={(() => {
            const roomProctors = findDistinctProctorsForRoom(config.proctors, page.room);
            // If multiple rotating proctors cover the room across days, leave blank line for the day's proctor to sign
            return roomProctors.length <= 2 ? roomProctors : [];
          })()}
        />
      ) : null}

      <div
        style={{
          marginTop: 'auto',
          paddingTop: '1.5mm',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '8pt',
          color: '#444444',
        }}
      >
        <span>
          {page.room} · Sesi {page.session}
        </span>
        <span>
          Halaman {page.pageIndex} dari {page.totalPages}
        </span>
      </div>
    </div>
  );
};
