import type { Participant, Proctor, ScheduleDay } from '../types';

export interface ProctorStats {
  totalProctors: number;
  totalAssignments: number;
  uniqueRoomsCount: number;
  totalExamSlotsNeeded: number;
  slotDelta: number; // positive = excess, negative = shortage
  averageAssignments: number;
  roomBreakdown: Array<{ room: string; assignedCount: number; neededCount: number }>;
  conflicts: string[];
}

export function computeRequiredSlotsPerRoom(days: ScheduleDay[]): number {
  if (days.length === 0) return 1;
  return days.reduce((acc, day) => {
    const hasSubject2 = day.subject2.trim().length > 0;
    return acc + (hasSubject2 ? 2 : 1);
  }, 0);
}

export function calculateProctorStats(
  proctors: Proctor[],
  participants: Participant[],
  days: ScheduleDay[],
  twoSupervisors = false
): ProctorStats {
  const roomSet = new Set<string>();
  for (const p of participants) {
    roomSet.add(p.room.trim() || 'Tanpa Ruang');
  }
  const uniqueRooms = Array.from(roomSet);
  const perRoomSlots = computeRequiredSlotsPerRoom(days) * (twoSupervisors ? 2 : 1);
  const totalExamSlotsNeeded = uniqueRooms.length * perRoomSlots;

  let totalAssignments = 0;
  const roomAssignedCounts = new Map<string, number>();
  const proctorSlotKeys = new Set<string>();
  const roomSlotCounts = new Map<string, number>();
  const conflicts: string[] = [];

  for (const pr of proctors) {
    const proctorName = pr.name.trim() || 'Pengawas tanpa nama';
    for (const a of pr.assignments) {
      totalAssignments += 1;
      const roomKey = a.room.trim();
      const dayKey = a.dateLabel.trim();
      const jamKey = a.lessonSlot.trim();

      if (roomKey) {
        roomAssignedCounts.set(roomKey, (roomAssignedCounts.get(roomKey) ?? 0) + 1);
      }

      if (dayKey && jamKey) {
        const pKey = `${pr.id}__${dayKey.toLowerCase()}__${jamKey.toLowerCase()}`;
        if (proctorSlotKeys.has(pKey)) {
          conflicts.push(`${proctorName} memiliki jadwal bentrok pada ${dayKey} (${jamKey}).`);
        } else {
          proctorSlotKeys.add(pKey);
        }

        if (roomKey) {
          const rKey = `${roomKey.toLowerCase()}__${dayKey.toLowerCase()}__${jamKey.toLowerCase()}`;
          const count = (roomSlotCounts.get(rKey) ?? 0) + 1;
          roomSlotCounts.set(rKey, count);
          const maxAllowed = twoSupervisors ? 2 : 1;
          if (count === maxAllowed + 1) {
            conflicts.push(
              `${roomKey} pada ${dayKey} (${jamKey}) diisi lebih dari ${maxAllowed} pengawas.`
            );
          }
        }
      }
    }
  }

  const allRooms = Array.from(new Set([...uniqueRooms, ...Array.from(roomAssignedCounts.keys())]));
  const roomBreakdown = allRooms.map((room) => ({
    room,
    assignedCount: roomAssignedCounts.get(room) ?? 0,
    neededCount: uniqueRooms.includes(room) ? perRoomSlots : 0,
  }));

  return {
    totalProctors: proctors.length,
    totalAssignments,
    uniqueRoomsCount: uniqueRooms.length,
    totalExamSlotsNeeded,
    slotDelta: totalAssignments - totalExamSlotsNeeded,
    averageAssignments:
      proctors.length > 0 ? Number((totalAssignments / proctors.length).toFixed(1)) : 0,
    roomBreakdown,
    conflicts,
  };
}

export function findDistinctProctorsForRoom(proctors: Proctor[], room: string): Proctor[] {
  const target = room.trim().toLowerCase();
  return proctors.filter((pr) =>
    pr.assignments.some((a) => a.room.trim().toLowerCase() === target)
  );
}
