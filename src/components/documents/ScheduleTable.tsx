import React from 'react';
import type { ScheduleDay } from '../../types';

interface ScheduleTableProps {
  days: ScheduleDay[];
  headerAccentColor: string;
}

export const ScheduleTable: React.FC<ScheduleTableProps> = ({
  days,
  headerAccentColor,
}) => {
  if (days.length === 0) return null;

  let fontSizePt = 7;
  let rowHeightMm = 4.0;
  if (days.length >= 6 && days.length <= 8) {
    fontSizePt = 6;
    rowHeightMm = 3.1;
  } else if (days.length >= 9) {
    fontSizePt = 5.5;
    rowHeightMm = 2.6;
  }

  return (
    <table
      className="doc-body"
      style={{
        width: '100%',
        borderCollapse: 'collapse',
        tableLayout: 'fixed',
        fontSize: `${fontSizePt}pt`,
        lineHeight: 1.15,
      }}
    >
      <thead>
        <tr style={{ backgroundColor: headerAccentColor || '#E5E7EB' }}>
          <th
            style={{
              border: '0.2mm solid #333',
              padding: '0.4mm 1mm',
              textAlign: 'left',
              width: '34%',
              fontWeight: 700,
            }}
          >
            Hari / Tanggal
          </th>
          <th
            style={{
              border: '0.2mm solid #333',
              padding: '0.4mm 1mm',
              textAlign: 'left',
              width: '33%',
              fontWeight: 700,
            }}
          >
            Mata Pelajaran 1
          </th>
          <th
            style={{
              border: '0.2mm solid #333',
              padding: '0.4mm 1mm',
              textAlign: 'left',
              width: '33%',
              fontWeight: 700,
            }}
          >
            Mata Pelajaran 2
          </th>
        </tr>
      </thead>
      <tbody>
        {days.map((day) => (
          <tr key={day.id} style={{ height: `${rowHeightMm}mm` }}>
            <td
              style={{
                border: '0.2mm solid #333',
                padding: '0.3mm 1mm',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {day.dateLabel || '—'}
            </td>
            <td
              style={{
                border: '0.2mm solid #333',
                padding: '0.3mm 1mm',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {day.subject1 || '—'}
            </td>
            <td
              style={{
                border: '0.2mm solid #333',
                padding: '0.3mm 1mm',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {day.subject2.trim() || '—'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
