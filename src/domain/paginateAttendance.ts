import { getAttendancePaginationLimits } from './constants';
import { groupParticipantsForAttendance } from './groupParticipants';
import type { AttendancePageData, PaperOrientation, PaperSize, Participant } from '../types';

export function sliceGroupRows(
  totalRows: number,
  rowsPerFullPage: number,
  rowsOnLastPage: number
): Array<{ start: number; end: number }> {
  if (totalRows <= 0) return [];
  if (totalRows <= rowsOnLastPage) {
    return [{ start: 0, end: totalRows }];
  }

  const slices: Array<{ start: number; end: number }> = [];
  let cursor = 0;

  while (cursor < totalRows) {
    const remaining = totalRows - cursor;
    if (remaining <= rowsOnLastPage) {
      slices.push({ start: cursor, end: totalRows });
      break;
    }

    if (remaining <= rowsPerFullPage) {
      const prevCount = Math.max(1, remaining - 3);
      slices.push({ start: cursor, end: cursor + prevCount });
      slices.push({ start: cursor + prevCount, end: totalRows });
      break;
    }

    const afterFull = remaining - rowsPerFullPage;
    if (afterFull < 3) {
      const prevCount = remaining - 3;
      slices.push({ start: cursor, end: cursor + prevCount });
      slices.push({ start: cursor + prevCount, end: totalRows });
      break;
    }

    slices.push({ start: cursor, end: cursor + rowsPerFullPage });
    cursor += rowsPerFullPage;
  }

  return slices;
}

export function paginateAttendance(
  participants: Participant[],
  paper: PaperSize,
  orientation: PaperOrientation = 'portrait',
  autoTwoColumns = true
): AttendancePageData[] {
  const { rowsPerFullPage, rowsOnLastPage, twoColMaxRowsPerColumn } =
    getAttendancePaginationLimits(paper, orientation);
  const groups = groupParticipantsForAttendance(participants);
  const allPages: AttendancePageData[] = [];

  for (const group of groups) {
    const total = group.participants.length;

    // Fit on a single page in 2 columns when participants exceed 1-column single-page capacity
    if (autoTwoColumns && total > rowsOnLastPage) {
      const maxPerTwoColPage = twoColMaxRowsPerColumn * 2;
      if (total <= maxPerTwoColPage) {
        const splitAt = Math.ceil(total / 2);
        const leftSlice = group.participants.slice(0, splitAt);
        const rightSlice = group.participants.slice(splitAt);
        allPages.push({
          groupKey: group.key,
          room: group.room,
          session: group.session,
          classes: group.classes,
          hasMissingRoomWarning: group.hasMissingRoomWarning,
          isTwoColumn: true,
          rows: leftSlice.map((participant, idx) => ({
            number: idx + 1,
            participant,
          })),
          rightRows: rightSlice.map((participant, idx) => ({
            number: splitAt + idx + 1,
            participant,
          })),
          totalParticipants: total,
          pageIndex: 1,
          totalPages: 1,
          isLastPageOfGroup: true,
        });
        continue;
      }

      // Extremely large group (> 2-col 1-page capacity): paginate in 2-column chunks
      const pageCount = Math.ceil(total / maxPerTwoColPage);
      for (let p = 0; p < pageCount; p++) {
        const start = p * maxPerTwoColPage;
        const pageSlice = group.participants.slice(start, start + maxPerTwoColPage);
        const splitAt = Math.ceil(pageSlice.length / 2);
        const leftSlice = pageSlice.slice(0, splitAt);
        const rightSlice = pageSlice.slice(splitAt);
        allPages.push({
          groupKey: group.key,
          room: group.room,
          session: group.session,
          classes: group.classes,
          hasMissingRoomWarning: group.hasMissingRoomWarning,
          isTwoColumn: true,
          rows: leftSlice.map((participant, idx) => ({
            number: start + idx + 1,
            participant,
          })),
          rightRows: rightSlice.map((participant, idx) => ({
            number: start + splitAt + idx + 1,
            participant,
          })),
          totalParticipants: total,
          pageIndex: p + 1,
          totalPages: pageCount,
          isLastPageOfGroup: p === pageCount - 1,
        });
      }
      continue;
    }

    const slices = sliceGroupRows(total, rowsPerFullPage, rowsOnLastPage);
    const totalPages = slices.length;

    slices.forEach((slice, idx) => {
      const sliceParticipants = group.participants.slice(slice.start, slice.end);
      allPages.push({
        groupKey: group.key,
        room: group.room,
        session: group.session,
        classes: group.classes,
        hasMissingRoomWarning: group.hasMissingRoomWarning,
        isTwoColumn: false,
        rows: sliceParticipants.map((participant, rowIdx) => ({
          number: slice.start + rowIdx + 1,
          participant,
        })),
        totalParticipants: total,
        pageIndex: idx + 1,
        totalPages,
        isLastPageOfGroup: idx === totalPages - 1,
      });
    });
  }

  return allPages;
}
