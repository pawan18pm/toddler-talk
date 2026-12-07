import { router } from 'expo-router';
import { useCallback, useState } from 'react';

import type { PickedQuestion } from '@/questions/pick';
import type { Child } from '@/storage/types';

import { useFamily, type RecordingSession } from './FamilyProvider';

/**
 * Tap Record: the browser asks for the mic the first time (screen 1.7 is its
 * own box). Allowed → 1.8 Record the chat. Refused → 1.16 Mic is off.
 */
export function useRecordFlow() {
  const { startRecording } = useFamily();
  const [starting, setStarting] = useState(false);

  const record = useCallback(
    async (child: Child, question: PickedQuestion, from: RecordingSession['from'], replace = false) => {
      if (starting) return;
      setStarting(true);
      try {
        const result = await startRecording({ childId: child.id, question, from });
        if (result === 'recording') {
          if (replace) router.replace('/record');
          else router.push('/record');
        } else {
          router.replace({ pathname: '/mic-off', params: { reason: result } });
        }
      } finally {
        setStarting(false);
      }
    },
    [startRecording, starting],
  );

  return { record, starting };
}
