import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import {
  autoMapColumns,
  getMissingRequiredColumns,
} from '../domain/columnAliases';
import {
  MAX_SPREADSHEET_ROWS,
  MAX_SPREADSHEET_SIZE_BYTES,
  WARNING_SPREADSHEET_ROWS,
} from '../domain/constants';
import {
  cleanSpaces,
  isRowCompletelyEmpty,
  normalizeParticipantInput,
  validateParticipants,
} from '../domain/participantValidator';
import type { Participant, ParticipantFieldKey } from '../types';
import { uid } from '../utils/uid';

export interface ParsedSpreadsheetRaw {
  headers: string[];
  rows: Array<Record<string, string>>;
  autoMapping: Record<ParticipantFieldKey, string | null>;
  missingRequired: boolean;
  rowWarning?: string;
}

export async function parseSpreadsheetFile(file: File): Promise<ParsedSpreadsheetRaw> {
  if (file.size > MAX_SPREADSHEET_SIZE_BYTES) {
    throw new Error('Ukuran file melebihi batas maksimal 5 MB.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!['xlsx', 'xls', 'csv'].includes(ext)) {
    throw new Error('Format file tidak didukung. Unggah file .xlsx, .xls, atau .csv.');
  }

  let rawMatrix: string[][] = [];

  if (ext === 'csv') {
    const text = await file.text();
    const parsed = Papa.parse<string[]>(text, {
      skipEmptyLines: false,
    });
    if (parsed.errors.length > 0 && parsed.data.length === 0) {
      throw new Error('Gagal membaca file CSV: ' + parsed.errors[0].message);
    }
    rawMatrix = parsed.data.map((row) => row.map((cell) => String(cell ?? '')));
  } else {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, {
      type: 'array',
      raw: false,
      cellText: true,
    });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error('File Excel tidak memiliki sheet.');
    }
    const sheet = workbook.Sheets[firstSheetName];
    const aoa = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      raw: false,
      defval: '',
    });
    rawMatrix = aoa.map((row) =>
      Array.isArray(row) ? row.map((cell) => String(cell ?? '')) : []
    );
  }

  // Find first non-empty header row
  const headerRowIndex = rawMatrix.findIndex((row) => row.some((c) => c.trim() !== ''));
  if (headerRowIndex === -1) {
    throw new Error('File spreadsheet kosong.');
  }

  const rawHeaders = rawMatrix[headerRowIndex].map((h, i) => {
    const trimmed = cleanSpaces(h);
    return trimmed || `Kolom ${i + 1}`;
  });

  // Deduplicate identical headers cleanly
  const headerCounts = new Map<string, number>();
  const headers = rawHeaders.map((h) => {
    const count = headerCounts.get(h) ?? 0;
    headerCounts.set(h, count + 1);
    return count === 0 ? h : `${h} (${count + 1})`;
  });

  const dataRows: Array<Record<string, string>> = [];
  for (let r = headerRowIndex + 1; r < rawMatrix.length; r++) {
    const rowArr = rawMatrix[r];
    if (!rowArr || rowArr.every((cell) => cell.trim() === '')) {
      continue; // V-08: ignore completely empty rows
    }
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      record[h] = String(rowArr[idx] ?? '');
    });
    dataRows.push(record);
  }

  if (dataRows.length === 0) {
    throw new Error('Tidak ditemukan baris data peserta di bawah baris header.');
  }

  if (dataRows.length > MAX_SPREADSHEET_ROWS) {
    throw new Error(
      `Jumlah baris (${dataRows.length}) melebihi batas maksimal ${MAX_SPREADSHEET_ROWS} peserta.`
    );
  }

  const rowWarning =
    dataRows.length > WARNING_SPREADSHEET_ROWS
      ? `Jumlah peserta (${dataRows.length}) di atas ${WARNING_SPREADSHEET_ROWS}. Pemrosesan tetap dilanjutkan.`
      : undefined;

  const autoMapping = autoMapColumns(headers);
  const missingRequired = getMissingRequiredColumns(autoMapping).length > 0;

  return {
    headers,
    rows: dataRows,
    autoMapping,
    missingRequired,
    rowWarning,
  };
}

export function buildParticipantsFromMapping(
  rows: Array<Record<string, string>>,
  mapping: Record<ParticipantFieldKey, string | null>,
  options?: { uppercaseNames?: boolean }
) {
  const warnEmptySessionIds = new Set<string>();
  const mapped: Participant[] = [];

  for (const row of rows) {
    const rawValues: Record<ParticipantFieldKey, string> = {
      examNumber: mapping.examNumber ? String(row[mapping.examNumber] ?? '') : '',
      fullName: mapping.fullName ? String(row[mapping.fullName] ?? '') : '',
      studentId: mapping.studentId ? String(row[mapping.studentId] ?? '') : '',
      className: mapping.className ? String(row[mapping.className] ?? '') : '',
      room: mapping.room ? String(row[mapping.room] ?? '') : '',
      session: mapping.session ? String(row[mapping.session] ?? '') : '',
    };

    if (isRowCompletelyEmpty(rawValues)) {
      continue;
    }

    const id = uid();
    if (!rawValues.session.trim()) {
      warnEmptySessionIds.add(id);
    }

    const participant = normalizeParticipantInput(
      {
        id,
        ...rawValues,
        photo: null,
      },
      options
    );
    mapped.push(participant);
  }

  return validateParticipants(mapped, { warnEmptySessionIds });
}
