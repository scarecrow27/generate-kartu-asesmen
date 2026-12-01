import { participantRowSchema } from './schemas';
import type { Participant, ParticipantFieldKey } from '../types';

export interface ValidationCounts {
  total: number;
  valid: number;
  warnings: number;
  errors: number;
  blockingErrors: number;
}

export function cleanSpaces(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function isRowCompletelyEmpty(raw: Partial<Record<ParticipantFieldKey, string>>): boolean {
  return (
    !raw.examNumber?.trim() &&
    !raw.fullName?.trim() &&
    !raw.studentId?.trim() &&
    !raw.className?.trim() &&
    !raw.room?.trim() &&
    !raw.session?.trim()
  );
}

export function normalizeParticipantInput(
  participant: Participant,
  options?: { uppercaseNames?: boolean }
): Participant {
  const examNumber = cleanSpaces(participant.examNumber);
  let fullName = cleanSpaces(participant.fullName);
  if (options?.uppercaseNames) {
    fullName = fullName.toUpperCase();
  }
  const studentId = cleanSpaces(participant.studentId);
  const className = cleanSpaces(participant.className);
  const room = cleanSpaces(participant.room);
  const rawSession = cleanSpaces(participant.session);
  const session = rawSession || '1';

  return {
    ...participant,
    examNumber,
    fullName,
    studentId,
    className,
    room,
    session,
  };
}

export function validateParticipants(
  participants: Participant[],
  options?: { warnEmptySessionIds?: Set<string> }
): { participants: Participant[]; summary: ValidationCounts } {
  const examNumberCounts = new Map<string, number>();
  const studentIdCounts = new Map<string, number>();

  for (const p of participants) {
    const num = p.examNumber.trim().toLowerCase();
    if (num) {
      examNumberCounts.set(num, (examNumberCounts.get(num) ?? 0) + 1);
    }
    const sid = p.studentId.trim().toLowerCase();
    if (sid) {
      studentIdCounts.set(sid, (studentIdCounts.get(sid) ?? 0) + 1);
    }
  }

  let validCount = 0;
  let warningRowCount = 0;
  let errorRowCount = 0;

  const validated = participants.map((p) => {
    const errors: Partial<Record<ParticipantFieldKey, string>> = {};
    const warnings: Partial<Record<ParticipantFieldKey, string>> = {};

    const parsed = participantRowSchema.safeParse({
      examNumber: p.examNumber,
      fullName: p.fullName,
      studentId: p.studentId,
      className: p.className,
      room: p.room,
      session: p.session,
    });

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as ParticipantFieldKey | undefined;
        if (key && !errors[key]) {
          errors[key] = issue.message;
        }
      }
    }

    // V-03: Nomor peserta duplikat (blocking)
    const normExamNum = p.examNumber.trim().toLowerCase();
    if (normExamNum && (examNumberCounts.get(normExamNum) ?? 0) > 1) {
      errors.examNumber = 'Nomor peserta ganda (duplikat)';
    }

    // V-04: NISN bukan 10 digit (warning)
    if (!errors.studentId && p.studentId.trim().length !== 10) {
      warnings.studentId = 'NISN disarankan 10 digit';
    }

    // V-05: nis_nisn duplikat (warning)
    const normSid = p.studentId.trim().toLowerCase();
    if (normSid && (studentIdCounts.get(normSid) ?? 0) > 1) {
      warnings.studentId = warnings.studentId
        ? `${warnings.studentId}; NIS/NISN ganda`
        : 'NIS/NISN ganda (duplikat)';
    }

    // V-06: sesi kosong -> diisi default '1'
    if (options?.warnEmptySessionIds?.has(p.id)) {
      warnings.session = 'Sesi kosong, diisi default 1';
    }

    const hasError = Object.keys(errors).length > 0;
    const hasWarning = Object.keys(warnings).length > 0;

    if (hasError) errorRowCount += 1;
    else if (hasWarning) warningRowCount += 1;
    else validCount += 1;

    return {
      ...p,
      _errors: hasError ? errors : undefined,
      _warnings: hasWarning ? warnings : undefined,
    };
  });

  return {
    participants: validated,
    summary: {
      total: validated.length,
      valid: validCount,
      warnings: warningRowCount,
      errors: errorRowCount,
      blockingErrors: errorRowCount,
    },
  };
}
