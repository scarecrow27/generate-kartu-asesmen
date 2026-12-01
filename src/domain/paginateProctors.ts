import { getAttendancePaginationLimits } from './constants';
import { getCardGridConfig } from './paginateCards';
import type { PaperOrientation, PaperSize, Proctor, ProctorPrintMode } from '../types';

export interface ProctorCardPageData {
  pageIndex: number;
  totalPages: number;
  proctors: Proctor[];
  cardsPerPage: 6 | 8 | 9;
}

export interface ProctorListPageData {
  pageIndex: number;
  totalPages: number;
  rows: Array<{ number: number; proctor: Proctor }>;
  isLastPage: boolean;
}

export function sortProctors(proctors: Proctor[]): Proctor[] {
  const collator = new Intl.Collator('id', { numeric: true, sensitivity: 'base' });
  return [...proctors].sort((a, b) => collator.compare(a.name.trim(), b.name.trim()));
}

export function paginateProctorCards(
  proctors: Proctor[],
  paper: PaperSize,
  orientation: PaperOrientation
): ProctorCardPageData[] {
  const sorted = sortProctors(proctors);
  if (sorted.length === 0) return [];
  const perPage: 6 | 8 | 9 = orientation === 'landscape' ? 6 : paper === 'F4' ? 6 : 6;
  const totalPages = Math.ceil(sorted.length / perPage);
  const pages: ProctorCardPageData[] = [];

  for (let i = 0; i < totalPages; i++) {
    pages.push({
      pageIndex: i + 1,
      totalPages,
      proctors: sorted.slice(i * perPage, (i + 1) * perPage),
      cardsPerPage: perPage,
    });
  }
  return pages;
}

export function paginateProctorList(
  proctors: Proctor[],
  paper: PaperSize,
  orientation: PaperOrientation
): ProctorListPageData[] {
  const sorted = sortProctors(proctors);
  if (sorted.length === 0) return [];
  const { rowsPerFullPage, rowsOnLastPage } = getAttendancePaginationLimits(paper, orientation);
  // Multi-line assignment rows take more vertical height, so scale capacity safely
  const fullCap = Math.max(6, Math.floor(rowsPerFullPage / 2));
  const lastCap = Math.max(4, Math.floor(rowsOnLastPage / 2));

  const pages: ProctorListPageData[] = [];
  let cursor = 0;

  while (cursor < sorted.length) {
    const remaining = sorted.length - cursor;
    const take = remaining <= lastCap ? remaining : Math.min(fullCap, remaining);
    const slice = sorted.slice(cursor, cursor + take);
    pages.push({
      pageIndex: pages.length + 1,
      totalPages: 0,
      rows: slice.map((proctor, idx) => ({ number: cursor + idx + 1, proctor })),
      isLastPage: cursor + take >= sorted.length,
    });
    cursor += take;
  }

  const last = pages[pages.length - 1];
  if (last && last.rows.length > lastCap) {
    const splitAt = Math.max(1, last.rows.length - 2);
    const firstPart = last.rows.slice(0, splitAt);
    const secondPart = last.rows.slice(splitAt);
    pages.pop();
    pages.push({
      pageIndex: pages.length + 1,
      totalPages: 0,
      rows: firstPart,
      isLastPage: false,
    });
    pages.push({
      pageIndex: pages.length + 1,
      totalPages: 0,
      rows: secondPart,
      isLastPage: true,
    });
  }

  return pages.map((p) => ({ ...p, totalPages: pages.length }));
}

export function getProctorPageCount(
  proctors: Proctor[],
  mode: ProctorPrintMode,
  paper: PaperSize,
  orientation: PaperOrientation
): number {
  if (mode === 'cards') {
    return paginateProctorCards(proctors, paper, orientation).length;
  }
  return paginateProctorList(proctors, paper, orientation).length;
}

export { getCardGridConfig };
