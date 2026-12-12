import type { Notifications } from './types';

/**
 * Placeholder for the Android app. Local nudges (expo-notifications) arrive
 * with the APK, which is cut for now (decisions, 11 Dec). Setup carries on as
 * if alerts were off.
 */
export const notifications: Notifications = {
  async state() {
    return 'unsupported';
  },
  async turnOn() {
    return 'unsupported';
  },
  async address() {
    return null;
  },
};
