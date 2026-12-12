import type { WordsStatus } from '@/backup/backend';
import type { NudgeSettings } from '@/notifications/nudgeTime';
import type { PalName } from '@/pals/Pal';

/** What the app keeps on the phone (Day 1). The cloud copy arrives on Day 3. */
export type Family = {
  id: 'family';
  /** ISO date the family was set up. "Day 12" on Today counts from here. */
  createdAt: string;
  /** 🔒 The family's id on the server, once it's backed up (Day 3). */
  serverFamilyId?: string;
  /** 🔒 When the parent ticked "I'm the parent or guardian" and agreed to this version of the privacy note. */
  consent?: { version: string; at: string; loggedAt?: string };
  /** The daily nudge (1.4 Pick your nudge). Missing = not chosen yet; time null = skipped. */
  nudge?: NudgeSettings;
  /** The nudge changed on this phone and the server hasn't confirmed it yet. */
  nudgeUnsent?: boolean;
  /** 🔒 This browser's push address as last sent to the server, so a changed or dropped one is removed there. */
  pushEndpoint?: string;
};

export type Child = {
  id: string;
  name: string;
  /** "2023-03-14" */
  birthday: string;
  pal: PalName;
  /** Order the children were added. */
  order: number;
};

export type Answer = {
  id: string;
  childId: string;
  questionId: string;
  /** The question's words as asked, with the name filled in. */
  questionText: string;
  /** Local calendar day it was recorded, "2026-12-07". */
  dateKey: string;
  /** ISO time it was recorded. */
  recordedAt: string;
  /** Whole years old on that day. */
  ageYears: number;
  durationMs: number;
  /** "audio/webm", "audio/mp4"… whatever the phone recorded. */
  mimeType: string;
  /** The audio itself, as raw bytes (older iPhone Safari can't store Blobs). */
  audio?: ArrayBuffer;
  /** Demo answers only: a clip served from our own site (public/demo). */
  audioUri?: string;
  /**
   * What the child said, in words. Written out by transcription after back-up,
   * or typed by the parent (Edit words). "" = nothing was caught.
   */
  words?: string;
  /** Where the words are: waiting, written out, failed, or edited by the parent. */
  wordsStatus?: WordsStatus;
  /** The words as last confirmed by the server, so an edit is sent again until it lands. */
  backedUpWords?: string;
  /** How many times this phone asked for the words and got no answer (stops at 3). */
  transcribeTries?: number;
  favourite: boolean;
  /** ISO time the server confirmed it has every part of this answer. Missing = only on this phone. */
  backedUpAt?: string;
  /** The favourite heart as last sent to the server, so a change is sent again. */
  backedUpFavourite?: boolean;
};

/** One interface; localStore.web.ts and localStore.native.ts implement it. */
export type LocalStore = {
  getFamily(): Promise<Family | null>;
  saveFamily(family: Family): Promise<void>;
  listChildren(): Promise<Child[]>;
  saveChild(child: Child): Promise<void>;
  listAnswers(): Promise<Answer[]>;
  saveAnswer(answer: Answer): Promise<void>;
  /** Ask the browser not to clear our data when space runs low. */
  requestPersistence(): Promise<boolean>;
};

/** The clip to play for an answer, wherever it lives. */
export function answerClip(a: Answer): { audio: ArrayBuffer; mimeType: string } | { uri: string } | null {
  if (a.audio) return { audio: a.audio, mimeType: a.mimeType };
  if (a.audioUri) return { uri: a.audioUri };
  return null;
}
