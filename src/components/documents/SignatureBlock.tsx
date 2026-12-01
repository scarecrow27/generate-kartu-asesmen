import React from 'react';
import type { SignerInfo } from '../../types';
import { formatIndonesianDate } from '../../utils/formatDate';

interface SignatureBlockProps {
  signer: SignerInfo;
  showStamp: boolean;
  variant: 'card-tall' | 'card-compact' | 'full';
  prefixLabel?: string;
}

export const SignatureBlock: React.FC<SignatureBlockProps> = ({
  signer,
  showStamp,
  variant,
  prefixLabel,
}) => {
  const isCard = variant !== 'full';
  const areaHeightMm =
    variant === 'full' ? 16 : variant === 'card-tall' ? 9.5 : 7.5;
  const baseSigWidthMm = isCard ? 25 : 40;
  const sigWidthMm = (baseSigWidthMm * signer.signature.scale) / 100;
  const stampBaseMm = isCard ? 14 : 22;
  const stampWidthMm = (stampBaseMm * signer.signature.stampScale) / 100;

  const fontSizePt = isCard ? 6.5 : 10;
  const blockWidthMm = isCard ? 44 : 68;
  const dateText = formatIndonesianDate(signer.date);
  const locationLine = [signer.city.trim() || 'Kota', dateText].filter(Boolean).join(', ');

  return (
    <div
      className="signature-block doc-body"
      style={{
        width: `${blockWidthMm}mm`,
        fontSize: `${fontSizePt}pt`,
        lineHeight: 1.2,
        textAlign: 'left',
        color: '#000000',
      }}
    >
      {prefixLabel ? <div>{prefixLabel}</div> : null}
      <div>{locationLine}</div>
      <div>{signer.title || 'Kepala Sekolah'},</div>

      <div
        style={{
          position: 'relative',
          height: `${areaHeightMm}mm`,
          width: '100%',
          overflow: 'visible',
        }}
      >
        {signer.signature.dataUrl ? (
          <img
            src={signer.signature.dataUrl}
            alt="Tanda Tangan"
            style={{
              position: 'absolute',
              left: '2mm',
              top: '50%',
              width: `${sigWidthMm}mm`,
              maxHeight: `${areaHeightMm * 1.6}mm`,
              objectFit: 'contain',
              transform: `translate(${signer.signature.offsetX}mm, calc(-50% + ${signer.signature.offsetY}mm))`,
              mixBlendMode: 'multiply',
              pointerEvents: 'none',
            }}
          />
        ) : null}

        {showStamp && signer.signature.stampDataUrl ? (
          <img
            src={signer.signature.stampDataUrl}
            alt="Stempel"
            style={{
              position: 'absolute',
              left: '-3mm',
              top: '50%',
              width: `${stampWidthMm}mm`,
              height: `${stampWidthMm}mm`,
              objectFit: 'contain',
              opacity: 0.85,
              transform: `translate(${signer.signature.offsetX}mm, calc(-50% + ${signer.signature.offsetY}mm))`,
              mixBlendMode: 'multiply',
              pointerEvents: 'none',
            }}
          />
        ) : null}
      </div>

      <div
        style={{
          fontWeight: 700,
          textDecoration: 'underline',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {signer.name || 'Nama Kepala Sekolah'}
      </div>
      {signer.nip.trim() ? (
        <div style={{ fontSize: `${isCard ? 6 : 9}pt` }}>NIP/NIY {signer.nip.trim()}</div>
      ) : null}
    </div>
  );
};
