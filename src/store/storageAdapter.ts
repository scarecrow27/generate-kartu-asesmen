import {
  MAX_LOCALSTORAGE_PARTICIPANTS_BYTES,
  STORAGE_KEY_CONFIG,
  STORAGE_KEY_PARTICIPANTS,
} from '../domain/constants';
import type { ExamConfig, Participant } from '../types';
import { migrateConfig } from './migrations';

const IDB_NAME = 'examdoc_db';
const IDB_VERSION = 1;
const STORE_KV = 'kv';
const STORE_PHOTOS = 'photos';

function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        db.createObjectStore(STORE_PHOTOS);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Gagal membuka IndexedDB'));
  });
}

async function idbGet<T>(storeName: string, key: string): Promise<T | null> {
  try {
    const db = await openDatabase();
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return null;
  }
}

async function idbSet<T>(storeName: string, key: string, value: T): Promise<boolean> {
  try {
    const db = await openDatabase();
    return await new Promise<boolean>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.put(value, key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return false;
  }
}

async function idbGetAllPhotos(): Promise<Record<string, string>> {
  try {
    const db = await openDatabase();
    return await new Promise<Record<string, string>>((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readonly');
      const store = tx.objectStore(STORE_PHOTOS);
      const result: Record<string, string> = {};
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          result[String(cursor.key)] = String(cursor.value);
          cursor.continue();
        } else {
          resolve(result);
        }
      };
      cursorReq.onerror = () => reject(cursorReq.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return {};
  }
}

export async function savePhotosToIndexedDb(
  photosByParticipantId: Record<string, string>
): Promise<boolean> {
  try {
    const db = await openDatabase();
    return await new Promise<boolean>((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readwrite');
      const store = tx.objectStore(STORE_PHOTOS);
      for (const [id, dataUrl] of Object.entries(photosByParticipantId)) {
        store.put(dataUrl, id);
      }
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    return false;
  }
}

export interface SaveResult {
  ok: boolean;
  quotaExceeded?: boolean;
  storageBlocked?: boolean;
}

export function saveConfigToLocalStorage(config: ExamConfig): SaveResult {
  try {
    window.localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
    return { ok: true };
  } catch (err) {
    if (
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014)
    ) {
      return { ok: false, quotaExceeded: true };
    }
    return { ok: false, storageBlocked: true };
  }
}

export function loadConfigFromLocalStorage(): { config: ExamConfig; storageBlocked: boolean } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CONFIG);
    if (!raw) {
      return { config: migrateConfig(null), storageBlocked: false };
    }
    return { config: migrateConfig(JSON.parse(raw)), storageBlocked: false };
  } catch {
    return { config: migrateConfig(null), storageBlocked: true };
  }
}

export async function saveParticipantsToStorage(
  participants: Participant[]
): Promise<SaveResult> {
  // Store lightweight participant metadata separately from photo blobs
  const stripped = participants.map(({ photo, ...rest }) => {
    void photo;
    return rest;
  });

  const serialized = JSON.stringify(stripped);
  const byteSize = new Blob([serialized]).size;

  if (byteSize <= MAX_LOCALSTORAGE_PARTICIPANTS_BYTES) {
    try {
      window.localStorage.setItem(STORAGE_KEY_PARTICIPANTS, serialized);
      // Clear IDB fallback key if previously used
      await idbSet(STORE_KV, 'participants', null);
      return { ok: true };
    } catch (err) {
      const ok = await idbSet(STORE_KV, 'participants', stripped);
      if (ok) return { ok: true };
      if (
        err instanceof DOMException &&
        (err.name === 'QuotaExceededError' || err.code === 22)
      ) {
        return { ok: false, quotaExceeded: true };
      }
      return { ok: false, storageBlocked: true };
    }
  } else {
    try {
      window.localStorage.removeItem(STORAGE_KEY_PARTICIPANTS);
    } catch {
      // ignore
    }
    const ok = await idbSet(STORE_KV, 'participants', stripped);
    return ok ? { ok: true } : { ok: false, quotaExceeded: true };
  }
}

export async function loadParticipantsFromStorage(): Promise<Participant[]> {
  let baseList: Participant[] = [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_PARTICIPANTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) baseList = parsed;
    }
  } catch {
    // ignore localStorage read errors
  }

  if (baseList.length === 0) {
    const fromIdb = await idbGet<Participant[] | null>(STORE_KV, 'participants');
    if (Array.isArray(fromIdb)) {
      baseList = fromIdb;
    }
  }

  if (baseList.length === 0) return [];

  const photos = await idbGetAllPhotos();
  return baseList.map((p) => ({
    ...p,
    photo: photos[p.id] ?? p.photo ?? null,
  }));
}

export async function clearAllExamDocStorage(): Promise<void> {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('examdoc:')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // ignore
  }

  if (isIndexedDbAvailable()) {
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase(IDB_NAME);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    });
  }
}
