import React from 'react';
import { getCardDimensionsMm } from '../../domain/paginateCards';
import type { ExamConfig, PaperOrientation, PaperSize, Participant } from '../../types';
import { LetterheadMini } from './LetterheadMini';
import { PhotoBox } from './PhotoBox';
import { ScheduleTable } from './ScheduleTable';
import { SignatureBlock } from './SignatureBlock';

interface ParticipantCardProps {
  participant: Participant;
  config: ExamConfig;
  paper: PaperSize;
  orientation?: PaperOrientation;
  cardsPerPage: 6 | 8 | 9 | 10;
}

export const ParticipantCard: React.FC<ParticipantCardProps> = ({
  participant,
  config,
  paper,
  orientation = 'portrait',
  cardsPerPage,
}) => {
  const { widthMm, heightMm } = getCardDimensionsMm(paper, cardsPerPage, orientation);
  const showSchedule = config.schedule.enabled && config.schedule.days.length > 0;
  const isCompactCard = heightMm < 75;
  const isNarrowCard = widthMm < 78;

  // Scale photo and typography proportionally so cards without schedule never leave awkward blank space
  const photoW = !showSchedule && heightMm >= 80 ? 24 : isNarrowCard ? 17 : isCompactCard ? 19.5 : 22;
  const photoH = Number(((photoW * 4) / 3).toFixed(1));

  const nameLen = participant.fullName.trim().length;
  const baseNamePt = !showSchedule && heightMm >= 80 ? 10 : isCompactCard ? 8.8 : 9.2;
  const nameFontPt = nameLen > 34 ? Math.max(7.8, baseNamePt - 1.2) : nameLen > 22 ? baseNamePt - 0.5 : baseNamePt;

  const infoFontPt = !showSchedule && heightMm >= 80 ? 8.5 : isNarrowCard ? 7 : isCompactCard ? 7.8 : 7.5;
  const rowPadMm = !showSchedule ? (heightMm >= 80 ? 0.8 : 0.45) : 0.3;

  return (
    <article
      className="card doc-body"
      style={{
        boxSizing: 'border-box',
        width: `${widthMm}mm`,
        height: `${heightMm}mm`,
        border: '0.3mm dashed #666666',
        padding: isCompactCard ? '1.8mm 2.2mm' : '2.2mm 2.5mm',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: showSchedule ? 'space-between' : 'flex-start',
        gap: showSchedule ? '0.6mm' : '1.2mm',
        overflow: 'hidden',
      }}
    >
      <div>
        <LetterheadMini school={config.school} />

        <div
          className="doc-heading"
          style={{
            textAlign: 'center',
            marginBottom: showSchedule ? '1mm' : '1.4mm',
            lineHeight: 1.15,
          }}
        >
          <div
            style={{
              fontSize: isCompactCard ? '7.6pt' : '8.2pt',
              fontWeight: 700,
              textTransform: 'uppercase',
            }}
          >
            KARTU PESERTA {(config.exam.name || 'UJIAN').toUpperCase()}
          </div>
          <div style={{ fontSize: '6.3pt', fontWeight: 600 }}>
            TAHUN PELAJARAN {config.exam.academicYear} · SEMESTER{' '}
            {config.exam.semester.toUpperCase()}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '2mm',
          }}
        >
          <table
            style={{
              flex: 1,
              borderCollapse: 'collapse',
              fontSize: `${infoFontPt}pt`,
              lineHeight: 1.22,
              tableLayout: 'fixed',
            }}
          >
            <tbody>
              <tr>
                <td
                  style={{
                    width: isNarrowCard ? '14mm' : '17mm',
                    verticalAlign: 'top',
                    padding: `${rowPadMm}mm 0`,
                  }}
                >
                  Nama
                </td>
                <td style={{ width: '2mm', verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>
                  :
                </td>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: `${nameFontPt}pt`,
                      lineHeight: 1.15,
                      maxHeight: `${nameFontPt * 1.15 * 2.1}pt`,
                      overflow: 'hidden',
                      wordBreak: 'break-word',
                    }}
                  >
                    {participant.fullName || '—'}
                  </div>
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>No. Peserta</td>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>:</td>
                <td style={{ fontWeight: 700, verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>
                  {participant.examNumber || '—'}
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>NIS / NISN</td>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>:</td>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>
                  {participant.studentId || '—'}
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>Kelas</td>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>:</td>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>
                  {participant.className || '—'}
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>Ruang / Sesi</td>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>:</td>
                <td style={{ verticalAlign: 'top', padding: `${rowPadMm}mm 0` }}>
                  {participant.room || 'Tanpa Ruang'} / Sesi {participant.session || '1'}
                </td>
              </tr>
            </tbody>
          </table>

          <PhotoBox photo={participant.photo} widthMm={photoW} heightMm={photoH} />
        </div>
      </div>

      {showSchedule ? (
        <div style={{ marginTop: '0.5mm', marginBottom: '0.3mm' }}>
          <ScheduleTable
            days={config.schedule.days}
            headerAccentColor={config.layout.headerAccentColor}
          />
        </div>
      ) : null}

      <div
        style={{
          marginTop: showSchedule ? '0.3mm' : 'auto',
          display: 'flex',
          justifyContent: showSchedule ? 'flex-end' : 'space-between',
          alignItems: 'flex-end',
          gap: '2mm',
        }}
      >
        {!showSchedule ? (
          <div
            style={{
              fontSize: '5.8pt',
              color: '#444444',
              lineHeight: 1.25,
              maxWidth: '34mm',
              paddingBottom: '0.5mm',
            }}
          >
            Kartu ini wajib dibawa peserta selama ujian berlangsung.
          </div>
        ) : null}

        <SignatureBlock
          signer={config.signer}
          showStamp={config.layout.showStamp}
          variant={showSchedule ? 'card-tall' : 'card-compact'}
        />
      </div>
    </article>
  );
};
