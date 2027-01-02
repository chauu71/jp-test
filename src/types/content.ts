import type { SkillId, SourceId } from './skills';

export type QuestionType =
  | 'standard'
  | 'star'
  | 'cloze'
  | 'reading'
  | 'listening'
  | 'vocabulary'
  | 'kanji';

export interface VocabItem {
  word: string;
  reading: string;
  meaning: string;
}

export interface AudioTrack {
  /** Direct or relative URL to audio file */
  src: string;
  title?: string;
  /** Japanese transcript with [Kanji|furigana] markup */
  transcript: string[];
  /** Vietnamese translation of the transcript */
  vietnameseTranscript: string[];
}

export interface ReadingPassage {
  /** Question numbers this passage or context group applies to */
  questionNumbers: number[];
  title?: string;
  instruction: string;
  /** Japanese paragraphs with [Kanji|furigana] markup */
  paragraphs: string[];
  /** Corresponding Vietnamese translation paragraphs */
  vietnamese: string[];
  /** Optional content images (diagrams, charts, schedules) attached to the passage */
  imageUrls?: string[];
}

export interface Question {
  id: string;
  number: number;
  type: QuestionType;
  prompt: string;
  options: string[];
  correctOption: 1 | 2 | 3 | 4;
  fullSentence: string;
  vietnamese: string;
  grammarPoint: string;
  /** Stable IDs in public/tai-lieu/n5.json, e.g. adj-i.adverb and verb.masu. */
  grammarBranchIds?: string[];
  explanation: string;
  audio?: AudioTrack;
  imageUrl?: string;
}

export interface Lesson {
  id: string;
  skill: SkillId;
  sourceId: SourceId;
  exerciseNumber: number;
  title: string;
  sourceTitle: string;
  sourceUrl: string;
  /** Single passage (used by Grammar cloze lessons) */
  passage?: ReadingPassage;
  /** Multiple passages / context groups (used by Reading & Kanji lessons) */
  passages?: ReadingPassage[];
  /** Lesson-level audio track if shared */
  audio?: AudioTrack;
  /** Direct link to original transcript PDF (used by Listening lessons) */
  transcriptPdfUrl?: string;
  /** Vocabulary glossary for the lesson (used by Listening lessons) */
  vocabulary?: VocabItem[];
  questions: Question[];
}

export interface QuestionLookupItem {
  lesson: Lesson;
  question: Question;
}
