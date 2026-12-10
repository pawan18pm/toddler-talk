import { router } from 'expo-router';

import type { BackupOutcome } from '@/state/FamilyProvider';

/** Where each back-up result leads. Every path keeps the phone's answers. */
export function goToOutcome(outcome: BackupOutcome) {
  switch (outcome) {
    case 'done':
      router.replace('/');
      return;
    case 'no-family':
      router.replace({ pathname: '/sign-in', params: { state: 'no-family' } });
      return;
    case 'signed-out':
    case 'no-consent':
      router.replace('/back-it-up');
      return;
    default:
      // offline, error, other-family
      router.replace({ pathname: '/offline', params: { reason: outcome } });
  }
}
