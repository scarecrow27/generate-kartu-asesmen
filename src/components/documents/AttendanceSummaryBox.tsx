import React from 'react';
import type { Proctor, SignerInfo } from '../../types';
import { SignatureBlock } from './SignatureBlock';

interface AttendanceSummaryBoxProps {
  totalParticipants: number;
  twoSupervisors: boolean;
  showPrincipal: boolean;
  showStamp: boolean;
  signer: SignerInfo;
  matchedProctors?: Proctor[];
}

export const AttendanceSummaryBox: React.FC<AttendanceSummaryBoxProps> = ({
  totalParticipants,
  twoSupervisors,
  showPrincipal,
  showStamp,
  signer,
  matchedProctors = [],
}) => {
  const p1 = matchedProctors[0];
  const p2 = matchedProctors[1];

  return (
    <div
      className="attendance-summary doc-body"
      style={{
        marginTop: '4mm',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '6mm',
        fontSize: '9.5pt',
      }}
    >
      <table
        style={{
          borderCollapse: 'collapse',
          width: '62mm',
          fontSize: '9.5pt',
        }}
      >
        <tbody>
          <tr>
            <td style={{ border: '0.25mm solid #000', padding: '1.2mm 2mm', width: '40mm' }}>
              Jumlah Seharusnya
            </td>
            <td
              style={{
                border: '0.25mm solid #000',
                padding: '1.2mm 2mm',
                textAlign: 'center',
                fontWeight: 700,
              }}
            >
              {totalParticipants}
            </td>
          </tr>
          <tr>
            <td style={{ border: '0.25mm solid #000', padding: '1.2mm 2mm' }}>Hadir</td>
            <td style={{ border: '0.25mm solid #000', padding: '1.2mm 2mm' }}>&nbsp;</td>
          </tr>
          <tr>
            <td style={{ border: '0.25mm solid #000', padding: '1.2mm 2mm' }}>Tidak Hadir</td>
            <td style={{ border: '0.25mm solid #000', padding: '1.2mm 2mm' }}>&nbsp;</td>
          </tr>
        </tbody>
      </table>

      <div
        style={{
          display: 'flex',
          gap: '8mm',
          alignItems: 'flex-start',
          justifyContent: 'flex-end',
          flex: 1,
        }}
      >
        {showPrincipal ? (
          <SignatureBlock
            signer={signer}
            showStamp={showStamp}
            variant="full"
            prefixLabel="Mengetahui,"
          />
        ) : null}

        <div style={{ display: 'flex', gap: '6mm' }}>
          <div style={{ width: twoSupervisors ? '44mm' : '56mm', lineHeight: 1.3 }}>
            <div>{twoSupervisors ? 'Pengawas Ruang 1,' : 'Pengawas Ruang,'}</div>
            <div style={{ height: '14mm' }} />
            {p1?.name?.trim() ? (
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>{p1.name}</div>
            ) : (
              <div style={{ borderBottom: '0.25mm dotted #000', marginBottom: '1mm' }} />
            )}
            <div style={{ fontSize: '8.5pt' }}>
              NIP/NIY {p1?.nip?.trim() ? p1.nip.trim() : '..............................'}
            </div>
          </div>

          {twoSupervisors ? (
            <div style={{ width: '44mm', lineHeight: 1.3 }}>
              <div>Pengawas Ruang 2,</div>
              <div style={{ height: '14mm' }} />
              {p2?.name?.trim() ? (
                <div style={{ fontWeight: 700, textDecoration: 'underline' }}>{p2.name}</div>
              ) : (
                <div style={{ borderBottom: '0.25mm dotted #000', marginBottom: '1mm' }} />
              )}
              <div style={{ fontSize: '8.5pt' }}>
                NIP/NIY {p2?.nip?.trim() ? p2.nip.trim() : '..............................'}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
