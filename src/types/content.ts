import type { SkillId } from './skills';

export type QuestionType = 'standard' | 'star' | 'cloze' | 'reading' | 'listening';

export interface AudioTrack {
  /** Relative or remote URL to audio file (e.g. ./audio/n5-listening-01.mp3) */
  src: string;
  /** Optional title for the audio clip */
  title?: string;
  /** Japanese transcript with [Kanji|furigana] markup */
  transcript: string[];
  /** Vietnamese translation of the transcript */
  vietnameseTranscript: string[];
}

export interface ReadingPassage {
  /** Question numbers this passage applies to (e.g. [6, 7, 8, 9, 10] or [1, 2, 3]) */
  questionNumbers: number[];
  /** Optional title for reading comprehension passages */
  title?: string;
  /** Short Vietnamese instruction */
  instruction: string;
  /** Japanese paragraphs with [Kanji|furigana] markup */
  paragraphs: string[];
  /** Corresponding Vietnamese translation paragraphs */
  vietnamese: string[];
}

export interface Question {
  id: string;
  number: number;
  type: QuestionType;
  prompt: string;
  options: [string, string, string, string];
  correctOption: 1 | 2 | 3 | 4;
  fullSentence: string;
  vietnamese: string;
  /** Short grammar point, vocabulary note, or skill tip label */
  grammarPoint: string;
  /** Concise Vietnamese explanation */
  explanation: string;
  /** Optional per-question audio clip (for Listening exercises with individual tracks) */
  audio?: AudioTrack;
  /** Optional image URL (for Listening picture-choice questions) */
  imageUrl?: string;
}

export interface Lesson {
  /** Globally unique lesson identifier, e.g. "grammar-01", "listening-01" */
  id: string;
  skill: SkillId;
  exerciseNumber: number;
  title: string;
  sourceTitle: string;
  sourceUrl: string;
  /** Optional reading or cloze passage attached to this lesson */
  passage?: ReadingPassage;
  /** Optional lesson-level audio track (for Listening exercises with a shared track) */
  audio?: AudioTrack;
  questions: Question[];
}

export interface QuestionLookupItem {
  lesson: Lesson;
  question: Question;
}
