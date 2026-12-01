import { describe, expect, it } from 'vitest';
import { groupParticipantsForAttendance, sortParticipants } from '../../src/domain/groupParticipants';
import { paginateAttendance, sliceGroupRows } from '../../src/domain/paginateAttendance';
import { getCardDimensionsMm, paginateCards, resolveCardsPerPage } from '../../src/domain/paginateCards';
import { paginateProctorCards, paginateProctorList } from '../../src/domain/paginateProctors';
import { paginateSeating } from '../../src/domain/paginateSeating';
import type { Participant, Proctor } from '../../src/types';

function makeParticipants(count: number, room = 'Ruang 01', session = '1'): Participant[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `p-${room}-${session}-${idx + 1}`,
    examNumber: `26-001-${String(idx + 1).padStart(3, '0')}`,
    fullName: `Siswa ${idx + 1}`,
    studentId: `0081234${String(idx + 1).padStart(3, '0')}`,
    className: idx % 2 === 0 ? 'IX A' : 'IX B',
    room,
    session,
  }));
}

describe('Pagination & Grouping', () => {
  it('resolves cards per page automatically based on schedule, paper, and orientation', () => {
    expect(resolveCardsPerPage('auto', true, 'A4', 'portrait')).toBe(6);
    expect(resolveCardsPerPage('auto', false, 'A4', 'portrait')).toBe(8);
    expect(resolveCardsPerPage('auto', false, 'F4', 'portrait')).toBe(10);
    expect(resolveCardsPerPage('auto', false, 'A4', 'landscape')).toBe(9);
    expect(resolveCardsPerPage(6, false, 'A4', 'portrait')).toBe(6);
    expect(resolveCardsPerPage(8, true, 'A4', 'portrait')).toBe(8);
  });

  it('computes oriented card grid dimensions for portrait and landscape', () => {
    const port = getCardDimensionsMm('A4', 6, 'portrait');
    expect(port.cols).toBe(2);
    expect(port.rows).toBe(3);

    const land = getCardDimensionsMm('A4', 9, 'landscape');
    expect(land.cols).toBe(3);
    expect(land.rows).toBe(3);
  });

  it('paginates seating plans per room and session', () => {
    const list = [...makeParticipants(28, 'Ruang 01', '1'), ...makeParticipants(5, 'Ruang 02', '1')];
    const pages = paginateSeating(list, 'A4', 'portrait', 5); // 5 cols * 5 rows = 25 seats/page
    expect(pages).toHaveLength(3);
    expect(pages[0].seats).toHaveLength(25);
    expect(pages[1].seats).toHaveLength(3);
    expect(pages[1].seats[0].seatNumber).toBe(26);
    expect(pages[2].room).toBe('Ruang 02');
  });

  it('paginates proctor cards and list', () => {
    const proctors: Proctor[] = Array.from({ length: 10 }, (_, i) => ({
      id: `pr-${i}`,
      name: `Pengawas ${i + 1}`,
      nip: '19800101',
      room: `Ruang 0${i + 1}`,
      session: '1',
      role: 'Pengawas Ruang',
    }));
    expect(paginateProctorCards(proctors, 'A4', 'portrait')).toHaveLength(2);
    expect(paginateProctorList(proctors, 'A4', 'portrait')).toHaveLength(1);
  });

  it('paginates cards accurately without empty dummy pages', () => {
    const pages = paginateCards(makeParticipants(14), 'auto', true);
    expect(pages).toHaveLength(3);
    expect(pages[0].cards).toHaveLength(6);
    expect(pages[1].cards).toHaveLength(6);
    expect(pages[2].cards).toHaveLength(2);
  });

  it('groups missing room into "Tanpa Ruang" with warning', () => {
    const list = [
      { ...makeParticipants(1, '')[0], id: 'no-room' },
      ...makeParticipants(2, 'Ruang 01'),
    ];
    const groups = groupParticipantsForAttendance(list);
    const missing = groups.find((g) => g.room === 'Tanpa Ruang');
    expect(missing).toBeDefined();
    expect(missing?.hasMissingRoomWarning).toBe(true);
  });

  it('ensures last page of attendance has at least 3 rows when split across pages', () => {
    // A4: rowsPerFullPage = 25, rowsOnLastPage = 20
    expect(sliceGroupRows(20, 25, 20)).toEqual([{ start: 0, end: 20 }]);
    expect(sliceGroupRows(21, 25, 20)).toEqual([
      { start: 0, end: 18 },
      { start: 18, end: 21 },
    ]);
    expect(sliceGroupRows(26, 25, 20)).toEqual([
      { start: 0, end: 23 },
      { start: 23, end: 26 },
    ]);
    expect(sliceGroupRows(46, 25, 20)).toEqual([
      { start: 0, end: 25 },
      { start: 25, end: 43 },
      { start: 43, end: 46 },
    ]);
  });

  it('fits > 20 participants onto 1 single 2-column page when autoTwoColumns is true', () => {
    const list = [...makeParticipants(32, 'Ruang 01', '1'), ...makeParticipants(5, 'Ruang 02', '1')];
    const pages = paginateAttendance(list, 'A4', 'portrait', true);
    expect(pages).toHaveLength(2);
    expect(pages[0].room).toBe('Ruang 01');
    expect(pages[0].isTwoColumn).toBe(true);
    expect(pages[0].rows).toHaveLength(16);
    expect(pages[0].rightRows).toHaveLength(16);
    expect(pages[0].rows[0].number).toBe(1);
    expect(pages[0].rightRows?.[0].number).toBe(17);
    expect(pages[0].isLastPageOfGroup).toBe(true);

    expect(pages[1].room).toBe('Ruang 02');
    expect(pages[1].isTwoColumn).toBe(false);
    expect(pages[1].rows).toHaveLength(5);
  });

  it('continues row numbering across pages in single-column mode (autoTwoColumns=false)', () => {
    const list = [...makeParticipants(26, 'Ruang 01', '1'), ...makeParticipants(5, 'Ruang 02', '1')];
    const pages = paginateAttendance(list, 'A4', 'portrait', false);
    expect(pages).toHaveLength(3);
    expect(pages[0].room).toBe('Ruang 01');
    expect(pages[0].isTwoColumn).toBe(false);
    expect(pages[0].rows[0].number).toBe(1);
    expect(pages[0].rows).toHaveLength(23);
    expect(pages[1].room).toBe('Ruang 01');
    expect(pages[1].rows[0].number).toBe(24);
    expect(pages[1].rows).toHaveLength(3);
    expect(pages[1].isLastPageOfGroup).toBe(true);
    expect(pages[2].room).toBe('Ruang 02');
    expect(pages[2].rows[0].number).toBe(1);
  });

  it('supports sorting by file order vs room/session/class/number', () => {
    const a: Participant = {
      id: '1',
      examNumber: '002',
      fullName: 'B',
      studentId: '1111111111',
      className: 'IX B',
      room: 'Ruang 02',
      session: '1',
    };
    const b: Participant = {
      id: '2',
      examNumber: '001',
      fullName: 'A',
      studentId: '2222222222',
      className: 'IX A',
      room: 'Ruang 01',
      session: '1',
    };
    expect(sortParticipants([a, b], 'file_order').map((x) => x.id)).toEqual(['1', '2']);
    expect(sortParticipants([a, b], 'room_session_class_number').map((x) => x.id)).toEqual([
      '2',
      '1',
    ]);
  });
});
