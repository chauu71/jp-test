export type QuestionType = 'standard' | 'star' | 'cloze';

export interface Question {
  id: string;
  number: number;
  type: QuestionType;
  prompt: string;
  options: [string, string, string, string];
  correctOption: 1 | 2 | 3 | 4;
  fullSentence: string;
  vietnamese: string;
  grammarPoint: string;
  explanation: string;
}

export interface ClozePassage {
  questionNumbers: number[];
  instruction: string;
  paragraphs: string[];
  vietnamese: string[];
}

export interface Exercise {
  exerciseNumber: number;
  title: string;
  sourceTitle: string;
  sourceUrl: string;
  passage?: ClozePassage;
  questions: Question[];
}

export interface StudyProgress {
  /** Selected option (1-4) keyed by question id (e.g., "ex01-q01") */
  answers: Record<string, number>;
  /** Question IDs the user previously answered incorrectly (persists for review until removed) */
  wrongIds: string[];
  /** Question IDs manually bookmarked by the user */
  bookmarkedIds: string[];
  /** Whether Furigana (hiragana above kanji) is displayed */
  showFurigana: boolean;
  /** Currently active view: exercise number (1..26) or 'review' */
  activeView: number | 'review';
}
