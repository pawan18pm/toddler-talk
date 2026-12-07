import type { Answer, Child, Family, LocalStore } from './types';

/**
 * Placeholder for the Android app (bonus slice): keeps data in memory only,
 * so the native build runs. The real version uses expo-sqlite + expo-file-system
 * (architecture.md) and is built with the APK.
 */
let family: Family | null = null;
const children = new Map<string, Child>();
const answers = new Map<string, Answer>();

export const localStore: LocalStore = {
  getFamily: async () => family,
  saveFamily: async (f) => {
    family = f;
  },
  listChildren: async () => [...children.values()].sort((a, b) => a.order - b.order),
  saveChild: async (c) => {
    children.set(c.id, c);
  },
  listAnswers: async () => [...answers.values()].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt)),
  saveAnswer: async (a) => {
    answers.set(a.id, a);
  },
  requestPersistence: async () => false,
};
