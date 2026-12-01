import React from 'react';
import type { SchoolInfo } from '../../types';

interface LetterheadFullProps {
  school: SchoolInfo;
}

export const LetterheadFull: React.FC<LetterheadFullProps> = ({ school }) => {
  const npsnText = school.npsn.trim() ? `NPSN: ${school.npsn.trim()}` : '';
  const addressLine = [npsnText, school.address.trim()].filter(Boolean).join(' · ');

  return (
    <header style={{ width: '100%', marginBottom: '3mm' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '22mm 1fr 22mm',
          alignItems: 'center',
          gap: '2mm',
          paddingBottom: '1.5mm',
        }}
      >
        <div
          style={{
            width: '20mm',
            height: '20mm',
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
              style={{ width: '20mm', height: '20mm', objectFit: 'contain' }}
            />
          ) : null}
        </div>

        <div className="doc-heading" style={{ textAlign: 'center', lineHeight: 1.2 }}>
          <div style={{ fontSize: '11pt', textTransform: 'uppercase', letterSpacing: '0.2pt' }}>
            {school.authority || 'PEMERINTAH KABUPATEN / DINAS PENDIDIKAN'}
          </div>
          <div
            style={{
              fontSize: '14pt',
              fontWeight: 700,
              textTransform: 'uppercase',
              marginTop: '0.5mm',
            }}
          >
            {school.name || 'NAMA SEKOLAH'}
          </div>
          {addressLine ? (
            <div style={{ fontSize: '9pt', marginTop: '0.5mm' }}>{addressLine}</div>
          ) : null}
          {school.contact.trim() ? (
            <div style={{ fontSize: '8.5pt', marginTop: '0.3mm' }}>{school.contact.trim()}</div>
          ) : null}
        </div>

        <div
          style={{
            width: '20mm',
            height: '20mm',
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
              style={{ width: '20mm', height: '20mm', objectFit: 'contain' }}
            />
          ) : null}
        </div>
      </div>

      <div style={{ borderTop: '0.8mm solid #000000' }} />
      <div style={{ borderTop: '0.2mm solid #000000', marginTop: '0.6mm' }} />
    </header>
  );
};
