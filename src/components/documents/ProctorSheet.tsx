import React from 'react';
import type {
  ProctorCardPageData,
  ProctorListPageData,
} from '../../domain/paginateProctors';
import { getCardDimensionsMm } from '../../domain/paginateCards';
import type { ExamConfig, PaperOrientation, PaperSize, Proctor } from '../../types';
import { LetterheadFull } from './LetterheadFull';
import { LetterheadMini } from './LetterheadMini';
import { SignatureBlock } from './SignatureBlock';

interface ProctorCardProps {
  proctor: Proctor;
  config: ExamConfig;
  paper: PaperSize;
  orientation: PaperOrientation;
  cardsPerPage: 6 | 8 | 9;
}

export const ProctorCard: React.FC<ProctorCardProps> = ({
  proctor,
  config,
  paper,
  orientation,
  cardsPerPage,
}) => {
  const { widthMm, heightMm } = getCardDimensionsMm(paper, cardsPerPage, orientation);
  const accentColor = config.layout.headerAccentColor || '#E5E7EB';
  const assignments = proctor.assignments;

  return (
    <article
      className="card doc-body"
      style={{
        boxSizing: 'border-box',
        width: `${widthMm}mm`,
        height: `${heightMm}mm`,
        border: '0.3mm dashed #666666',
        padding: '2mm 2.5mm',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      <div>
        <LetterheadMini school={config.school} />

        <div className="doc-heading" style={{ textAlign: 'center', marginBottom: '1mm' }}>
          <div style={{ fontSize: '8pt', fontWeight: 700, textTransform: 'uppercase' }}>
            KARTU TUGAS PENGAWAS {(config.exam.name || 'UJIAN').toUpperCase()}
          </div>
          <div style={{ fontSize: '6.3pt', fontWeight: 600 }}>
            TAHUN PELAJARAN {config.exam.academicYear} · SEMESTER{' '}
            {config.exam.semester.toUpperCase()}
          </div>
        </div>

        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '7.2pt',
            lineHeight: 1.22,
            marginBottom: '1mm',
          }}
        >
          <tbody>
            <tr>
              <td style={{ width: '19mm', padding: '0.25mm 0' }}>Nama</td>
              <td style={{ width: '2mm', padding: '0.25mm 0' }}>:</td>
              <td style={{ fontWeight: 700, padding: '0.25mm 0' }}>
                {proctor.name || '........................................'}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '0.25mm 0' }}>NIP / NIY</td>
              <td style={{ padding: '0.25mm 0' }}>:</td>
              <td style={{ padding: '0.25mm 0' }}>{proctor.nip || '—'}</td>
            </tr>
            <tr>
              <td style={{ padding: '0.25mm 0' }}>Jabatan / Total</td>
              <td style={{ padding: '0.25mm 0' }}>:</td>
              <td style={{ padding: '0.25mm 0' }}>
                {proctor.role || 'Pengawas Ruang'} ·{' '}
                <strong>{assignments.length} tugas mengawas</strong>
              </td>
            </tr>
          </tbody>
        </table>

        {assignments.length > 0 ? (
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              tableLayout: 'fixed',
              fontSize: assignments.length > 5 ? '5.8pt' : '6.4pt',
              lineHeight: 1.15,
            }}
          >
            <thead>
              <tr style={{ backgroundColor: accentColor }}>
                <th style={{ border: '0.2mm solid #333', padding: '0.35mm 0.8mm', width: '44%', textAlign: 'left' }}>
                  Hari / Tanggal
                </th>
                <th style={{ border: '0.2mm solid #333', padding: '0.35mm 0.8mm', width: '26%', textAlign: 'center' }}>
                  Jam Ke
                </th>
                <th style={{ border: '0.2mm solid #333', padding: '0.35mm 0.8mm', width: '30%', textAlign: 'center' }}>
                  Ruang
                </th>
              </tr>
            </thead>
            <tbody>
              {assignments.slice(0, 7).map((a) => (
                <tr key={a.id}>
                  <td
                    style={{
                      border: '0.2mm solid #333',
                      padding: '0.3mm 0.8mm',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {a.dateLabel || '—'}
                  </td>
                  <td
                    style={{
                      border: '0.2mm solid #333',
                      padding: '0.3mm 0.8mm',
                      textAlign: 'center',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {a.lessonSlot || '—'}
                  </td>
                  <td
                    style={{
                      border: '0.2mm solid #333',
                      padding: '0.3mm 0.8mm',
                      textAlign: 'center',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {a.room || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '2mm',
        }}
      >
        <div style={{ fontSize: '5.8pt', color: '#444444', lineHeight: 1.2, maxWidth: '36mm' }}>
          Harap dipakai &amp; hadir 15 menit sebelum ujian dimulai.
        </div>
        <SignatureBlock
          signer={config.signer}
          showStamp={config.layout.showStamp}
          variant="card-compact"
        />
      </div>
    </article>
  );
};

interface ProctorCardsPageProps {
  page: ProctorCardPageData;
  config: ExamConfig;
}

export const ProctorCardsPage: React.FC<ProctorCardsPageProps> = ({ page, config }) => {
  const { cols } = getCardDimensionsMm(
    config.layout.paper,
    page.cardsPerPage,
    config.layout.orientation
  );

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gap: '4mm',
      }}
    >
      {page.proctors.map((proctor) => (
        <ProctorCard
          key={proctor.id}
          proctor={proctor}
          config={config}
          paper={config.layout.paper}
          orientation={config.layout.orientation}
          cardsPerPage={page.cardsPerPage}
        />
      ))}
    </div>
  );
};

interface ProctorListSheetProps {
  page: ProctorListPageData;
  config: ExamConfig;
}

export const ProctorListSheet: React.FC<ProctorListSheetProps> = ({ page, config }) => {
  const accentColor = config.layout.headerAccentColor || '#E5E7EB';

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

      <div className="doc-heading" style={{ textAlign: 'center', marginBottom: '3mm' }}>
        <div style={{ fontSize: '11.5pt', fontWeight: 700, textTransform: 'uppercase' }}>
          DAFTAR TUGAS &amp; HADIR PENGAWAS {(config.exam.name || 'UJIAN').toUpperCase()}
        </div>
        <div style={{ fontSize: '10pt', fontWeight: 600 }}>
          TAHUN PELAJARAN {config.exam.academicYear} · SEMESTER{' '}
          {config.exam.semester.toUpperCase()}
        </div>
      </div>

      <table className="attendance-table" style={{ fontSize: '9pt' }}>
        <thead>
          <tr style={{ height: '9mm', backgroundColor: accentColor }}>
            <th style={{ width: '6%', border: '0.25mm solid #000', textAlign: 'center' }}>No</th>
            <th
              style={{
                width: '26%',
                border: '0.25mm solid #000',
                textAlign: 'left',
                paddingLeft: '2mm',
              }}
            >
              Nama Pengawas &amp; NIP
            </th>
            <th
              style={{
                width: '44%',
                border: '0.25mm solid #000',
                textAlign: 'left',
                paddingLeft: '2mm',
              }}
            >
              Jadwal Ruang &amp; Jam Mengawas
            </th>
            <th style={{ width: '9%', border: '0.25mm solid #000', textAlign: 'center' }}>
              Total
            </th>
            <th style={{ width: '15%', border: '0.25mm solid #000', textAlign: 'center' }}>
              Tanda Tangan
            </th>
          </tr>
        </thead>
        <tbody>
          {page.rows.map(({ number, proctor }) => (
            <tr key={proctor.id}>
              <td style={{ border: '0.25mm solid #000', textAlign: 'center', padding: '1.2mm 1mm' }}>
                {number}
              </td>
              <td style={{ border: '0.25mm solid #000', padding: '1.2mm 2mm', verticalAlign: 'top' }}>
                <div style={{ fontWeight: 700 }}>
                  {proctor.name || '........................................'}
                </div>
                {proctor.nip.trim() ? (
                  <div style={{ fontSize: '8pt', color: '#333' }}>NIP/NIY {proctor.nip}</div>
                ) : null}
                <div style={{ fontSize: '7.5pt', color: '#555' }}>
                  {proctor.role || 'Pengawas Ruang'}
                </div>
              </td>
              <td style={{ border: '0.25mm solid #000', padding: '1.2mm 2mm', verticalAlign: 'top' }}>
                {proctor.assignments.length === 0 ? (
                  <span style={{ color: '#666' }}>Belum ada penugasan</span>
                ) : (
                  <div style={{ fontSize: '8pt', lineHeight: 1.35 }}>
                    {proctor.assignments.map((a, idx) => (
                      <div key={a.id}>
                        {idx + 1}. {a.dateLabel || '—'} · {a.lessonSlot || '—'} ·{' '}
                        <strong>{a.room || '—'}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </td>
              <td style={{ border: '0.25mm solid #000', textAlign: 'center', fontWeight: 700 }}>
                {proctor.assignments.length}
              </td>
              <td style={{ border: '0.25mm solid #000', paddingLeft: '2mm', fontSize: '8.5pt' }}>
                {number}.
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {page.isLastPage ? (
        <div
          className="attendance-summary"
          style={{
            marginTop: '5mm',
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
      ) : null}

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
        <span>Daftar Tugas Pengawas Ruang</span>
        <span>
          Halaman {page.pageIndex} dari {page.totalPages}
        </span>
      </div>
    </div>
  );
};
