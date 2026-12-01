import { groupParticipantsForAttendance } from './groupParticipants';
import type { PaperOrientation, PaperSize, Participant, SeatingPageData } from '../types';

export function getSeatingRowsPerPage(
  paper: PaperSize,
  orientation: PaperOrientation
): number {
  if (orientation === 'landscape') {
    return 4;
  }
  return paper === 'F4' ? 6 : 5;
}

export function paginateSeating(
  participants: Participant[],
  paper: PaperSize,
  orientation: PaperOrientation,
  columns: 4 | 5 | 6
): SeatingPageData[] {
  const groups = groupParticipantsForAttendance(participants);
  const rowsPerPage = getSeatingRowsPerPage(paper, orientation);
  const seatsPerPage = columns * rowsPerPage;
  const allPages: SeatingPageData[] = [];

  for (const group of groups) {
    const total = group.participants.length;
    const totalPages = Math.max(1, Math.ceil(total / seatsPerPage));

    for (let i = 0; i < totalPages; i++) {
      const start = i * seatsPerPage;
      const slice = group.participants.slice(start, start + seatsPerPage);
      allPages.push({
        groupKey: group.key,
        room: group.room,
        session: group.session,
        classes: group.classes,
        hasMissingRoomWarning: group.hasMissingRoomWarning,
        seats: slice.map((participant, idx) => ({
          seatNumber: start + idx + 1,
          participant,
        })),
        totalParticipants: total,
        columns,
        pageIndex: i + 1,
        totalPages,
      });
    }
  }

  return allPages;
}
