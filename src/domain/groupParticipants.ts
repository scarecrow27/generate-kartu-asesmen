import type { AttendanceGroup, CardSortOrder, Participant } from '../types';

const collator = new Intl.Collator('id', { numeric: true, sensitivity: 'base' });

export function sortParticipants(
  participants: Participant[],
  sortOrder: CardSortOrder
): Participant[] {
  if (sortOrder === 'file_order') {
    return [...participants];
  }
  return [...participants].sort((a, b) => {
    const roomA = a.room.trim() || 'Tanpa Ruang';
    const roomB = b.room.trim() || 'Tanpa Ruang';
    const cmpRoom = collator.compare(roomA, roomB);
    if (cmpRoom !== 0) return cmpRoom;

    const sesA = a.session.trim() || '1';
    const sesB = b.session.trim() || '1';
    const cmpSes = collator.compare(sesA, sesB);
    if (cmpSes !== 0) return cmpSes;

    const cmpClass = collator.compare(a.className.trim(), b.className.trim());
    if (cmpClass !== 0) return cmpClass;

    return collator.compare(a.examNumber.trim(), b.examNumber.trim());
  });
}

export function groupParticipantsForAttendance(
  participants: Participant[]
): AttendanceGroup[] {
  const groupMap = new Map<string, AttendanceGroup>();

  const sorted = sortParticipants(participants, 'room_session_class_number');

  for (const p of sorted) {
    const rawRoom = p.room.trim();
    const room = rawRoom || 'Tanpa Ruang';
    const session = p.session.trim() || '1';
    const key = `${room}__${session}`;

    let group = groupMap.get(key);
    if (!group) {
      group = {
        key,
        room,
        session,
        classes: [],
        participants: [],
        hasMissingRoomWarning: !rawRoom,
      };
      groupMap.set(key, group);
    }

    if (!rawRoom) {
      group.hasMissingRoomWarning = true;
    }

    const cls = p.className.trim();
    if (cls && !group.classes.includes(cls)) {
      group.classes.push(cls);
    }

    group.participants.push(p);
  }

  return Array.from(groupMap.values());
}

export function getUniqueRoomsAndClasses(participants: Participant[]): {
  rooms: string[];
  classes: string[];
} {
  const roomSet = new Set<string>();
  const classSet = new Set<string>();

  for (const p of participants) {
    roomSet.add(p.room.trim() || 'Tanpa Ruang');
    if (p.className.trim()) {
      classSet.add(p.className.trim());
    }
  }

  return {
    rooms: Array.from(roomSet).sort(collator.compare),
    classes: Array.from(classSet).sort(collator.compare),
  };
}
