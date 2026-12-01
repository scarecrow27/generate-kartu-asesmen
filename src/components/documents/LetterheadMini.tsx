import React from 'react';
import type { SchoolInfo } from '../../types';

interface LetterheadMiniProps {
  school: SchoolInfo;
}

export const LetterheadMini: React.FC<LetterheadMiniProps> = ({ school }) => {
  return (
    <header
      style={{
        width: '100%',
        paddingBottom: '1mm',
        borderBottom: '0.4mm solid #000000',
        marginBottom: '1.2mm',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '12mm 1fr 12mm',
          alignItems: 'center',
          gap: '1mm',
          minHeight: '11mm',
        }}
      >
        <div
          style={{
            width: '11mm',
            height: '11mm',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto',
          }}
        >
          {school.leftLogo ? (
            <img
              src={school.leftLogo}
              alt="Logo Kiri"
              style={{ width: '11mm', height: '11mm', objectFit: 'contain' }}
            />
          ) : null}
        </div>

        <div
          className="doc-heading"
          style={{ textAlign: 'center', lineHeight: 1.15, overflow: 'hidden' }}
        >
          <div
            style={{
              fontSize: '6.5pt',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {school.authority || 'DINAS PENDIDIKAN'}
          </div>
          <div
            style={{
              fontSize: '8.5pt',
              fontWeight: 700,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {school.name || 'NAMA SEKOLAH'}
          </div>
          <div
            style={{
              fontSize: '6pt',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {school.address || 'Alamat Sekolah'}
          </div>
        </div>

        <div
          style={{
            width: '11mm',
            height: '11mm',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto',
          }}
        >
          {school.rightLogo ? (
            <img
              src={school.rightLogo}
              alt="Logo Kanan"
              style={{ width: '11mm', height: '11mm', objectFit: 'contain' }}
            />
          ) : null}
        </div>
      </div>
    </header>
  );
};
