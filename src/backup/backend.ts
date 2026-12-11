import type { PalName } from '@/pals/Pal';

/**
 * 🔒 What back-up needs from the server, as one small interface.
 * supabaseBackend.ts is the real one; tests use a fake. The database's access
 * rules still decide what each call may touch: this is not where safety lives.
 */
export type Membership = { memberId: string; familyId: string; familyCreatedAt: string };

export type ServerChild = { id: string; name: string; birthday: string; pal: PalName; createdAt: string };

/** Where an answer's words are (the database's transcript_status). */
export type WordsStatus = 'pending' | 'done' | 'failed' | 'edited';

export type ServerAnswer = {
  id: string;
  childId: string | null;
  questionId: string;
  questionText: string;
  askedOn: string;
  favourite: boolean;
  storagePath: string;
  mimeType: string;
  durationMs: number;
  recordedAt: string;
  /** null until the words are written out. */
  transcript: string | null;
  transcriptStatus: WordsStatus;
};

/** What the transcribe server function answered. "skipped" = the words were already there. */
export type TranscriptResult = { status: 'done' | 'failed' | 'skipped'; words?: string };

export type Backend = {
  /** This signed-in person's family, or null if they don't have one yet. */
  myMembership(): Promise<Membership | null>;
  /** Makes a family with this person as its first parent. Returns the family id. */
  createFamily(displayName: string, timeZone: string): Promise<string>;
  logEvent(familyId: string, memberId: string, name: string, props: Record<string, string>): Promise<void>;
  upsertChild(familyId: string, child: { id: string; name: string; birthday: string; pal: PalName }): Promise<void>;
  uploadAudio(path: string, audio: ArrayBuffer, mimeType: string): Promise<void>;
  upsertRecording(row: {
    id: string;
    familyId: string;
    storagePath: string;
    mimeType: string;
    durationMs: number;
    sizeBytes: number;
    recordedBy: string;
    recordedAt: string;
  }): Promise<void>;
  upsertAnswer(row: {
    id: string;
    familyId: string;
    questionId: string;
    questionText: string;
    askedOn: string;
    favourite: boolean;
  }): Promise<void>;
  upsertAnswerChild(answerId: string, childId: string, ageMonths: number): Promise<void>;
  setFavourite(answerId: string, favourite: boolean): Promise<void>;
  /** 🔒 Asks the server to write out an answer's words (audio goes to Groq). */
  requestTranscript(answerId: string): Promise<TranscriptResult>;
  /** The parent's own words for an answer. Marked "edited", so transcription never overwrites them. */
  saveWords(answerId: string, words: string): Promise<void>;
  listChildren(familyId: string): Promise<ServerChild[]>;
  listAnswers(familyId: string): Promise<ServerAnswer[]>;
  downloadAudio(path: string): Promise<ArrayBuffer>;
};
