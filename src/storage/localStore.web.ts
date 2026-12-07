import type { Answer, Child, Family, LocalStore } from './types';

/**
 * Saving on the phone, website version: the browser's own database (IndexedDB).
 * Nothing here leaves the phone. Day 3 adds the back-up to Supabase.
 *
 * Three tables ("object stores"): family, children, answers.
 * Audio is kept as raw bytes (ArrayBuffer) plus its type, because older
 * iPhone Safari could not store Blobs in IndexedDB.
 */
const DB_NAME = 'toddler-talk';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('family')) db.createObjectStore('family', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('children')) db.createObjectStore('children', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('answers')) db.createObjectStore('answers', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}

type StoreName = 'family' | 'children' | 'answers';

async function getAll<T>(store: StoreName): Promise<T[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(store, 'readonly').objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

/** Resolves only once the browser confirms the write is on disk. */
async function put(store: StoreName, value: unknown): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export const localStore: LocalStore = {
  async getFamily() {
    const rows = await getAll<Family>('family');
    return rows[0] ?? null;
  },
  saveFamily: (family) => put('family', family),
  async listChildren() {
    const rows = await getAll<Child>('children');
    return rows.sort((a, b) => a.order - b.order);
  },
  saveChild: (child) => put('children', child),
  async listAnswers() {
    const rows = await getAll<Answer>('answers');
    return rows.sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
  },
  saveAnswer: (answer) => put('answers', answer),
  async requestPersistence() {
    try {
      if (navigator.storage?.persisted && (await navigator.storage.persisted())) return true;
      return (await navigator.storage?.persist?.()) ?? false;
    } catch {
      return false;
    }
  },
};
