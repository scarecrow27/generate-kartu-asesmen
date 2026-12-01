import React from 'react';

interface PhotoBoxProps {
  photo?: string | null;
  widthMm: number;
  heightMm: number;
}

export const PhotoBox: React.FC<PhotoBoxProps> = ({ photo, widthMm, heightMm }) => {
  return (
    <div
      style={{
        width: `${widthMm}mm`,
        height: `${heightMm}mm`,
        border: '0.25mm solid #333333',
        backgroundColor: '#FFFFFF',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {photo ? (
        <img
          src={photo}
          alt="Foto Peserta"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 120 160"
          style={{ width: '100%', height: '100%', display: 'block' }}
          aria-label="Placeholder Foto"
        >
          <rect width="120" height="160" fill="#FFFFFF" />
          <circle cx="60" cy="56" r="24" fill="#CBD5E1" />
          <path d="M20 144c0-22.091 17.909-40 40-40s40 17.909 40 40v16H20v-16z" fill="#CBD5E1" />
        </svg>
      )}
    </div>
  );
};
