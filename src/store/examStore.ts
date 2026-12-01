import { create } from 'zustand';
import { MAX_SCHEDULE_DAYS } from '../domain/constants';
import { groupParticipantsForAttendance } from '../domain/groupParticipants';
import {
  normalizeParticipantInput,
  validateParticipants,
  type ValidationCounts,
} from '../domain/participantValidator';
import type {
  ExamConfig,
  ExamInfo,
  LayoutSettings,
  Participant,
  Proctor,
  ProctorAssignment,
  ScheduleDay,
  SchoolInfo,
  SignerInfo,
  ToastMessage,
} from '../types';
import { uid } from '../utils/uid';
import { getDefaultExamConfig, migrateConfig } from './migrations';
import {
  clearAllExamDocStorage,
  loadConfigFromLocalStorage,
  loadParticipantsFromStorage,
  saveConfigToLocalStorage,
  saveParticipantsToStorage,
  savePhotosToIndexedDb,
} from './storageAdapter';

export interface ExamStoreState {
  currentStep: 1 | 2 | 3;
  config: ExamConfig;
  participants: Participant[];
  validationSummary: ValidationCounts;
  uppercaseNames: boolean;
  photosPersistedInIdb: boolean;
  lastSavedAt: number | null;
  storageWarning: string | null;
  hydrated: boolean;
  toasts: ToastMessage[];

  hydrate: () => Promise<void>;
  setStep: (step: 1 | 2 | 3) => void;
  updateSchool: (patch: Partial<SchoolInfo>) => void;
  updateExam: (patch: Partial<ExamInfo>) => void;
  updateLayout: (patch: Partial<LayoutSettings>) => void;
  updateSigner: (patch: Partial<SignerInfo>) => void;
  updateSignatureAsset: (patch: Partial<SignerInfo['signature']>) => void;

  setScheduleEnabled: (enabled: boolean) => void;
  addScheduleDay: () => void;
  updateScheduleDay: (id: string, patch: Partial<ScheduleDay>) => void;
  removeScheduleDay: (id: string) => void;
  moveScheduleDay: (id: string, direction: 'up' | 'down') => void;

  addProctor: (preset?: Partial<Proctor>) => void;
  updateProctor: (id: string, patch: Partial<Proctor>) => void;
  removeProctor: (id: string) => void;
  addProctorAssignment: (proctorId: string, preset?: Partial<ProctorAssignment>) => void;
  updateProctorAssignment: (
    proctorId: string,
    assignmentId: string,
    patch: Partial<ProctorAssignment>
  ) => void;
  removeProctorAssignment: (proctorId: string, assignmentId: string) => void;
  autoDistributeProctorAssignments: () => void;
  clearProctors: () => void;

  setParticipants: (participants: Participant[], warnEmptySessionIds?: Set<string>) => void;
  addParticipantRow: () => void;
  updateParticipantRow: (id: string, patch: Partial<Participant>) => void;
  deleteParticipantRows: (ids: string[]) => void;
  clearParticipants: () => void;
  setUppercaseNames: (enabled: boolean) => void;
  applyParticipantPhotos: (
    updates: Record<string, string>,
    persistToIdb: boolean
  ) => Promise<void>;

  importConfigJson: (raw: unknown) => void;
  resetAllData: () => Promise<void>;

  addToast: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

function computeSummary(participants: Participant[]): ValidationCounts {
  let valid = 0;
  let warnings = 0;
  let errors = 0;
  for (const p of participants) {
    if (p._errors && Object.keys(p._errors).length > 0) errors += 1;
    else if (p._warnings && Object.keys(p._warnings).length > 0) warnings += 1;
    else valid += 1;
  }
  return {
    total: participants.length,
    valid,
    warnings,
    errors,
    blockingErrors: errors,
  };
}

let configSaveTimer: number | null = null;
let participantsSaveTimer: number | null = null;

function scheduleConfigSave(
  config: ExamConfig,
  onSaved: (ts: number) => void,
  onQuota: (msg: string) => void
) {
  if (configSaveTimer !== null) {
    window.clearTimeout(configSaveTimer);
  }
  configSaveTimer = window.setTimeout(() => {
    const res = saveConfigToLocalStorage(config);
    if (res.ok) {
      onSaved(Date.now());
    } else if (res.quotaExceeded) {
      onQuota('Penyimpanan penuh, gambar tidak tersimpan otomatis');
    } else if (res.storageBlocked) {
      onQuota('Penyimpanan browser diblokir, lanjut tanpa autosave');
    }
  }, 500);
}

function scheduleParticipantsSave(
  participants: Participant[],
  onSaved: (ts: number) => void,
  onQuota: (msg: string) => void
) {
  if (participantsSaveTimer !== null) {
    window.clearTimeout(participantsSaveTimer);
  }
  participantsSaveTimer = window.setTimeout(async () => {
    const res = await saveParticipantsToStorage(participants);
    if (res.ok) {
      onSaved(Date.now());
    } else if (res.quotaExceeded) {
      onQuota('Penyimpanan penuh, data peserta terlalu besar untuk disimpan otomatis');
    }
  }, 500);
}

export const useExamStore = create<ExamStoreState>((set, get) => ({
  currentStep: 1,
  config: getDefaultExamConfig(),
  participants: [],
  validationSummary: { total: 0, valid: 0, warnings: 0, errors: 0, blockingErrors: 0 },
  uppercaseNames: false,
  photosPersistedInIdb: true,
  lastSavedAt: null,
  storageWarning: null,
  hydrated: false,
  toasts: [],

  hydrate: async () => {
    const { config, storageBlocked } = loadConfigFromLocalStorage();
    const participantsRaw = await loadParticipantsFromStorage();
    const { participants, summary } = validateParticipants(participantsRaw);
    set({
      config,
      participants,
      validationSummary: summary,
      hydrated: true,
      storageWarning: storageBlocked
        ? 'localStorage diblokir atau penuh; aplikasi berjalan tanpa penyimpanan otomatis.'
        : null,
    });
  },

  setStep: (step) => set({ currentStep: step }),

  updateSchool: (patch) => {
    const nextConfig: ExamConfig = {
      ...get().config,
      school: { ...get().config.school, ...patch },
    };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  updateExam: (patch) => {
    const nextConfig: ExamConfig = {
      ...get().config,
      exam: { ...get().config.exam, ...patch },
    };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  updateLayout: (patch) => {
    const nextConfig: ExamConfig = {
      ...get().config,
      layout: { ...get().config.layout, ...patch },
    };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  updateSigner: (patch) => {
    const nextConfig: ExamConfig = {
      ...get().config,
      signer: { ...get().config.signer, ...patch },
    };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  updateSignatureAsset: (patch) => {
    const currSigner = get().config.signer;
    const nextConfig: ExamConfig = {
      ...get().config,
      signer: {
        ...currSigner,
        signature: { ...currSigner.signature, ...patch },
      },
    };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  setScheduleEnabled: (enabled) => {
    const nextConfig: ExamConfig = {
      ...get().config,
      schedule: { ...get().config.schedule, enabled },
    };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  addScheduleDay: () => {
    const days = get().config.schedule.days;
    if (days.length >= MAX_SCHEDULE_DAYS) {
      get().addToast('warning', `Maksimal ${MAX_SCHEDULE_DAYS} hari jadwal.`);
      return;
    }
    const nextDays: ScheduleDay[] = [
      ...days,
      {
        id: uid(),
        dateLabel: '',
        subject1: '',
        subject2: '',
      },
    ];
    const nextConfig: ExamConfig = {
      ...get().config,
      schedule: { ...get().config.schedule, days: nextDays },
    };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  updateScheduleDay: (id, patch) => {
    const nextDays = get().config.schedule.days.map((d) =>
      d.id === id ? { ...d, ...patch } : d
    );
    const nextConfig: ExamConfig = {
      ...get().config,
      schedule: { ...get().config.schedule, days: nextDays },
    };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  removeScheduleDay: (id) => {
    const days = get().config.schedule.days;
    if (days.length <= 1) {
      get().addToast('warning', 'Minimal 1 hari jadwal atau nonaktifkan jadwal.');
      return;
    }
    const nextDays = days.filter((d) => d.id !== id);
    const nextConfig: ExamConfig = {
      ...get().config,
      schedule: { ...get().config.schedule, days: nextDays },
    };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  moveScheduleDay: (id, direction) => {
    const days = [...get().config.schedule.days];
    const idx = days.findIndex((d) => d.id === id);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= days.length) return;
    const [item] = days.splice(idx, 1);
    days.splice(targetIdx, 0, item);

    const nextConfig: ExamConfig = {
      ...get().config,
      schedule: { ...get().config.schedule, days },
    };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  addProctor: (preset) => {
    const defaultDay = get().config.schedule.days[0]?.dateLabel ?? 'Hari 1';
    const nextProctors: Proctor[] = [
      ...get().config.proctors,
      {
        id: uid(),
        name: preset?.name ?? '',
        nip: preset?.nip ?? '',
        role: preset?.role ?? 'Pengawas Ruang',
        assignments: preset?.assignments ?? [
          {
            id: uid(),
            dateLabel: defaultDay,
            lessonSlot: 'Jam ke-1',
            room: '',
          },
        ],
      },
    ];
    const nextConfig: ExamConfig = { ...get().config, proctors: nextProctors };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  updateProctor: (id, patch) => {
    const nextProctors = get().config.proctors.map((p) =>
      p.id === id ? { ...p, ...patch } : p
    );
    const nextConfig: ExamConfig = { ...get().config, proctors: nextProctors };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  removeProctor: (id) => {
    const nextProctors = get().config.proctors.filter((p) => p.id !== id);
    const nextConfig: ExamConfig = { ...get().config, proctors: nextProctors };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  addProctorAssignment: (proctorId, preset) => {
    const days = get().config.schedule.days;
    const nextProctors = get().config.proctors.map((p) => {
      if (p.id !== proctorId) return p;
      const nextIndex = p.assignments.length;
      const suggestedDay =
        days.length > 0 ? days[nextIndex % days.length].dateLabel : `Hari ${nextIndex + 1}`;
      const newAssignment: ProctorAssignment = {
        id: uid(),
        dateLabel: preset?.dateLabel ?? suggestedDay,
        lessonSlot: preset?.lessonSlot ?? 'Jam ke-1',
        room: preset?.room ?? '',
      };
      return { ...p, assignments: [...p.assignments, newAssignment] };
    });
    const nextConfig: ExamConfig = { ...get().config, proctors: nextProctors };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  updateProctorAssignment: (proctorId, assignmentId, patch) => {
    const nextProctors = get().config.proctors.map((p) => {
      if (p.id !== proctorId) return p;
      return {
        ...p,
        assignments: p.assignments.map((a) =>
          a.id === assignmentId ? { ...a, ...patch } : a
        ),
      };
    });
    const nextConfig: ExamConfig = { ...get().config, proctors: nextProctors };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  removeProctorAssignment: (proctorId, assignmentId) => {
    const nextProctors = get().config.proctors.map((p) => {
      if (p.id !== proctorId) return p;
      return {
        ...p,
        assignments: p.assignments.filter((a) => a.id !== assignmentId),
      };
    });
    const nextConfig: ExamConfig = { ...get().config, proctors: nextProctors };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  autoDistributeProctorAssignments: () => {
    const groups = groupParticipantsForAttendance(get().participants);
    const uniqueRooms = Array.from(new Set(groups.map((g) => g.room)));
    if (uniqueRooms.length === 0) {
      get().addToast('warning', 'Belum ada data ruang peserta untuk dibagi.');
      return;
    }

    const proctors = get().config.proctors;
    if (proctors.length === 0) {
      get().addToast('warning', 'Tambahkan minimal 1 nama pengawas terlebih dahulu.');
      return;
    }

    const days = get().config.schedule.days;
    const slots: Array<{ dateLabel: string; lessonSlot: string; room: string }> = [];

    if (days.length > 0) {
      for (const day of days) {
        const jamList = day.subject2.trim() ? ['Jam ke-1', 'Jam ke-2'] : ['Jam ke-1'];
        for (const jam of jamList) {
          for (const room of uniqueRooms) {
            slots.push({ dateLabel: day.dateLabel || 'Hari Ujian', lessonSlot: jam, room });
          }
        }
      }
    } else {
      for (const room of uniqueRooms) {
        slots.push({ dateLabel: 'Hari 1', lessonSlot: 'Jam ke-1', room });
      }
    }

    const buckets: ProctorAssignment[][] = proctors.map(() => []);
    // Distribute slots evenly in round-robin shifted by day so proctors rotate rooms
    slots.forEach((slot, idx) => {
      const targetIdx = idx % proctors.length;
      buckets[targetIdx].push({
        id: uid(),
        dateLabel: slot.dateLabel,
        lessonSlot: slot.lessonSlot,
        room: slot.room,
      });
    });

    const nextProctors = proctors.map((p, idx) => ({
      ...p,
      assignments: buckets[idx],
    }));

    const nextConfig: ExamConfig = { ...get().config, proctors: nextProctors };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
    get().addToast(
      'success',
      `${slots.length} slot mengawas dibagikan merata ke ${proctors.length} pengawas.`
    );
  },

  clearProctors: () => {
    const nextConfig: ExamConfig = { ...get().config, proctors: [] };
    set({ config: nextConfig });
    scheduleConfigSave(
      nextConfig,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  setParticipants: (rawList, warnEmptySessionIds) => {
    const { uppercaseNames } = get();
    const normalized = rawList.map((p) => normalizeParticipantInput(p, { uppercaseNames }));
    const { participants, summary } = validateParticipants(normalized, {
      warnEmptySessionIds,
    });
    set({ participants, validationSummary: summary });
    scheduleParticipantsSave(
      participants,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  addParticipantRow: () => {
    const curr = get().participants;
    const newRow: Participant = {
      id: uid(),
      examNumber: '',
      fullName: '',
      studentId: '',
      className: '',
      room: '',
      session: '1',
      photo: null,
    };
    const { participants, summary } = validateParticipants([newRow, ...curr]);
    set({ participants, validationSummary: summary });
    scheduleParticipantsSave(
      participants,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  updateParticipantRow: (id, patch) => {
    const { uppercaseNames } = get();
    const updated = get().participants.map((p) => {
      if (p.id !== id) return p;
      return normalizeParticipantInput({ ...p, ...patch }, { uppercaseNames });
    });
    const { participants, summary } = validateParticipants(updated);
    set({ participants, validationSummary: summary });
    scheduleParticipantsSave(
      participants,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  deleteParticipantRows: (ids) => {
    const idSet = new Set(ids);
    const remaining = get().participants.filter((p) => !idSet.has(p.id));
    const { participants, summary } = validateParticipants(remaining);
    set({ participants, validationSummary: summary });
    scheduleParticipantsSave(
      participants,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  clearParticipants: () => {
    set({
      participants: [],
      validationSummary: computeSummary([]),
    });
    scheduleParticipantsSave(
      [],
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  setUppercaseNames: (enabled) => {
    const updated = get().participants.map((p) =>
      normalizeParticipantInput(p, { uppercaseNames: enabled })
    );
    const { participants, summary } = validateParticipants(updated);
    set({ uppercaseNames: enabled, participants, validationSummary: summary });
    scheduleParticipantsSave(
      participants,
      (ts) => set({ lastSavedAt: ts }),
      (msg) => get().addToast('warning', msg)
    );
  },

  applyParticipantPhotos: async (updates, persistToIdb) => {
    const next = get().participants.map((p) =>
      updates[p.id] ? { ...p, photo: updates[p.id] } : p
    );
    set({ participants: next, photosPersistedInIdb: persistToIdb });
    if (persistToIdb && Object.keys(updates).length > 0) {
      const ok = await savePhotosToIndexedDb(updates);
      if (!ok) {
        get().addToast('warning', 'Gagal menyimpan foto ke IndexedDB; foto aktif di sesi ini saja.');
        set({ photosPersistedInIdb: false });
      } else {
        set({ lastSavedAt: Date.now() });
      }
    }
  },

  importConfigJson: (raw) => {
    const migrated = migrateConfig(raw);
    set({ config: migrated });
    const res = saveConfigToLocalStorage(migrated);
    if (res.ok) set({ lastSavedAt: Date.now() });
    get().addToast('success', 'Konfigurasi berhasil diimpor.');
  },

  resetAllData: async () => {
    if (configSaveTimer !== null) window.clearTimeout(configSaveTimer);
    if (participantsSaveTimer !== null) window.clearTimeout(participantsSaveTimer);
    await clearAllExamDocStorage();
    const defaults = getDefaultExamConfig();
    set({
      currentStep: 1,
      config: defaults,
      participants: [],
      validationSummary: computeSummary([]),
      uppercaseNames: false,
      lastSavedAt: null,
    });
    get().addToast('info', 'Semua data telah direset.');
  },

  addToast: (type, message) => {
    const id = uid();
    set((s) => ({ toasts: [...s.toasts, { id, type, message }] }));
    window.setTimeout(() => {
      get().dismissToast(id);
    }, 5000);
  },

  dismissToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },
}));
