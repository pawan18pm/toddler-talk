import type { Answer, Child, Family, LocalStore } from './types';

/**
 * 🔒 A store that lives only in memory, for the demo family.
 * Same shape as the phone's localStore, but it never touches IndexedDB (or
 * any server): it's gone when the visitor leaves the demo or reloads the page.
 * Each call makes a fresh, separate store.
 */
export function createMemoryStore(seed: { family: Family; children: Child[]; answers: Answer[] }): LocalStore {
  let family: Family | null = { ...seed.family };
  const children = new Map(seed.children.map((c) => [c.id, { ...c }]));
  const answers = new Map(seed.answers.map((a) => [a.id, { ...a }]));

  return {
    async getFamily() {
      return family;
    },
    async saveFamily(f) {
      family = { ...f };
    },
    async listChildren() {
      return [...children.values()].sort((a, b) => a.order - b.order);
    },
    async saveChild(c) {
      children.set(c.id, { ...c });
    },
    async listAnswers() {
      return [...answers.values()].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
    },
    async saveAnswer(a) {
      answers.set(a.id, { ...a });
    },
    // Nothing to keep: the demo is meant to disappear.
    requestPersistence: async () => false,
  };
}
