import type { ExamConfig, Proctor, ProctorAssignment } from '../types';
import { uid } from '../utils/uid';

export function getDefaultExamConfig(): ExamConfig {
  const currentYear = new Date().getFullYear();
  return {
    school: {
      authority: '',
      name: '',
      npsn: '',
      address: '',
      contact: '',
      leftLogo: null,
      rightLogo: null,
    },
    exam: {
      name: 'Sumatif Akhir Semester (ASAS)',
      academicYear: `${currentYear}/${currentYear + 1}`,
      semester: 'Ganjil',
    },
    layout: {
      paper: 'A4',
      orientation: 'portrait',
      cardsPerPage: 'auto',
      sortOrder: 'room_session_class_number',
      showStamp: true,
      bindingMargin: true,
      twoSupervisors: false,
      showPrincipalOnAttendance: false,
      attendanceAutoTwoColumns: true,
      fontPreset: 'classic',
      headerAccentColor: '#E5E7EB',
      seatingColumns: 5,
      proctorPrintMode: 'cards',
    },
    schedule: {
      enabled: true,
      days: [
        {
          id: 'default-day-1',
          dateLabel: 'Senin, 1 Desember 2026',
          subject1: 'Bahasa Indonesia',
          subject2: 'Pendidikan Pancasila',
        },
        {
          id: 'default-day-2',
          dateLabel: 'Selasa, 2 Desember 2026',
          subject1: 'Matematika',
          subject2: 'IPA',
        },
      ],
    },
    signer: {
      title: 'Kepala Sekolah',
      name: '',
      nip: '',
      city: '',
      date: new Date().toISOString().slice(0, 10),
      signature: {
        dataUrl: null,
        scale: 100,
        offsetY: 0,
        offsetX: 0,
        stampDataUrl: null,
        stampScale: 100,
      },
    },
    proctors: [],
  };
}

export function migrateConfig(raw: unknown): ExamConfig {
  const defaults = getDefaultExamConfig();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const obj = raw as Partial<ExamConfig>;
  return {
    school: { ...defaults.school, ...(obj.school ?? {}) },
    exam: { ...defaults.exam, ...(obj.exam ?? {}) },
    layout: { ...defaults.layout, ...(obj.layout ?? {}) },
    schedule: {
      enabled: obj.schedule?.enabled ?? defaults.schedule.enabled,
      days: Array.isArray(obj.schedule?.days) ? obj.schedule.days : defaults.schedule.days,
    },
    signer: {
      ...defaults.signer,
      ...(obj.signer ?? {}),
      signature: {
        ...defaults.signer.signature,
        ...(obj.signer?.signature ?? {}),
      },
    },
    proctors: Array.isArray(obj.proctors)
      ? obj.proctors.map((rawProctor): Proctor => {
          const p = rawProctor as Partial<Proctor> & { room?: string; session?: string };
          if (Array.isArray(p.assignments)) {
            return {
              id: p.id || uid(),
              name: p.name ?? '',
              nip: p.nip ?? '',
              role: p.role ?? 'Pengawas Ruang',
              assignments: p.assignments.map((a): ProctorAssignment => ({
                id: a.id || uid(),
                dateLabel: a.dateLabel ?? '',
                lessonSlot: a.lessonSlot ?? 'Jam ke-1',
                room: a.room ?? '',
              })),
            };
          }
          // Migrate legacy single room/session structure
          const hasLegacyRoom = Boolean(p.room?.trim());
          return {
            id: p.id || uid(),
            name: p.name ?? '',
            nip: p.nip ?? '',
            role: p.role ?? 'Pengawas Ruang',
            assignments: hasLegacyRoom
              ? [
                  {
                    id: uid(),
                    dateLabel: defaults.schedule.days[0]?.dateLabel ?? 'Hari 1',
                    lessonSlot: p.session ? `Jam ke-${p.session}` : 'Jam ke-1',
                    room: p.room ?? '',
                  },
                ]
              : [],
          };
        })
      : [],
  };
}
