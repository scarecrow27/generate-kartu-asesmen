import { compressAssetImage } from './imageCompress';
import { validateImageFile } from './imageValidation';
import type { Participant } from '../types';

export interface PhotoBatchMatchResult {
  matchedCount: number;
  unmatchedFiles: string[];
  rejectedFiles: Array<{ name: string; reason: string }>;
  updates: Record<string, string>; // participantId -> photo dataUrl
}

export function normalizePhotoMatchKey(filename: string): string {
  const dotIdx = filename.lastIndexOf('.');
  const base = dotIdx > 0 ? filename.slice(0, dotIdx) : filename;
  return base.replace(/\s+/g, '').toLowerCase().trim();
}

export async function matchAndCompressParticipantPhotos(
  files: File[],
  participants: Participant[]
): Promise<PhotoBatchMatchResult> {
  const byStudentId = new Map<string, Participant>();
  const byExamNumber = new Map<string, Participant>();

  for (const p of participants) {
    const sid = p.studentId.replace(/\s+/g, '').toLowerCase().trim();
    if (sid && !byStudentId.has(sid)) {
      byStudentId.set(sid, p);
    }
    const examNum = p.examNumber.replace(/\s+/g, '').toLowerCase().trim();
    if (examNum && !byExamNumber.has(examNum)) {
      byExamNumber.set(examNum, p);
    }
  }

  const updates: Record<string, string> = {};
  const unmatchedFiles: string[] = [];
  const rejectedFiles: Array<{ name: string; reason: string }> = [];
  let matchedCount = 0;

  for (const file of files) {
    const key = normalizePhotoMatchKey(file.name);
    const matchedParticipant = byStudentId.get(key) ?? byExamNumber.get(key);

    if (!matchedParticipant) {
      unmatchedFiles.push(file.name);
      continue;
    }

    const validation = await validateImageFile(file, 'photo');
    if (!validation.ok) {
      rejectedFiles.push({
        name: file.name,
        reason: validation.errors[0] ?? 'Format/ukuran/dimensi foto tidak memenuhi syarat.',
      });
      continue;
    }

    try {
      const compressed = await compressAssetImage(file, 'photo');
      updates[matchedParticipant.id] = compressed;
      matchedCount += 1;
    } catch {
      rejectedFiles.push({
        name: file.name,
        reason: 'Gagal memproses/mengompres foto.',
      });
    }
  }

  return {
    matchedCount,
    unmatchedFiles,
    rejectedFiles,
    updates,
  };
}
