import { useEffect } from 'react';
import { useExamStore } from '../store/examStore';
import { formatTimeHHMM } from '../utils/formatDate';

export function useAutosaveStatus() {
  const hydrate = useExamStore((s) => s.hydrate);
  const hydrated = useExamStore((s) => s.hydrated);
  const lastSavedAt = useExamStore((s) => s.lastSavedAt);
  const storageWarning = useExamStore((s) => s.storageWarning);

  useEffect(() => {
    if (!hydrated) {
      void hydrate();
    }
  }, [hydrated, hydrate]);

  return {
    hydrated,
    savedLabel: lastSavedAt ? `Tersimpan otomatis · ${formatTimeHHMM(lastSavedAt)}` : null,
    storageWarning,
  };
}
